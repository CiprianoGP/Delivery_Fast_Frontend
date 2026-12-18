// A sacola vive no navegador (localStorage). O pedido só é criado na API quando a pessoa confirma.
const CHAVE = "df_sacola";
export const MAX_POR_ITEM = 20;

function valido(i) {
  return i && typeof i.chave === "string" && typeof i.sabor === "string"
    && Number.isFinite(i.preco) && Number.isInteger(i.quantidade) && i.quantidade > 0;
}

function carregar() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    return Array.isArray(dados) ? dados.filter(valido) : [];
  } catch {
    return [];
  }
}

let itens = carregar();
const ouvintes = new Set();

function avisar() {
  ouvintes.forEach((fn) => fn());
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* sem armazenamento */ }
  avisar();
}

// Se a sacola mudar em outra aba, esta aba acompanha.
window.addEventListener("storage", (e) => {
  if (e.key === CHAVE) {
    itens = carregar();
    avisar();
  }
});

export const sacola = {
  itens: () => itens,
  quantidade: () => itens.reduce((soma, i) => soma + i.quantidade, 0),
  total: () => itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0),
  quantidadeDoPrato: (itemId) => itens.filter((i) => i.itemId === itemId).reduce((s, i) => s + i.quantidade, 0),
  adicionar(item, quantidade = 1) {
    const existente = itens.find((i) => i.chave === item.chave);
    if (existente) existente.quantidade = Math.min(MAX_POR_ITEM, existente.quantidade + quantidade);
    else itens.push({ ...item, quantidade: Math.min(MAX_POR_ITEM, quantidade) });
    salvar();
  },
  alterar(chave, delta) {
    const item = itens.find((i) => i.chave === chave);
    if (!item) return;
    item.quantidade = Math.min(MAX_POR_ITEM, item.quantidade + delta);
    if (item.quantidade <= 0) itens = itens.filter((i) => i.chave !== chave);
    salvar();
  },
  remover(chave) {
    itens = itens.filter((i) => i.chave !== chave);
    salvar();
  },
  limpar() {
    itens = [];
    salvar();
  },
  ouvir(fn) {
    ouvintes.add(fn);
    return () => ouvintes.delete(fn);
  },
};
