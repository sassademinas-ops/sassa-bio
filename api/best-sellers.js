const { rankProducts, fillWithFallback } = require('../lib/rank');
const FALLBACK = require('../lib/fallback');

const TOP = 6;
const DAYS = 7;
const MAX_PAGES = 50; // 50 x 200 = 10 mil pedidos/semana, folga grande

async function api(path) {
  const res = await fetch(`https://api.nuvemshop.com.br/v1/${process.env.NUVEMSHOP_STORE_ID}${path}`, {
    headers: {
      Authentication: `bearer ${process.env.NUVEMSHOP_TOKEN}`,
      'User-Agent': process.env.NUVEMSHOP_USER_AGENT || 'Sassa Bio',
    },
  });
  if (res.status === 404) return null; // produto apagado ou página além da última
  if (!res.ok) throw new Error(`Nuvemshop ${res.status} em ${path}`);
  return res.json();
}

async function weekOrders() {
  const since = new Date(Date.now() - DAYS * 864e5).toISOString();
  const orders = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const batch = await api(`/orders?created_at_min=${since}&payment_status=paid&per_page=200&page=${page}&fields=products`);
    if (!batch || batch.length === 0) break;
    orders.push(...batch);
    if (batch.length < 200) break;
  }
  return orders;
}

async function productCard(id) {
  const p = await api(`/products/${id}`);
  if (!p || p.published === false) return null;
  const v = (p.variants || [])[0] || {};
  const image = (p.images || [])[0];
  const price = Number(v.promotional_price || v.price);
  if (!image || !(price > 0)) return null; // brindes grátis não entram na vitrine
  return {
    name: p.name.pt || Object.values(p.name)[0],
    price,
    image: image.src,
    url: p.canonical_url || `https://sassademinas.com.br/produtos/${p.handle.pt}/`,
  };
}

async function liveBestSellers() {
  // Pega alguns a mais para cobrir produtos apagados/despublicados.
  const ranked = rankProducts(await weekOrders(), TOP + 4);
  const cards = (await Promise.all(ranked.map((r) => productCard(r.product_id)))).filter(Boolean);
  return fillWithFallback(cards.slice(0, TOP), FALLBACK, TOP);
}

module.exports = async (req, res) => {
  let body = { updatedAt: new Date().toISOString(), source: 'fallback', products: FALLBACK };
  if (process.env.NUVEMSHOP_TOKEN && process.env.NUVEMSHOP_STORE_ID) {
    try {
      body = { ...body, source: 'live', products: await liveBestSellers() };
    } catch (err) {
      console.error(err);
    }
  }
  // Ao vivo: CDN guarda 24h. Reserva: só 1h, para pegar o token/API de volta logo.
  res.setHeader('Cache-Control', body.source === 'live' ? 's-maxage=86400, stale-while-revalidate=3600' : 's-maxage=3600');
  res.status(200).json(body);
};
