import { h } from "../util/dom.js";
import { icone } from "./icones.js";

export function controleQuantidade({ valor, minimo = 1, maximo, nome, id, aoMudar, lixoNoUm = false }) {
  const remove = lixoNoUm && valor === 1;
  return h("span", { class: "qtd" },
    h("button", {
      class: "qtd-btn", type: "button", "data-foco": `menos-${id}`,
      "aria-label": remove ? `Remover ${nome}` : `Diminuir quantidade de ${nome}`,
      disabled: !lixoNoUm && valor <= minimo,
      onClick: () => aoMudar(-1),
    }, icone(remove ? "lixo" : "menos", 18)),
    h("output", { class: "qtd-num" }, valor),
    h("button", {
      class: "qtd-btn", type: "button", "data-foco": `mais-${id}`,
      "aria-label": `Aumentar quantidade de ${nome}`, disabled: valor >= maximo,
      onClick: () => aoMudar(1),
    }, icone("mais", 18)));
}
