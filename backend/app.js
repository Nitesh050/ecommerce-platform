const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { corsOrigins, trustedProxies } = require('./config');

const app = express();
app.set('trust proxy', trustedProxies);

app.use(helmet());
app.use(cors({ origin: corsOrigins }));
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello from the backend!');
});

app.use('/products/:productId/reviews', require('./routes/reviews'));
app.use('/products', require('./routes/products'));
app.use('/auth', require('./routes/auth'));
app.use('/cart', require('./routes/cart'));
app.use('/orders', require('./routes/orders'));
app.use('/admin', require('./routes/admin'));

// Any error a route didn't handle. Always JSON, because the frontend expects it.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'The request was not valid' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

module.exports = app;
