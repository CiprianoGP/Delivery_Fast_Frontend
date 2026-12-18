const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const dinheiro = (valor) => moeda.format(Number(valor) || 0);

export const normalizar = (texto) =>
  String(texto).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
