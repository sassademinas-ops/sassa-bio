const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/best-sellers');
const FALLBACK = require('./fallback');

function fakeRes() {
  const res = { headers: {}, body: null, code: null };
  res.setHeader = (k, v) => (res.headers[k] = v);
  res.status = (c) => ((res.code = c), res);
  res.json = (b) => (res.body = b);
  return res;
}

const json = (data, status = 200) => ({ ok: status < 400, status, json: async () => data });

test('sem token: devolve reserva', async () => {
  delete process.env.NUVEMSHOP_TOKEN;
  const res = fakeRes();
  await handler({}, res);
  assert.equal(res.body.source, 'fallback');
  assert.equal(res.body.products.length, 6);
});

test('ao vivo: ranqueia, pula produto apagado, completa com reserva', async () => {
  process.env.NUVEMSHOP_TOKEN = 't';
  process.env.NUVEMSHOP_STORE_ID = '1';
  const calls = [];
  global.fetch = async (url, opts) => {
    calls.push({ url, opts });
    if (url.includes('/orders') && url.includes('page=1&')) {
      return json([{ products: [{ product_id: 10, quantity: 5 }, { product_id: 20, quantity: 9 }] }]);
    }
    if (url.includes('/orders')) return json([]);
    if (url.endsWith('/products/20')) return json({}, 404);
    if (url.endsWith('/products/10')) {
      return json({ name: { pt: 'Queijo X' }, handle: { pt: 'queijo-x' }, variants: [{ price: '99.90', promotional_price: null }], images: [{ src: 'img.webp' }] });
    }
  };
  const res = fakeRes();
  await handler({}, res);
  assert.equal(res.body.source, 'live');
  assert.deepEqual(res.body.products[0], { name: 'Queijo X', price: 99.9, image: 'img.webp', url: 'https://sassademinas.com.br/produtos/queijo-x/' });
  assert.equal(res.body.products.length, 6);
  assert.equal(res.body.products[1].url, FALLBACK[0].url);
  assert.equal(calls[0].opts.headers.Authentication, 'bearer t');
  assert.match(res.headers['Cache-Control'], /s-maxage=86400/);
});

test('ao vivo: pula brinde de preço zero', async () => {
  process.env.NUVEMSHOP_TOKEN = 't';
  process.env.NUVEMSHOP_STORE_ID = '1';
  global.fetch = async (url) => {
    if (url.includes('/orders') && url.includes('page=1&')) return json([{ products: [{ product_id: 1, quantity: 50 }, { product_id: 2, quantity: 3 }] }]);
    if (url.includes('/orders')) return json([]);
    const free = url.endsWith('/products/1');
    return json({ name: { pt: free ? 'Brinde' : 'Doce' }, handle: { pt: free ? 'brinde' : 'doce' }, variants: [{ price: free ? '0.00' : '10.00' }], images: [{ src: 'i' }] });
  };
  const res = fakeRes();
  await handler({}, res);
  assert.equal(res.body.products[0].name, 'Doce');
  assert.ok(!res.body.products.some((p) => p.name === 'Brinde'));
});

test('API fora do ar: devolve reserva com 200', async () => {
  process.env.NUVEMSHOP_TOKEN = 't';
  global.fetch = async () => json({}, 500);
  const orig = console.error;
  console.error = () => {};
  const res = fakeRes();
  await handler({}, res);
  console.error = orig;
  assert.equal(res.code, 200);
  assert.equal(res.body.source, 'fallback');
});
