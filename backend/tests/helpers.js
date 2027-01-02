// Shared setup for the API tests. They run against a separate database, which
// is wiped each time, so its name must end in _test.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');

process.env.DB_NAME = process.env.TEST_DB_NAME || `${process.env.DB_NAME}_test`;
process.env.JWT_SECRET = 'only-used-by-the-tests-0123456789abcdef';
delete process.env.CORS_ORIGINS;
if (!process.env.DB_NAME.endsWith('_test')) {
  throw new Error('The test database name must end in _test, because the tests delete its data');
}

const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const { before, after } = require('node:test');
const db = require('../database');
const connectionSettings = require('../database/connection');
const app = require('../app');

const DELIVERY = {
  name: 'Asha Rao', phone: '9876543210', address: '1 Test Street',
  city: 'Pune', state: 'Maharashtra', pincode: '411001',
};

let server;
let counter = 0;

// Call once at the top of each test file. Pass any extra setup as a function:
// separate before() hooks can start before the tables exist.
function useApi(setup) {
  before(async () => {
    const connection = await mysql.createConnection({
      ...connectionSettings,
      multipleStatements: true,
    });
    await connection.query(
      fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8')
    );
    await connection.end();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', resolve);
    });
    if (setup) await setup();
  });

  after(async () => {
    if (server) {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    }
    await db.end();
  });
}

async function request(method, url, { token, body, headers } = {}) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}${url}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    body: text && response.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text,
  };
}

async function createUser({ role = 'customer', name = 'Asha Rao' } = {}) {
  counter += 1;
  const [result] = await db.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, `user${counter}@example.test`, 'unused', role]
  );
  const token = jwt.sign({ userId: result.insertId }, process.env.JWT_SECRET, { expiresIn: '5m' });
  return { id: result.insertId, token };
}

async function createProduct({ name = 'Rose', price = 100, stock = 10, category = null } = {}) {
  const [result] = await db.query(
    'INSERT INTO products (name, price, description, category, stock_quantity) VALUES (?, ?, ?, ?, ?)',
    [name, price, 'A test product', category, stock]
  );
  return result.insertId;
}

async function getStock(productId) {
  const [[row]] = await db.query('SELECT stock_quantity FROM products WHERE id = ?', [productId]);
  return row.stock_quantity;
}

async function placeOrder(user, productId, quantity = 1) {
  await request('POST', '/cart', { token: user.token, body: { productId, quantity } });
  return request('POST', '/orders', { token: user.token, body: { delivery: DELIVERY } });
}

module.exports = {
  DELIVERY, createProduct, createUser, db, getStock, placeOrder, request, useApi,
};
