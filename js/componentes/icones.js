import { h } from "../util/dom.js";

const ICONES = {
  cardapio: `<path d="M3.5 8C8 4.2 16 4.2 20.5 8L12 21z"/><circle cx="10.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="14" cy="12" r=".8" fill="currentColor"/>`,
  pedidos: `<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>`,
  sacola: `<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>`,
  mais: `<path d="M12 5v14M5 12h14"/>`,
  menos: `<path d="M5 12h14"/>`,
  fechar: `<path d="M6 6l12 12M18 6L6 18"/>`,
  lixo: `<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>`,
  ok: `<path d="M5 12.5l4.5 4.5L19 7.5"/>`,
  atualizar: `<path d="M20 11a8 8 0 1 0-2.3 6.2"/><path d="M20 5v6h-6"/>`,
  sair: `<path d="M14 4H5v16h9"/><path d="M10 12h10M17 8.5l3.5 3.5-3.5 3.5"/>`,
};

export function icone(nome, tamanho = 22) {
  return h("span", {
    class: "icone",
    "aria-hidden": "true",
    html: `<svg viewBox="0 0 24 24" width="${tamanho}" height="${tamanho}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</svg>`,
  });
}
