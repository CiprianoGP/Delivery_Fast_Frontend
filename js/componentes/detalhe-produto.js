// Janela do produto: tamanho, quantidade e total.
import { TONS } from "../dados/cardapio-dados.js";
import { MAX_POR_ITEM, sacola } from "../sacola.js";
import { h } from "../util/dom.js";
import { dinheiro } from "../util/formato.js";
import { aviso } from "./avisos.js";
import { imagem } from "./imagem.js";
import { botaoFechar, criarJanela, preencher } from "./janela.js";
import { controleQuantidade } from "./quantidade.js";

export function adicionarNaSacola(item, tamanho, quantidade = 1) {
  sacola.adicionar({
    chave: `${item.id}|${tamanho.id}`,
    itemId: item.id,
    sabor: item.nome,
    tamanho: tamanho.id,
    rotulo: tamanho.nome,
    preco: tamanho.preco,
  }, quantidade);
  aviso(`${quantidade}× ${item.nome} na sacola`);
}

export function criarDetalheProduto() {
  const janela = criarJanela("modal");

  return function abrir(item) {
    let escolhido = item.tamanhos.find((t) => t.id === "GRANDE") ?? item.tamanhos[0];
    let qtd = 1;
    const rodape = h("div", { class: "janela-rodape janela-rodape-linha" });
    const unitario = h("p", { class: "miudo", "aria-live": "polite" });

    function atualizar() {
      unitario.textContent = `${dinheiro(escolhido.preco)} cada (${escolhido.nome})`;
      preencher(rodape,
        controleQuantidade({
          valor: qtd, maximo: MAX_POR_ITEM, nome: item.nome, id: "detalhe",
          aoMudar: (delta) => {
            qtd += delta;
            atualizar();
            const alvo = rodape.querySelector(`[data-foco="${delta > 0 ? "mais" : "menos"}-detalhe"]:not(:disabled)`)
              ?? rodape.querySelector(".qtd-btn:not(:disabled)");
            alvo?.focus();
          },
        }),
        h("button", {
          class: "btn btn-primario", type: "button",
          onClick: () => { janela.close(); adicionarNaSacola(item, escolhido, qtd); },
        }, "Adicionar à sacola", h("span", { class: "btn-preco" }, dinheiro(escolhido.preco * qtd))));
    }

    const opcoes = item.tamanhos.length > 1
      ? h("fieldset", { class: "opcoes" },
        h("legend", {}, "Tamanho"),
        item.tamanhos.map((t) =>
          h("label", { class: "opcao" },
            h("input", {
              type: "radio", name: "tamanho", value: t.id, checked: t === escolhido,
              onChange: () => { escolhido = t; atualizar(); },
            }),
            h("span", { class: "opcao-nome" }, t.nome),
            h("span", { class: "miudo" }, t.detalhe),
            h("span", { class: "preco" }, dinheiro(t.preco)))))
      : null;

    janela.setAttribute("aria-label", item.nome);
    janela.replaceChildren(
      h("div", { class: "modal-capa", style: `--tom:${TONS[item.categoria]}` },
        botaoFechar(() => janela.close()),
        imagem(item.id, item.arte, { classe: "modal-imagem", prioridade: true })),
      h("div", { class: "janela-corpo" },
        h("h2", { class: "janela-titulo" }, item.nome),
        h("p", { class: "descricao" }, item.descricao),
        opcoes,
        unitario),
      rodape);
    atualizar();
    janela.showModal();
  };
}
