const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createProduct, createUser, db, getStock, placeOrder, request, useApi } = require('./helpers');

let admin;
let customer;
useApi(async () => {
  admin = await createUser({ role: 'admin' });
  customer = await createUser();
});

const PRODUCT = { name: 'Musk', price: 250, category: 'woody', stock_quantity: 4 };

test('admin actions are refused for everyone else', async () => {
  const actions = [
    ['POST', '/products'], ['PUT', '/products/1'], ['DELETE', '/products/1'],
    ['GET', '/admin/orders'], ['PATCH', '/admin/orders/1'],
    ['GET', '/admin/reviews'], ['DELETE', '/admin/reviews/1'],
  ];
  for (const [method, url] of actions) {
    assert.equal((await request(method, url)).status, 401, `${method} ${url} without login`);
    const asCustomer = await request(method, url, { token: customer.token });
    assert.equal(asCustomer.status, 403, `${method} ${url} as a customer`);
  }
});

test('removing the admin role takes effect immediately', async () => {
  const former = await createUser({ role: 'admin' });
  assert.equal((await request('GET', '/admin/orders', { token: former.token })).status, 200);
  await db.query("UPDATE users SET role = 'customer' WHERE id = ?", [former.id]);
  assert.equal((await request('GET', '/admin/orders', { token: former.token })).status, 403);
});

test('product details are checked', async () => {
  const create = (changes) =>
    request('POST', '/products', { token: admin.token, body: { ...PRODUCT, ...changes } });

  assert.equal((await create({})).status, 201);
  for (const bad of [
    { name: '' }, { price: 0 }, { price: '5' }, { stock_quantity: -1 },
    { category: 'unknown' }, { image: 'javascript:alert(1)' },
  ]) {
    assert.equal((await create(bad)).status, 400, JSON.stringify(bad));
  }
});

test('editing a product does not undo stock sold in the meantime', async () => {
  const id = await createProduct({ stock: 5 });
  await placeOrder(customer, id, 2);
  const save = (expected) =>
    request('PUT', `/products/${id}`, {
      token: admin.token, body: { ...PRODUCT, stock_quantity: 5, expected_stock: expected },
    });

  assert.equal((await save(5)).status, 409);
  assert.equal(await getStock(id), 3);
  assert.equal((await save(3)).status, 200);
});

test('orders follow the allowed steps, and ordered products cannot be deleted', async () => {
  const id = await createProduct();
  const { body: order } = await placeOrder(customer, id);
  const move = (status) =>
    request('PATCH', `/admin/orders/${order.id}`, { token: admin.token, body: { status } });

  assert.equal((await move('delivered')).status, 409);
  for (const status of ['paid', 'shipped', 'delivered']) {
    assert.equal((await move(status)).status, 200, status);
  }
  assert.equal((await move('cancelled')).status, 409);

  const removal = await request('DELETE', `/products/${id}`, { token: admin.token });
  assert.equal(removal.status, 409);
});

test('cancelling twice at once returns the stock once', async () => {
  const id = await createProduct({ stock: 5 });
  const { body: order } = await placeOrder(customer, id, 2);
  const cancel = () =>
    request('PATCH', `/admin/orders/${order.id}`, {
      token: admin.token, body: { status: 'cancelled' },
    });

  const results = await Promise.all([cancel(), cancel()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  assert.equal(await getStock(id), 5);
});
