import { h } from "../util/dom.js";
import { icone } from "./icones.js";

// <dialog> que fecha ao clicar fora ou com Esc, a menos que podeFechar() diga que não.
export function criarJanela(classe, podeFechar = () => true) {
  const janela = h("dialog", { class: `janela ${classe}` });
  janela.addEventListener("click", (e) => {
    if (e.target === janela && podeFechar()) janela.close();
  });
  janela.addEventListener("cancel", (e) => {
    if (!podeFechar()) e.preventDefault();
  });
  document.body.append(janela);
  return janela;
}

// Troca o conteúdo sem perder o foco do teclado.
export function preencher(janela, ...conteudo) {
  const foco = janela.contains(document.activeElement) ? document.activeElement.dataset.foco : null;
  janela.replaceChildren(...conteudo.filter(Boolean));
  if (!janela.open) return;
  const alvo = foco ? janela.querySelector(`[data-foco="${CSS.escape(foco)}"]:not(:disabled)`) : null;
  if (alvo) alvo.focus();
  else if (!janela.contains(document.activeElement)) janela.querySelector("button:not(:disabled), a[href]")?.focus();
}

export const botaoFechar = (aoFechar) =>
  h("button", { class: "btn-icone", type: "button", "aria-label": "Fechar", "data-foco": "fechar", onClick: aoFechar }, icone("fechar", 20));
