const express = require('express');
const router = express.Router();
const db = require('../database');
const authenticateToken = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');

const PAGE_SIZE = 50;

// Which status an order can move to next. Shipped orders can't be cancelled,
// because the items have already left.
const NEXT_STATUSES = {
  pending: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

router.use(authenticateToken, requireAdmin);

// GET /admin/orders?status=&page= - all customers' orders, newest first
router.get('/orders', async (req, res) => {
  const { status } = req.query;
  if (status && !Object.hasOwn(NEXT_STATUSES, status)) {
    return res.status(400).json({ error: 'Unknown order status' });
  }
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

  const [rows] = await db.query(
    `SELECT orders.*, users.name AS customer_name, users.email AS customer_email
     FROM orders
     JOIN users ON orders.user_id = users.id
     ${status ? 'WHERE orders.status = ?' : ''}
     ORDER BY orders.created_at DESC, orders.id DESC
     LIMIT ? OFFSET ?`,
    [...(status ? [status] : []), PAGE_SIZE + 1, (page - 1) * PAGE_SIZE]
  );
  const orders = rows.slice(0, PAGE_SIZE);

  const [items] = orders.length
    ? await db.query(
        `SELECT order_items.order_id, products.id, products.name, order_items.quantity,
                order_items.price_at_purchase AS price
         FROM order_items
         JOIN products ON order_items.product_id = products.id
         WHERE order_items.order_id IN (?)
         ORDER BY order_items.id`,
        [orders.map((order) => order.id)]
      )
    : [[]];

  res.json({
    orders: orders.map((order) => ({
      ...order,
      items: items.filter((item) => item.order_id === order.id),
      next_statuses: NEXT_STATUSES[order.status],
    })),
    has_more: rows.length > PAGE_SIZE,
  });
});

// PATCH /admin/orders/:id - change the status. Cancelling returns the stock.
router.patch('/orders/:id', async (req, res) => {
  const status = req.body?.status;
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Locked, so cancelling twice at once can't return the stock twice.
    const [[order]] = await connection.query(
      'SELECT id, status FROM orders WHERE id = ? FOR UPDATE',
      [req.params.id]
    );
    if (!order) {
      await connection.rollback();
      return res.status(404).json({ error: 'Order not found' });
    }
    if (!NEXT_STATUSES[order.status].includes(status)) {
      await connection.rollback();
      return res.status(409).json({
        error: `This order is ${order.status}, so that change isn't possible. Refresh to see the latest status.`,
      });
    }

    if (status === 'cancelled') {
      const [items] = await connection.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = ? ORDER BY product_id',
        [order.id]
      );
      for (const item of items) {
        await connection.query(
          'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
          [item.quantity, item.product_id]
        );
      }
    }

    await connection.query('UPDATE orders SET status = ? WHERE id = ?', [status, order.id]);
    await connection.commit();
    res.json({ id: order.id, status });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
});

// GET /admin/reviews?page= - all reviews, newest first
router.get('/reviews', async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [rows] = await db.query(
    `SELECT reviews.id, reviews.rating, reviews.body, reviews.created_at,
            reviews.product_id, products.name AS product_name, users.name AS reviewer
     FROM reviews
     JOIN products ON reviews.product_id = products.id
     LEFT JOIN users ON reviews.user_id = users.id
     ORDER BY reviews.created_at DESC, reviews.id DESC
     LIMIT ? OFFSET ?`,
    [PAGE_SIZE + 1, (page - 1) * PAGE_SIZE]
  );
  res.json({ reviews: rows.slice(0, PAGE_SIZE), has_more: rows.length > PAGE_SIZE });
});

// DELETE /admin/reviews/:id
router.delete('/reviews/:id', async (req, res) => {
  const [result] = await db.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.status(204).send();
});

module.exports = router;
