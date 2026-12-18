import { h } from "../util/dom.js";
import { arte } from "./arte.js";

export function vazio({ titulo, texto, acao, comArte = true }) {
  return h("div", { class: "vazio" },
    comArte ? h("div", { class: "vazio-arte", "aria-hidden": "true", html: arte({ tipo: "pizza" }) }) : null,
    h("h2", {}, titulo),
    texto ? h("p", {}, texto) : null,
    acao ?? null);
}

export const esqueletos = (quantos) =>
  Array.from({ length: quantos }, () => h("div", { class: "esqueleto", "aria-hidden": "true" }));
