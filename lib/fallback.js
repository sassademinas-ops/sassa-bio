// Lista reserva: "Mais vendidos" do site em 10/12/2026. Usada sem token, com a API fora do ar ou para completar a semana.
const img = (f) => `https://acdn-us.mitiendanube.com/stores/004/306/445/products/${f}-480-0.webp`;
const url = (h) => `https://sassademinas.com.br/produtos/${h}/`;

module.exports = [
  { name: 'Manteiga Artesanal Real', price: 89.9, image: img('manteiga_artesanal_real_379_1_19ac69d9c67e2922fffbdf4a0b65aa63-1-34652a6649834e2e2017102875822791'), url: url('manteiga-artesanal-real') },
  { name: 'Bala de Doce de Leite Puxa-Puxa', price: 69.9, image: img('baladedocedeleitetradicional-bae7153ad0c7cdc8ed17585915110098'), url: url('bala-de-doce-de-leite-puxa-puxa') },
  { name: 'Doce Artesanal De Marmelo', price: 58.9, image: img('79cb3d56-6246-4c7b-9ba4-45b4ea04b274-c237c093804df67be117374770179173'), url: url('doce-artesanal-de-marmelo') },
  { name: 'Requeijão De Corte Com Raspas Do Tacho', price: 89.9, image: img('7fa9bcf7-0a64-48dc-82b4-a9aa9484a6a5-226d5cea8491a176db17176080608499'), url: url('requeijao-de-corte-com-raspas-do-tacho') },
  { name: 'Queijo Minas Artesanal Cremoso', price: 89.9, image: img('whatsapp-image-2024-11-19-at-15-06-54-a67b334603125b994317320396584253'), url: url('queijo-minas-artesanal-cremoso') },
  { name: 'Manteiga Artesanal Patricia', price: 89.9, image: img('manteiga_patricia_375_1_6cbfe7829b770874c04327fb43f0a074-81f9e956acb35377c317102873414193'), url: url('manteiga-artesanal-patricia') },
];
