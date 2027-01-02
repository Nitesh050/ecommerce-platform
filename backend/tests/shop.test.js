const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  DELIVERY, createProduct, createUser, db, getStock, placeOrder, request, useApi,
} = require('./helpers');

useApi();

test('only known sites get permission to read API replies', async () => {
  const allowed = await request('GET', '/products', { headers: { Origin: 'http://localhost:3002' } });
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:3002');

  for (const Origin of ['https://evil.example', 'http://localhost.evil.example:3000']) {
    const refused = await request('GET', '/products', { headers: { Origin } });
    assert.equal(refused.headers.get('access-control-allow-origin'), null);
  }
});

test('security headers are set and the framework is not advertised', async () => {
  const { headers } = await request('GET', '/products');
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.ok(headers.get('content-security-policy'));
  assert.equal(headers.get('x-powered-by'), null);
});

test('products can be searched, and wildcards are treated as text', async () => {
  await createProduct({ name: 'Vanilla 50%', category: 'sweet' });
  const names = async (query) =>
    (await request('GET', `/products?${query}`)).body.map((product) => product.name);

  assert.deepEqual(await names('search=VANILLA'), ['Vanilla 50%']);
  assert.deepEqual(await names('search=%25'), ['Vanilla 50%']);
  assert.deepEqual(await names("search=' OR 1=1 --"), []);
  assert.deepEqual(await names('category=sweet'), ['Vanilla 50%']);
});

test('the cart needs a login and valid numbers', async () => {
  const user = await createUser();
  const productId = await createProduct();
  const add = (body, token = user.token) => request('POST', '/cart', { token, body });

  assert.equal((await add({ productId }, null)).status, 401);
  for (const body of [
    { productId, quantity: -1 }, { productId, quantity: 1.5 }, { productId, quantity: '2' },
    { productId: { id: 1 } }, { productId: 999999 }, {},
  ]) {
    assert.equal((await add(body)).status, 400, JSON.stringify(body));
  }

  await add({ productId, quantity: 2 });
  assert.equal((await add({ productId })).body[0].quantity, 3);
});

test('an order uses database prices, reduces stock and empties the cart', async () => {
  const user = await createUser();
  const productId = await createProduct({ price: 19.99, stock: 5 });
  await request('POST', '/cart', { token: user.token, body: { productId, quantity: 3, price: 1 } });

  const order = await request('POST', '/orders', {
    token: user.token, body: { delivery: DELIVERY, total_amount: 1 },
  });
  assert.equal(order.status, 201);
  assert.equal(order.body.total_amount, 59.97);
  assert.equal(await getStock(productId), 2);
  assert.deepEqual((await request('GET', '/cart', { token: user.token })).body, []);
});

test('a failed order changes nothing', async () => {
  const user = await createUser();
  const plenty = await createProduct({ stock: 10 });
  const scarce = await createProduct({ stock: 1 });
  await request('POST', '/cart', { token: user.token, body: { productId: plenty, quantity: 2 } });
  const order = await placeOrder(user, scarce, 2);

  assert.equal(order.status, 409);
  assert.equal(await getStock(plenty), 10);
  assert.equal(await getStock(scarce), 1);
  assert.equal((await request('GET', '/cart', { token: user.token })).body.length, 2);
});

test('only one of two customers can buy the last item', async () => {
  const productId = await createProduct({ stock: 1 });
  const users = [await createUser(), await createUser()];
  const results = await Promise.all(users.map((user) => placeOrder(user, productId)));

  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await getStock(productId), 0);
});

test('a double click creates one order', async () => {
  const user = await createUser();
  const productId = await createProduct({ stock: 5 });
  await request('POST', '/cart', { token: user.token, body: { productId } });
  const order = () =>
    request('POST', '/orders', { token: user.token, body: { delivery: DELIVERY } });

  const results = await Promise.all([order(), order()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
  assert.equal(await getStock(productId), 4);
});

test('orders need a valid delivery address', async () => {
  const user = await createUser();
  await request('POST', '/cart', { token: user.token, body: { productId: await createProduct() } });
  for (const bad of [{ phone: '123' }, { pincode: '12' }, { address: ' ' }, { city: { a: 1 } }]) {
    const order = await request('POST', '/orders', {
      token: user.token, body: { delivery: { ...DELIVERY, ...bad } },
    });
    assert.equal(order.status, 400, JSON.stringify(bad));
  }
});

test("customers cannot see each other's orders", async () => {
  const [owner, other] = [await createUser(), await createUser()];
  const { body: order } = await placeOrder(owner, await createProduct());

  assert.equal((await request('GET', `/orders/${order.id}`, { token: owner.token })).status, 200);
  assert.equal((await request('GET', `/orders/${order.id}`, { token: other.token })).status, 404);
  assert.deepEqual((await request('GET', '/orders', { token: other.token })).body, []);
});

test('only customers who ordered a product can review it, once', async () => {
  const [buyer, visitor] = [await createUser({ name: 'Asha Rao' }), await createUser()];
  const productId = await createProduct();
  await placeOrder(buyer, productId);
  const review = (user, body = { rating: 4, body: '<b>Nice</b>' }) =>
    request('POST', `/products/${productId}/reviews`, { token: user.token, body });

  assert.equal((await review(visitor)).status, 403);
  assert.equal((await review(buyer, { rating: 6, body: 'x' })).status, 400);
  assert.equal((await review(buyer)).status, 201);
  assert.equal((await review(buyer)).status, 409);

  const { body: reviews } = await request('GET', `/products/${productId}/reviews`);
  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].reviewer, 'Asha');
  await db.query('DELETE FROM reviews');
});
