import test from 'node:test';
import assert from 'node:assert/strict';
import { chunks, translate } from '../src/services/translate.js';

test('Tamil chunks respect the provider byte limit and preserve words', () => {
  const text = 'புதிய மீன் '.repeat(50).trim();
  const result = chunks(text);
  assert.ok(result.length > 1 && result.every(q => Buffer.byteLength(q) <= 500));
  assert.equal(result.join(' '), text);
});
test('invalid inputs are rejected before calling the provider', async () => {
  for (const text of ['', 42, 'x'.repeat(501)]) await assert.rejects(translate(text, 'ta', 'en'), { status: 400 });
  await assert.rejects(translate('test', 'en', 'xx'), { status: 400 });
});
test('successful results are cached per language pair', async t => {
  const request = t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(new URL(url).searchParams.get('langpair'), 'ta|si');
    return Response.json({ responseStatus: 200, responseData: { translatedText: 'මාළු' } });
  });
  for (let i = 0; i < 2; i++) assert.equal((await translate('மீன்','ta','si')).text, 'මාළු');
  assert.equal(request.mock.callCount(), 1);
});
test('quota and service failures never return placeholder descriptions', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ responseStatus: 429 }));
  await assert.rejects(translate('test','en','si'), {status:429});
  request.mock.mockImplementation(async () => { throw new Error('timeout'); });
  await assert.rejects(translate('test','en','si'), {status:502});
});
