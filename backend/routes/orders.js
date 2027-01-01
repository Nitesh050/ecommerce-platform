const express = require('express');
const router = express.Router();
const db = require('../database');
const authenticateToken = require('../middleware/auth');

// An error whose message is safe to show to the customer.
class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const DELIVERY_FIELDS = {
  name: { label: 'Full name', max: 255 },
  phone: { label: 'Phone number', pattern: /^[6-9]\d{9}$/, hint: 'must be a 10-digit Indian mobile number' },
  address: { label: 'Address', max: 500 },
  city: { label: 'City', max: 100 },
  state: { label: 'State', max: 100 },
  pincode: { label: 'PIN code', pattern: /^[1-9]\d{5}$/, hint: 'must be 6 digits' },
};

function readDelivery(input) {
  const delivery = {};
  for (const [field, { label, max, pattern, hint }] of Object.entries(DELIVERY_FIELDS)) {
    const value = typeof input?.[field] === 'string' ? input[field].trim() : '';
    if (!value) throw new OrderError(400, `${label} is required`);
    if (max && value.length > max) throw new OrderError(400, `${label} is too long`);
    if (pattern && !pattern.test(value)) throw new OrderError(400, `${label} ${hint}`);
    delivery[field] = value;
  }
  return delivery;
}

// Turns the user's cart into an order. Everything happens in one transaction,
// so a failure at any step leaves the cart and stock unchanged.
async function createOrder(userId, delivery) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // FOR UPDATE locks these rows, so two customers can't both buy the last
    // item and a double click can't create two orders.
    const [items] = await connection.query(
      `SELECT products.id, products.name, products.price, products.stock_quantity,
              cart_items.quantity
       FROM cart_items
       JOIN products ON cart_items.product_id = products.id
       WHERE cart_items.user_id = ?
       ORDER BY products.id
       FOR UPDATE`,
      [userId]
    );

    if (items.length === 0) throw new OrderError(400, 'Your cart is empty');

    for (const item of items) {
      if (item.quantity < 1) {
        throw new OrderError(400, `The quantity of ${item.name} is not valid`);
      }
      if (item.stock_quantity < 1) {
        throw new OrderError(409, `${item.name} is out of stock. Please remove it from your cart.`);
      }
      if (item.quantity > item.stock_quantity) {
        throw new OrderError(
          409,
          `Only ${item.stock_quantity} of ${item.name} left. Please reduce the quantity in your cart.`
        );
      }
    }

    // Add up in paise, because decimal amounts are not exact in JavaScript.
    const totalInPaise = items.reduce(
      (total, item) => total + Math.round(item.price * 100) * item.quantity,
      0
    );

    const [order] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, delivery_name, delivery_phone,
                           delivery_address, delivery_city, delivery_state, delivery_pincode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, totalInPaise / 100, delivery.name, delivery.phone,
        delivery.address, delivery.city, delivery.state, delivery.pincode,
      ]
    );

    await connection.query(
      'INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES ?',
      [items.map((item) => [order.insertId, item.id, item.quantity, item.price])]
    );

    for (const item of items) {
      await connection.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.id]
      );
    }

    await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await connection.commit();
    return { id: order.insertId, status: 'pending', total_amount: totalInPaise / 100 };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

router.use(authenticateToken);

// POST /orders - place an order for everything in the cart
router.post('/', async (req, res) => {
  try {
    const delivery = readDelivery(req.body?.delivery);
    res.status(201).json(await createOrder(req.user.userId, delivery));
  } catch (err) {
    if (err instanceof OrderError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Could not place your order. Please try again.' });
  }
});

// GET /orders - the logged-in user's orders, newest first
router.get('/', async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT orders.id, orders.status, orders.total_amount, orders.created_at,
              SUM(order_items.quantity) AS item_count
       FROM orders
       JOIN order_items ON order_items.order_id = orders.id
       WHERE orders.user_id = ?
       GROUP BY orders.id
       ORDER BY orders.created_at DESC, orders.id DESC`,
      [req.user.userId]
    );
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load your orders' });
  }
});

// GET /orders/:id - one of the logged-in user's orders, with its items
router.get('/:id', async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT id, status, total_amount, created_at, delivery_name, delivery_phone,
              delivery_address, delivery_city, delivery_state, delivery_pincode
       FROM orders
       WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.userId]
    );
    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const [items] = await db.query(
      `SELECT products.id, products.name, products.image, order_items.quantity,
              order_items.price_at_purchase AS price
       FROM order_items
       JOIN products ON order_items.product_id = products.id
       WHERE order_items.order_id = ?
       ORDER BY order_items.id`,
      [orders[0].id]
    );
    res.json({ ...orders[0], items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load this order' });
  }
});

module.exports = router;
