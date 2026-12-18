// Regras de leitura de um pedido devolvido pela API.

// GET /pedidos/pedido/{id} devolve { quantidade_itens_pedido, pedido }. Aceita também o pedido "solto".
export const pedidoDe = (resposta) => resposta?.pedido ?? resposta;

export const statusDe = (pedido) => String(pedido?.status ?? "").toUpperCase();

export const itensDe = (pedido) => (Array.isArray(pedido?.itens) ? pedido.itens : []);

export const unidadesDe = (pedido) => itensDe(pedido).reduce((soma, i) => soma + i.quantidade, 0);
