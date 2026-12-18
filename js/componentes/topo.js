// Cabeçalho das telas logadas: marca, navegação, sacola e conta.
import { sessao } from "../api.js";
import { sacola } from "../sacola.js";
import { $, h } from "../util/dom.js";
import { plural } from "../util/formato.js";
import { icone } from "./icones.js";
import { primeiroNome, sair } from "./sessao-ui.js";

export function montarTopo(ativo, { aoAbrirSacola }) {
  const link = (href, rotulo, id) =>
    h("a", { class: "nav-link", href, "aria-current": ativo === id ? "page" : null }, icone(id), h("span", {}, rotulo));
  const nome = primeiroNome();
  const { email } = sessao.usuario();

  const contador = h("span", { class: "contador" });
  const botaoSacola = h("button", { class: "btn-icone topo-sacola", type: "button", onClick: aoAbrirSacola },
    icone("sacola"), contador);
  const atualizar = () => {
    const n = sacola.quantidade();
    contador.textContent = n;
    contador.hidden = n === 0;
    botaoSacola.setAttribute("aria-label", `Abrir sacola, ${plural(n, "item", "itens")}`);
  };
  sacola.ouvir(atualizar);
  atualizar();

  const menu = h("div", { class: "conta-menu", id: "conta-menu", popover: "auto" },
    h("strong", {}, nome),
    email ? h("span", { class: "miudo" }, email) : null,
    h("button", { class: "btn btn-sec", type: "button", onClick: sair }, icone("sair", 18), "Sair"));

  document.body.classList.add("com-nav");
  $("topo").replaceChildren(
    h("div", { class: "topo-in" },
      h("a", { class: "marca", href: "cardapio.html", "aria-label": "Delivery Fast, ir para o cardápio" },
        h("img", { src: "img/icone.svg", alt: "", width: "38", height: "38" }), h("span", {}, "Delivery Fast")),
      h("nav", { class: "nav", "aria-label": "Principal" },
        link("cardapio.html", "Cardápio", "cardapio"),
        link("pedidos.html", "Meus pedidos", "pedidos")),
      h("div", { class: "topo-acoes" },
        botaoSacola,
        h("button", { class: "conta", type: "button", popovertarget: "conta-menu", "aria-label": `Conta de ${nome}` },
          h("span", { class: "avatar", "aria-hidden": "true" }, nome.charAt(0)),
          h("span", { class: "conta-nome" }, nome)))),
    menu);
}
