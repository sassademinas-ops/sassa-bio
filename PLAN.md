# Página de bio da Sassá: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Página de bio estática na Vercel, com a vitrine "Mais vendidos da semana" alimentada por uma função que lê os pedidos dos últimos 7 dias na Nuvemshop.

**Architecture:** `index.html` (HTML, CSS e JS inline, sem build) faz `fetch('/api/best-sellers')`. A função serverless Node chama a API da Nuvemshop, gera o ranking e responde com cache de CDN de 24h. Sem token ou com erro, a função devolve uma lista reserva fixa.

**Tech Stack:** HTML/CSS puro, Vercel Node functions (Node 20, `fetch` nativo), `node:test`. Zero dependências.

**Spec:** `bio-page/DESIGN.md`

## Global Constraints
- API: `https://api.nuvemshop.com.br/v1/{STORE_ID}`, header `Authentication: bearer {TOKEN}` e um `User-Agent` obrigatório.
- Variáveis de ambiente: `NUVEMSHOP_STORE_ID` (4306445), `NUVEMSHOP_TOKEN`. O token nunca vai para o cliente.
- Cache: `Cache-Control: s-maxage=86400, stale-while-revalidate=3600`.
- Top 6. Janela: 7 dias. Só pedidos com `payment_status=paid`.
- Links: VIP `https://chat.whatsapp.com/CoZvBtbz9yHIxN8966riog`, WhatsApp `https://wa.me/5511972669994`, site `https://www.sassademinas.com.br/`, cestas `https://sassademinas.com.br/cestas-e-kits/`, campeão `https://sassademinas.com.br/produtos/queijo-canastra-irmaos-faria`.

## Review Focus
- Mesmo produto vendido em variantes diferentes: as quantidades somam no mesmo `product_id`.
- Semana com menos de 6 produtos vendidos: completa com a lista reserva, sem duplicar.
- Produto despublicado ou apagado depois da venda (404 em `/products/{id}`): é pulado.
- Mais de 200 pedidos na semana: pagina até receber uma página vazia ou um 404.
- API fora do ar ou token inválido: responde 200 com a lista reserva e `source: "fallback"`.

---

### Task 1: Ranking (lógica pura)
**Files:** Create `bio-page/lib/rank.js`, `bio-page/lib/rank.test.js`
**Produces:** `rankProducts(orders: Order[], n = 6) -> {product_id, quantity}[]`, ordenado por quantidade decrescente.
- [ ] Testes: soma variantes do mesmo produto; ordena; corta em `n`; ignora itens sem `product_id`.
- [ ] Implementar. Rodar `node --test bio-page/lib`. Esperado: PASS.

### Task 2: Função `api/best-sellers.js`
**Files:** Create `bio-page/api/best-sellers.js`, `bio-page/lib/fallback.js`
**Consumes:** `rankProducts`. **Produces:** JSON `{updatedAt, source: "live"|"fallback", products: [{name, price, image, url}]}`.
- [ ] Busca `/orders?created_at_min=<agora-7d>&payment_status=paid&per_page=200&page=N&fields=products`, paginando.
- [ ] Ranqueia os produtos e busca cada um em `/products/{id}` (nome pt, preço da 1ª variante, 1ª imagem, `canonical_url`). Pula os que derem 404 e completa com o fallback.
- [ ] Qualquer erro ou token ausente: usa o fallback. Aplica o header de cache.
- [ ] Teste: `merge` do fallback sem duplicar URL (em `rank.test.js`).

### Task 3: `index.html`
**Files:** Create `bio-page/index.html`, `bio-page/assets/logo.webp`
- [ ] Seções na ordem do DESIGN. Paleta: creme `#FFF6E3`, amarelo `#F6D33C`, marrom `#4A2E1A`, vermelho `#C9302C`. Fontes Fraunces e Inter (Google Fonts).
- [ ] Carrossel com scroll-snap horizontal. Esqueleto enquanto carrega. Exibe o rótulo "atualizado em".
- [ ] Verificar no navegador em 390px de largura.

### Task 4: Deploy
- [ ] Criar o repositório `sassa-bio` no GitHub da Sassá e dar push.
- [ ] Importar o repositório na Vercel (root `bio-page`) e conferir que o fallback aparece no ar.

### Task 5: Token da Nuvemshop
- [ ] Criar o app no Portal de Parceiros e instalar na loja (usuário confirma cada passo). Colocar `NUVEMSHOP_TOKEN` na Vercel, fazer redeploy e conferir `source: "live"`.
