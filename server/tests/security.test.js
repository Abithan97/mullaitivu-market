import test from 'node:test';
import assert from 'node:assert/strict';
import { rateLimit } from '../src/middleware/rateLimit.js';

function run(mw, ip) {
  let status = 200;
  const res = { setHeader() {}, status(s) { status = s; return this; }, json() { return this; } };
  let passed = false;
  mw({ ip }, res, () => { passed = true; });
  return { status, passed };
}

test('rate limiter blocks after max and isolates IPs', () => {
  const mw = rateLimit({ max: 2, windowMs: 60000 });
  assert.equal(run(mw, '1.1.1.1').passed, true);
  assert.equal(run(mw, '1.1.1.1').passed, true);
  const blocked = run(mw, '1.1.1.1');
  assert.equal(blocked.passed, false);
  assert.equal(blocked.status, 429);
  assert.equal(run(mw, '2.2.2.2').passed, true);
});
