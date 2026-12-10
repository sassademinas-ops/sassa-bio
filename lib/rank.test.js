const test = require('node:test');
const assert = require('node:assert/strict');
const { rankProducts, fillWithFallback } = require('./rank');

const order = (...items) => ({ products: items.map(([product_id, quantity]) => ({ product_id, quantity })) });

test('soma variantes do mesmo produto e ordena por quantidade', () => {
  const orders = [order([1, 2], [2, 1]), order([1, 1], [3, 5]), order([2, 1])];
  assert.deepEqual(rankProducts(orders), [
    { product_id: 3, quantity: 5 },
    { product_id: 1, quantity: 3 },
    { product_id: 2, quantity: 2 },
  ]);
});

test('corta em n', () => {
  const orders = [order([1, 1], [2, 2], [3, 3])];
  assert.deepEqual(rankProducts(orders, 2).map((p) => p.product_id), [3, 2]);
});

test('ignora itens sem product_id e quantidades em texto viram número', () => {
  const orders = [{ products: [{ product_id: null, quantity: 9 }, { product_id: 7, quantity: '4' }] }, {}];
  assert.deepEqual(rankProducts(orders), [{ product_id: 7, quantity: 4 }]);
});

test('completa com fallback sem duplicar url e respeita n', () => {
  const live = [{ url: 'a' }, { url: 'b' }];
  const fallback = [{ url: 'b' }, { url: 'c' }, { url: 'd' }, { url: 'e' }];
  assert.deepEqual(fillWithFallback(live, fallback, 4).map((p) => p.url), ['a', 'b', 'c', 'd']);
});
