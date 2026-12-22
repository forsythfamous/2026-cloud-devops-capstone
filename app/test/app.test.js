const test = require('node:test');
const assert = require('node:assert/strict');
const { app } = require('../app');
const { estimate } = require('../estimate');

async function get(t, route) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return fetch(`http://127.0.0.1:${server.address().port}${route}`);
}

test('estimate() compares always-on with scheduled use', () => {
  assert.deepEqual(estimate(0.1, 8), { alwaysOn: 72, scheduled: 24, saving: 48 });
});

test('estimate() rejects more than 24 hours a day', () => {
  assert.throws(() => estimate(0.1, 25), RangeError);
});

test('GET / serves the page', async (t) => {
  const response = await get(t, '/');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Cloud cost estimator/);
});

test('GET /health returns ok', async (t) => {
  const response = await get(t, '/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('GET /version returns "local" outside the pipeline', async (t) => {
  const response = await get(t, '/version');
  assert.equal(await response.text(), 'local');
});

test('GET /api/estimate returns the estimate', async (t) => {
  const response = await get(t, '/api/estimate?rate=0.1&hours=8');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).saving, 48);
});

test('GET /api/estimate rejects missing values', async (t) => {
  const response = await get(t, '/api/estimate');
  assert.equal(response.status, 400);
});
