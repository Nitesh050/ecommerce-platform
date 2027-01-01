const express = require('express');
const router = express.Router();
const db = require('../database');
const authenticateToken = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');

const CATEGORIES = ['floral', 'fresh', 'woody', 'sweet', 'spicy', 'gift-set'];

// Products with their review count, average rating (null if no reviews) and
// number sold
const PRODUCT_QUERY = `
  SELECT products.*, COALESCE(ratings.review_count, 0) AS review_count, ratings.average_rating,
         COALESCE(sales.units_sold, 0) AS units_sold
  FROM products
  LEFT JOIN (
    SELECT product_id, COUNT(*) AS review_count, ROUND(AVG(rating), 1) AS average_rating
    FROM reviews
    GROUP BY product_id
  ) AS ratings ON ratings.product_id = products.id
  LEFT JOIN (
    SELECT order_items.product_id, SUM(order_items.quantity) AS units_sold
    FROM order_items
    JOIN orders ON orders.id = order_items.order_id AND orders.status <> 'cancelled'
    GROUP BY order_items.product_id
  ) AS sales ON sales.product_id = products.id`;

// GET /products - all products. Optional filters: ?search=, ?category= and
// ?sort=new or ?sort=best (only products that have sold, most sold first)
router.get('/', async (req, res) => {
  const text = (name) => (typeof req.query[name] === 'string' ? req.query[name].trim() : '');
  const search = text('search');
  const category = text('category');
  const sort = text('sort');

  const conditions = [];
  const order = [];
  const values = [];
  const orderValues = [];

  if (search) {
    // Escape LIKE wildcards, so searching for "50%" looks for that exact text.
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    conditions.push('(products.name LIKE ? OR products.description LIKE ?)');
    values.push(pattern, pattern);
    order.push('products.name LIKE ? DESC');
    orderValues.push(pattern);
  }
  if (category) {
    conditions.push('products.category = ?');
    values.push(category);
  }
  if (sort === 'new') order.push('products.created_at DESC', 'products.id DESC');
  if (sort === 'best') {
    conditions.push('sales.units_sold > 0');
    order.push('sales.units_sold DESC');
  }
  order.push('products.id');

  const [rows] = await db.query(
    `${PRODUCT_QUERY}
     ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
     ORDER BY ${order.join(', ')}`,
    [...values, ...orderValues]
  );
  res.json(rows);
});

// GET /products/:id - get one product
router.get('/:id', async (req, res) => {
  const [rows] = await db.query(`${PRODUCT_QUERY} WHERE products.id = ?`, [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(rows[0]);
});

// Checks the product details an admin sent. Returns { error } or { product }.
function readProduct(input) {
  const text = (name) => (typeof input?.[name] === 'string' ? input[name].trim() : '');
  const product = {
    name: text('name'),
    price: input?.price,
    description: text('description'),
    category: text('category') || null,
    image: text('image') || null,
    stock_quantity: input?.stock_quantity ?? 0,
  };

  if (!product.name || product.name.length > 255) {
    return { error: 'Name is required and must be 255 characters or fewer' };
  }
  if (typeof product.price !== 'number' || !(product.price > 0) || product.price >= 1e8) {
    return { error: 'Price must be a number greater than 0' };
  }
  if (product.description.length > 5000) {
    return { error: 'Description must be 5000 characters or fewer' };
  }
  if (product.category && !CATEGORIES.includes(product.category)) {
    return { error: 'Unknown category' };
  }
  if (product.image && (product.image.length > 500 || !/^(\/(?!\/)|https?:\/\/)/.test(product.image))) {
    return { error: 'Image must start with / or https://' };
  }
  if (
    !Number.isInteger(product.stock_quantity) ||
    product.stock_quantity < 0 ||
    product.stock_quantity > 1000000
  ) {
    return { error: 'Stock must be a whole number from 0 to 1000000' };
  }
  return { product };
}

// POST /products - create a new product (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { error, product } = readProduct(req.body);
  if (error) return res.status(400).json({ error });

  const [result] = await db.query('INSERT INTO products SET ?', [product]);
  res.status(201).json({ id: result.insertId, ...product });
});

// PUT /products/:id - update a product (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { error, product } = readProduct(req.body);
  if (error) return res.status(400).json({ error });

  // expected_stock is the stock the admin saw when they opened the form. If a
  // customer has ordered since then, saving would undo that stock change.
  const expectedStock = req.body.expected_stock;
  const checkStock = Number.isInteger(expectedStock);
  const [result] = await db.query(
    `UPDATE products SET ? WHERE id = ? ${checkStock ? 'AND stock_quantity = ?' : ''}`,
    [product, req.params.id, ...(checkStock ? [expectedStock] : [])]
  );
  if (result.affectedRows === 0) {
    const [[current]] = await db.query('SELECT stock_quantity FROM products WHERE id = ?', [
      req.params.id,
    ]);
    if (!current) return res.status(404).json({ error: 'Product not found' });
    return res.status(409).json({
      error: `Stock changed to ${current.stock_quantity} while you were editing. Close the form, then edit again.`,
    });
  }
  res.json({ id: Number(req.params.id), ...product });
});

// DELETE /products/:id - delete a product (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  let result;
  try {
    [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
  } catch (err) {
    // Products in past orders must stay, so order history keeps working.
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'This product has been ordered, so it cannot be deleted' });
    }
    throw err;
  }
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.status(204).send();
});

module.exports = router;
