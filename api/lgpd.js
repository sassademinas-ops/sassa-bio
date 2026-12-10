// Webhooks LGPD da Nuvemshop (store/redact, customers/redact, customers/data_request).
// A página não armazena nenhum dado de loja ou cliente, então só confirma o recebimento.
module.exports = (req, res) => res.status(200).json({ ok: true, stored_data: false });
