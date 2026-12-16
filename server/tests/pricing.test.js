import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestPrice, commission } from '../src/utils/pricing.js';

test('known category returns a range', () => {
  const p = suggestPrice('Prawn');
  assert.ok(p.min < p.max);
  assert.equal(p.demo, true);
});
test('unknown category uses default range', () => assert.equal(suggestPrice('xyz').min, 100));
test('10% commission on 100kg @ 400 LKR = 4000', () => assert.equal(commission(100 * 400), 4000));
