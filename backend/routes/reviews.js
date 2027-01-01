const express = require('express');
// mergeParams gives these routes access to :productId from index.js
const router = express.Router({ mergeParams: true });
const db = require('../database');
const authenticateToken = require('../middleware/auth');

const MAX_LENGTH = 1000;

router.use((req, res, next) => {
  if (!/^\d+$/.test(req.params.productId)) {
    return res.status(404).json({ error: 'Product not found' });
  }
  next();
});

// 'allowed', 'not_ordered' or 'already_reviewed'
async function getReviewStatus(userId, productId) {
  const [[row]] = await db.query(
    `SELECT
       EXISTS (SELECT 1 FROM reviews WHERE user_id = ? AND product_id = ?) AS reviewed,
       EXISTS (SELECT 1
               FROM orders
               JOIN order_items ON order_items.order_id = orders.id
               WHERE orders.user_id = ? AND order_items.product_id = ?
                 AND orders.status <> 'cancelled') AS ordered`,
    [userId, productId, userId, productId]
  );
  if (row.reviewed) return 'already_reviewed';
  return row.ordered ? 'allowed' : 'not_ordered';
}

// GET /products/:productId/reviews - newest first, with first names only
router.get('/', async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT reviews.id, reviews.rating, reviews.body, reviews.created_at,
              SUBSTRING_INDEX(TRIM(users.name), ' ', 1) AS reviewer
       FROM reviews
       LEFT JOIN users ON reviews.user_id = users.id
       WHERE reviews.product_id = ?
       ORDER BY reviews.created_at DESC, reviews.id DESC`,
      [req.params.productId]
    );
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load reviews' });
  }
});

// GET /products/:productId/reviews/status - can the logged-in user review this?
router.get('/status', authenticateToken, async (req, res) => {
  try {
    res.json({ status: await getReviewStatus(req.user.userId, req.params.productId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not check your review status' });
  }
});

// POST /products/:productId/reviews - only for customers who ordered the product
router.post('/', authenticateToken, async (req, res) => {
  const rating = req.body?.rating;
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be a whole number from 1 to 5' });
  }
  if (!body) {
    return res.status(400).json({ error: 'Please write a review' });
  }
  if (body.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Review must be ${MAX_LENGTH} characters or fewer` });
  }

  try {
    const status = await getReviewStatus(req.user.userId, req.params.productId);
    if (status === 'not_ordered') {
      return res.status(403).json({ error: 'You can only review products you have ordered' });
    }
    if (status === 'already_reviewed') {
      return res.status(409).json({ error: 'You have already reviewed this product' });
    }

    const [result] = await db.query(
      'INSERT INTO reviews (product_id, user_id, rating, body) VALUES (?, ?, ?, ?)',
      [req.params.productId, req.user.userId, rating, body]
    );
    res.status(201).json({ id: result.insertId, rating, body });
  } catch (err) {
    // Two requests at once: the unique key rejects the second one.
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'You have already reviewed this product' });
    }
    console.error(err);
    res.status(500).json({ error: 'Could not save your review. Please try again.' });
  }
});

module.exports = router;
