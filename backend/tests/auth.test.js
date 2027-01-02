const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { createUser, db, request, useApi } = require('./helpers');

useApi();

const signup = (body) => request('POST', '/auth/signup', { body });
const login = (email, password) => request('POST', '/auth/login', { body: { email, password } });

test('a new customer can sign up, log in and read their details', async () => {
  const created = await signup({ name: 'Asha', email: ' asha@example.test ', password: 'password-1' });
  assert.equal(created.status, 201);

  const session = await login('asha@example.test', 'password-1');
  assert.equal(session.status, 200);
  assert.equal(session.body.role, 'customer');
  assert.equal(session.body.password_hash, undefined);

  const me = await request('GET', '/auth/me', { token: session.body.token });
  assert.deepEqual(me.body, {
    id: created.body.id, name: 'Asha', email: 'asha@example.test', role: 'customer',
  });

  const [[row]] = await db.query('SELECT password_hash FROM users WHERE id = ?', [created.body.id]);
  assert.match(row.password_hash, /^\$2[aby]\$/);
});

test('signup cannot be used to become an admin', async () => {
  const { body } = await signup({
    name: 'Eve', email: 'eve@example.test', password: 'password-1', role: 'admin',
  });
  const [[row]] = await db.query('SELECT role FROM users WHERE id = ?', [body.id]);
  assert.equal(row.role, 'customer');
});

test('signup rejects bad details', async () => {
  const good = { name: 'Ben', email: 'ben@example.test', password: 'password-1' };
  for (const bad of [
    { name: '  ' }, { name: 'x'.repeat(256) }, { email: 'not-an-email' }, { email: { a: 1 } },
    { password: 'short' }, { password: 'é'.repeat(40) }, { password: ['password-1'] },
  ]) {
    assert.equal((await signup({ ...good, ...bad })).status, 400, JSON.stringify(bad));
  }
});

test('an email can only be used once, even by two signups at the same time', async () => {
  const details = { name: 'Dia', email: 'dia@example.test', password: 'password-1' };
  const results = await Promise.all([signup(details), signup(details)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
});

test('login accepts only text, so it cannot be tricked with an object', async () => {
  assert.equal((await login({ email: 1 }, 'password-1')).status, 400);
  assert.equal((await login('asha@example.test', { password: 1 })).status, 400);
});

test('repeated wrong passwords are blocked for that account only', async () => {
  await signup({ name: 'Cy', email: 'cy@example.test', password: 'password-1' });
  await signup({ name: 'Flo', email: 'flo@example.test', password: 'password-1' });

  for (let i = 0; i < 5; i += 1) {
    assert.equal((await login('cy@example.test', 'wrong-password')).status, 401);
  }
  const blocked = await login('CY@example.test', 'password-1');
  assert.equal(blocked.status, 429);
  assert.match(blocked.body.error, /too many failed logins/i);

  assert.equal((await login('flo@example.test', 'password-1')).status, 200);
});

test('forged and expired tokens are refused', async () => {
  const user = await createUser();
  const payload = { userId: user.id };
  const forged = [
    jwt.sign(payload, 'another-secret-that-is-long-enough-to-use'),
    jwt.sign(payload, '', { algorithm: 'none' }),
    jwt.sign(payload, process.env.JWT_SECRET, { algorithm: 'HS512' }),
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: -1 }),
    'nonsense',
  ];
  for (const token of forged) {
    assert.equal((await request('GET', '/auth/me', { token })).status, 401);
  }
  assert.equal((await request('GET', '/auth/me', { token: user.token })).status, 200);
});
