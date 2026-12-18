// Sacola: painel lateral fixo em telas largas; folha de baixo (celular) ou painel (tablet) nas demais.
import { achar, TONS } from "../dados/cardapio-dados.js";
import { esquecerPendente, enviarPedido, pedidoPendente } from "../servicos/pedido-envio.js";
import { MAX_POR_ITEM, sacola } from "../sacola.js";
import { h } from "../util/dom.js";
import { dinheiro } from "../util/formato.js";
import { vazio } from "./estados.js";
import { icone } from "./icones.js";
import { imagem } from "./imagem.js";
import { botaoFechar, criarJanela, preencher } from "./janela.js";
import { controleQuantidade } from "./quantidade.js";

export function criarPainelSacola({ aoEnviar = () => {}, lateral = null } = {}) {
  const largo = window.matchMedia("(min-width: 1100px)");
  const usaLateral = () => Boolean(lateral) && largo.matches;

  // fase: "itens" (revisando) | "enviando" (falando com a API) | "sucesso"
  const fluxo = { fase: "itens", passo: "", erro: "", resultado: null };
  const janela = criarJanela("painel", () => fluxo.fase !== "enviando");
  janela.setAttribute("aria-label", "Sua sacola");
  const fechar = () => janela.close();

  janela.addEventListener("close", () => {
    if (fluxo.fase === "sucesso") fluxo.fase = "itens";
  });
  window.addEventListener("beforeunload", (e) => {
    if (fluxo.fase === "enviando") e.preventDefault();
  });

  const cabeca = (contexto) => h("div", { class: "janela-cabeca" },
    h("h2", { class: "janela-titulo" }, "Sua sacola"),
    contexto === "janela" ? botaoFechar(fechar) : null);

  function linha(item) {
    const origem = achar(item.itemId);
    return h("li", { class: "linha-sacola" },
      h("span", { class: "miniatura", style: `--tom:${TONS[origem?.categoria] ?? "#eee"}` },
        origem ? imagem(origem.id, origem.arte) : null),
      h("div", { class: "linha-info" },
        h("strong", {}, item.sabor),
        h("span", { class: "miudo" }, `${item.rotulo}, ${dinheiro(item.preco)} cada`),
        h("div", { class: "linha-acoes" },
          controleQuantidade({
            valor: item.quantidade, maximo: MAX_POR_ITEM, nome: item.sabor, id: item.chave, lixoNoUm: true,
            aoMudar: (delta) => sacola.alterar(item.chave, delta),
          }),
          h("button", {
            class: "btn-texto", type: "button", "data-foco": `remover-${item.chave}`,
            "aria-label": `Remover ${item.sabor} da sacola`, onClick: () => sacola.remover(item.chave),
          }, "Remover"))),
      h("strong", { class: "preco" }, dinheiro(item.preco * item.quantidade)));
  }

  function avisoPendente(id) {
    return h("div", { class: "msg msg-atencao" },
      h("span", {}, `O pedido #${id} ficou em aberto. Os itens da sacola entram nele.`),
      h("span", { class: "msg-acoes" },
        h("a", { class: "btn-texto", href: "pedidos.html" }, "Ver em Meus pedidos"),
        h("button", {
          class: "btn-texto", type: "button",
          onClick: () => { esquecerPendente(); fluxo.erro = ""; desenhar(); },
        }, "Começar um pedido novo")));
  }

  // Devolve os elementos da sacola para o contexto: "janela" (dialog) ou "lateral" (coluna fixa).
  function conteudo(contexto) {
    if (fluxo.fase === "enviando") {
      return [h("div", { class: "estado" },
        h("span", { class: "girando", "aria-hidden": "true" }),
        h("h2", { class: "janela-titulo" }, "Enviando seu pedido"),
        h("p", { role: "status" }, fluxo.passo),
        h("p", { class: "miudo" }, "Não feche esta página."))];
    }

    if (fluxo.fase === "sucesso") {
      const r = fluxo.resultado;
      return [
        h("div", { class: "estado" },
          h("span", { class: "selo-ok" }, icone("ok", 32)),
          h("h2", { class: "janela-titulo" }, `Pedido #${r.id} confirmado`),
          h("p", {}, `Total de ${dinheiro(r.total)}. Você acompanha em Meus pedidos.`)),
        h("div", { class: "janela-rodape" },
          h("a", { class: "btn btn-primario", href: "pedidos.html" }, "Ver meus pedidos"),
          contexto === "janela"
            ? h("button", { class: "btn btn-sec", type: "button", onClick: fechar }, "Continuar no app")
            : h("button", { class: "btn btn-sec", type: "button", onClick: () => { fluxo.fase = "itens"; desenhar(); } }, "Fazer novo pedido")),
      ];
    }

    const itens = sacola.itens();
    const pendente = pedidoPendente();
    const erro = fluxo.erro ? h("div", { class: "msg msg-erro", role: "alert" }, fluxo.erro) : null;

    if (!itens.length) {
      return [
        cabeca(contexto),
        h("div", { class: "janela-corpo" },
          vazio({
            titulo: "Sua sacola está vazia",
            texto: pendente ? "Os itens já foram enviados, falta confirmar o pedido." : "Escolha um sabor no cardápio para começar.",
            acao: pendente || contexto === "lateral" ? null : h("a", {
              class: "btn btn-sec", href: "cardapio.html#menu",
              onClick: (e) => {
                if (!document.getElementById("menu")) return;
                e.preventDefault();
                fechar();
                document.getElementById("menu").scrollIntoView();
              },
            }, "Ver cardápio"),
          })),
        pendente
          ? h("div", { class: "janela-rodape" },
            erro,
            avisoPendente(pendente),
            h("button", { class: "btn btn-primario", type: "button", onClick: confirmar }, `Confirmar pedido #${pendente}`))
          : erro && h("div", { class: "janela-rodape" }, erro),
      ];
    }

    return [
      cabeca(contexto),
      h("ul", { class: "janela-corpo lista" }, itens.map(linha)),
      h("div", { class: "janela-rodape" },
        erro,
        pendente ? avisoPendente(pendente) : null,
        h("div", { class: "total" }, h("span", {}, "Total"), h("strong", {}, dinheiro(sacola.total()))),
        h("button", { class: "btn btn-primario", type: "button", "data-foco": "confirmar", onClick: confirmar }, "Confirmar pedido")),
    ];
  }

  // Na coluna fixa não há foco inicial, só se preserva o foco de quem já estava nela.
  function atualizarLateral(nos) {
    const foco = lateral.contains(document.activeElement) ? document.activeElement.dataset.foco : null;
    lateral.replaceChildren(...nos.filter(Boolean));
    if (foco) lateral.querySelector(`[data-foco="${CSS.escape(foco)}"]:not(:disabled)`)?.focus();
  }

  function desenhar() {
    if (janela.open) preencher(janela, ...conteudo("janela"));
    if (usaLateral()) atualizarLateral(conteudo("lateral"));
  }

  async function confirmar() {
    if (fluxo.fase === "enviando") return;
    fluxo.fase = "enviando";
    fluxo.erro = "";
    fluxo.passo = "Preparando…";
    desenhar();
    try {
      fluxo.resultado = await enviarPedido((passo) => { fluxo.passo = passo; desenhar(); });
      fluxo.fase = "sucesso";
    } catch (erro) {
      fluxo.fase = "itens";
      fluxo.erro = erro.message || "Não foi possível enviar o pedido.";
    }
    desenhar();
    aoEnviar();
  }

  sacola.ouvir(() => {
    // Quem adiciona algo depois de um pedido confirmado volta para a sacola.
    if (fluxo.fase === "sucesso" && usaLateral()) fluxo.fase = "itens";
    desenhar();
  });
  largo.addEventListener("change", () => {
    if (largo.matches && janela.open && fluxo.fase !== "enviando") janela.close();
    desenhar();
  });
  desenhar();

  return {
    abrir() {
      if (usaLateral()) {
        lateral.scrollIntoView({ block: "nearest" });
        lateral.querySelector("button, a[href]")?.focus();
        return;
      }
      fluxo.erro = "";
      preencher(janela, ...conteudo("janela"));
      if (!janela.open) janela.showModal();
    },
  };
}
