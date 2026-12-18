import { h } from "../util/dom.js";

// Os avisos usam popover para aparecer por cima das janelas abertas.
export function aviso(texto, tipo = "sucesso") {
  let area = document.getElementById("avisos");
  if (!area) {
    area = h("div", { id: "avisos", class: "avisos", popover: "manual", "aria-live": "polite" });
    document.body.append(area);
  }
  const el = h("div", { class: `aviso aviso-${tipo}`, role: tipo === "erro" ? "alert" : "status" }, texto);
  while (area.children.length >= 2) area.firstElementChild.remove();
  area.append(el);
  if (area.showPopover) {
    if (area.matches(":popover-open")) area.hidePopover();
    area.showPopover();
  }
  setTimeout(() => el.classList.add("saindo"), 3600);
  setTimeout(() => el.remove(), 4000);
}
