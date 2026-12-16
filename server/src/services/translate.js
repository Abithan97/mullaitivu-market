const languages = new Set(['ta', 'en', 'si']);
const cache = new Map();
const fail = (status, message) => Object.assign(new Error(message), { status });

// MyMemory accepts up to 500 UTF-8 bytes per query. Prefer word boundaries.
export function chunks(text) {
  const parts = [];
  let part = '';
  for (const word of text.split(/(\s+)/u)) {
    if (Buffer.byteLength(part + word) > 500 && part.trim()) {
      parts.push(part.trim());
      part = '';
    }
    if (Buffer.byteLength(word) > 500 && word.trim()) {
      throw fail(400, 'Please break up very long words or links before translating.');
    }
    part += word.trim() ? word : ' ';
  }
  if (part.trim()) parts.push(part.trim());
  return parts;
}

export async function translate(text, from, to) {
  if (typeof text !== 'string' || !text.trim() || !languages.has(from) || !languages.has(to)) {
    throw fail(400, 'Enter text and select a supported language.');
  }
  text = text.trim();
  if (Buffer.byteLength(text) > 3000) throw fail(400, 'Please shorten the description before translating.');
  if (from === to) return { text };
  const output = [];
  const signal = AbortSignal.timeout(20000);
  for (const q of chunks(text)) {
    const params = new URLSearchParams({ q, langpair: from + '|' + to });
    const key = params.toString();
    const hit = cache.get(key);
    if (hit && hit.expires > Date.now()) {
      output.push(hit.value);
      continue;
    }
    let res, data;
    try {
      res = await fetch('https://api.mymemory.translated.net/get?' + key, { signal });
      data = await res.json().catch(() => null);
    } catch {
      throw fail(502, 'Translation unavailable. Try again later or type the description manually.');
    }
    const value = data?.responseData?.translatedText;
    if (res.status === 429 || Number(data?.responseStatus) === 429 || data?.quotaFinished === true) {
      throw fail(429, 'Translation limit reached. Try later or enter the translation manually.');
    }
    if (!res.ok || Number(data?.responseStatus) !== 200 || typeof value !== 'string' || !value.trim() || /^MYMEMORY WARNING/i.test(value)) {
      throw fail(502, 'Translation unavailable. Try again later or type the description manually.');
    }
    if (cache.size >= 256) cache.delete(cache.keys().next().value);
    cache.set(key, { value: value.trim(), expires: Date.now() + 3600000 });
    output.push(value.trim());
  }
  return { text: output.join(' '), mocked: false };
}
