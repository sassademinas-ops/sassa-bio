// Soma as quantidades vendidas por produto (variantes juntas) e devolve os n mais vendidos.
function rankProducts(orders, n = 6) {
  const totals = new Map();
  for (const order of orders) {
    for (const item of order.products || []) {
      if (!item.product_id) continue;
      totals.set(item.product_id, (totals.get(item.product_id) || 0) + Number(item.quantity || 0));
    }
  }
  return [...totals]
    .map(([product_id, quantity]) => ({ product_id, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, n);
}

// Completa a lista ao vivo com a reserva até n itens, sem repetir URL.
function fillWithFallback(live, fallback, n = 6) {
  const seen = new Set(live.map((p) => p.url));
  return [...live, ...fallback.filter((p) => !seen.has(p.url))].slice(0, n);
}

module.exports = { rankProducts, fillWithFallback };
