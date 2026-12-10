# Página de bio da Sassá de Minas: design curto

*10/12/2026*

## Por quê
Trocar o Linktree (5 botões pretos, link de Dia dos Pais vencido) por uma página que já vende na bio: mostra os produtos mais vendidos da semana, atualizados sozinhos todo dia, com a cara da Sassá.

## Abordagens consideradas
- **A) Vercel: página + função serverless (escolhida).** A função lê os pedidos dos últimos 7 dias pela API da Nuvemshop, monta o ranking e guarda por 24h. Tem poucas peças pra manter.
- B) GitHub Actions + Pages: um robô diário gera um arquivo JSON. É mais robusto, mas a configuração é mais técnica. Dá pra migrar depois.
- Ler o "Mais vendidos" público do site: descartada, porque conta o histórico inteiro e a lista quase não muda.

## O que aparece (celular primeiro, coluna de ~430px)
1. Logo da Sassá no círculo, @sassademinas, "Produtos com sabor de casa de vó!", ícones de Instagram, TikTok e YouTube.
2. Botão grande: **Acesse nosso site**, entrega em todo o Brasil.
3. **Mais vendidos da semana**: carrossel com 6 produtos (foto, nome, preço, "Ver produto"). Linha discreta: "atualizado hoje".
4. Card de destaque: **Queijo Canastra Irmãos Faria**, campeão de vendas.
5. Card do WhatsApp: compras e dúvidas, botão "Iniciar conversa".
6. Botões: Grupo VIP (link novo), Cestas e Kits, Cupom de primeira compra SASSA5.
7. Rodapé simples.

## Identidade visual
- Fundo creme (papel), amarelo Sassá do logo, marrom doce de leite nos textos e botões, vermelho do triângulo como acento.
- Títulos em serifada calorosa e textos em sans legível. Cantos arredondados e sombras suaves. Toque artesanal sem poluir.

## Como funciona por trás
- Repositório `sassa-bio` no GitHub da Sassá, com deploy automático na Vercel da Sassá.
- `api/best-sellers`: pedidos pagos dos últimos 7 dias (`/orders`, paginado), soma por produto, pega os 6 primeiros e busca foto, preço e link (`/products`). Cache de 24h na Vercel.
- Variáveis na Vercel: `NUVEMSHOP_STORE_ID=4306445`, `NUVEMSHOP_TOKEN`. O token nunca vai pro navegador.
- Sem token ou com a API fora do ar: mostra uma lista reserva fixa (os atuais "Mais vendidos" do site). A página nunca fica vazia.

## Fora desta versão
- Feed de posts do Instagram, como na referência: precisa da API da Meta. Fica pra depois.
- Domínio próprio (`bio.sassademinas.com.br`): no começo fica em `*.vercel.app`. O DNS é ligado depois.
- Analytics de cliques.
