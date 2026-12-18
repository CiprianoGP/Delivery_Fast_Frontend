import { api, sessao } from "../api.js";
import { rotuloDoTamanho } from "../dados/cardapio-dados.js";
import { aviso } from "../componentes/avisos.js";
import { esqueletos, vazio } from "../componentes/estados.js";
import { icone } from "../componentes/icones.js";
import { botaoFechar, criarJanela, preencher } from "../componentes/janela.js";
import { criarPainelSacola } from "../componentes/painel-sacola.js";
import { exigirLogin, primeiroNome } from "../componentes/sessao-ui.js";
import { montarTopo } from "../componentes/topo.js";
import { $, h } from "../util/dom.js";
import { dinheiro, plural } from "../util/formato.js";
import { esquecerPendente, pedidoPendente } from "../servicos/pedido-envio.js";
import { itensDe, pedidoDe, statusDe, unidadesDe } from "../util/pedido.js";

const STATUS = {
  PENDENTE: { texto: "Em aberto", classe: "aberto" },
  FINALIZADO: { texto: "Finalizado", classe: "finalizado" },
  CANCELADO: { texto: "Cancelado", classe: "cancelado" },
};
const infoStatus = (p) => STATUS[statusDe(p)] ?? { texto: p.status ?? "Sem status", classe: "aberto" };
const selo = (p) => h("span", { class: `selo selo-${infoStatus(p).classe}` }, infoStatus(p).texto);

const FILTROS = [
  { id: "todos", rotulo: "Todos", vale: () => true },
  { id: "aberto", rotulo: "Em aberto", vale: (p) => statusDe(p) === "PENDENTE" },
  { id: "finalizado", rotulo: "Finalizados", vale: (p) => statusDe(p) === "FINALIZADO" },
  { id: "cancelado", rotulo: "Cancelados", vale: (p) => statusDe(p) === "CANCELADO" },
];

let pedidos = [];
let filtroAtual = "todos";
let janela;
// confirmacao: null | { tipo: "cancelar" } | { tipo: "remover", item }
const estado = { atual: null, ocupado: false, confirmacao: null, erro: "" };

/* ---------- lista ---------- */

async function carregar(comEsqueleto = true) {
  const botao = $("atualizar");
  botao.disabled = true;
  if (comEsqueleto) {
    $("lista").setAttribute("aria-busy", "true");
    $("lista").replaceChildren(...esqueletos(3));
  }
  try {
    const dados = await api.meusPedidos();
    pedidos = [...dados].sort((a, b) => b.id - a.id);
    // Se o pedido que ficou pela metade já foi finalizado ou cancelado, a sacola não precisa mais dele.
    const pendente = pedidoPendente();
    if (pedidos.some((p) => p.id === pendente && statusDe(p) !== "PENDENTE")) esquecerPendente();
    desenharFiltros();
    desenharLista();
  } catch (erro) {
    if (comEsqueleto) {
      $("filtros").replaceChildren();
      $("lista").replaceChildren(vazio({
        comArte: false,
        titulo: "Não deu para carregar seus pedidos",
        texto: erro.message,
        acao: h("button", { class: "btn btn-sec", type: "button", onClick: () => carregar() }, "Tentar de novo"),
      }));
    } else {
      aviso(erro.message, "erro");
    }
  } finally {
    botao.disabled = false;
    $("lista").removeAttribute("aria-busy");
  }
}

function desenharFiltros() {
  $("filtros").replaceChildren(...FILTROS.map((f) =>
    h("button", {
      class: "chip", type: "button", "aria-pressed": String(filtroAtual === f.id),
      onClick: () => {
        filtroAtual = f.id;
        desenharFiltros();
        desenharLista();
        $("filtros").querySelector("[aria-pressed=true]").focus();
      },
    }, f.rotulo, h("span", { class: "chip-n" }, pedidos.filter(f.vale).length))));
}

function comanda(p) {
  const itens = itensDe(p);
  const resto = itens.length - 3;
  return h("article", { class: `comanda comanda-${infoStatus(p).classe}` },
    h("div", { class: "comanda-corpo" },
      h("div", { class: "comanda-topo" }, h("h2", {}, `Pedido #${p.id}`), selo(p)),
      h("p", { class: "miudo" }, plural(unidadesDe(p), "item", "itens")),
      h("ul", {},
        itens.slice(0, 3).map((i) =>
          h("li", {}, h("span", {}, `${i.quantidade}× ${i.sabor}`), h("span", { class: "miudo" }, rotuloDoTamanho(i.tamanho)))),
        resto > 0 ? h("li", { class: "miudo" }, `e mais ${plural(resto, "linha", "linhas")}`) : null)),
    h("div", { class: "comanda-base" },
      h("span", { class: "comanda-total" }, h("span", { class: "miudo" }, "Total"), h("strong", {}, dinheiro(p.preco))),
      h("button", {
        class: "btn btn-sec", type: "button", "aria-label": `Ver detalhes do pedido ${p.id}`,
        onClick: () => abrirPedido(p.id),
      }, "Ver detalhes")));
}

function desenharLista() {
  const filtro = FILTROS.find((f) => f.id === filtroAtual);
  const visiveis = pedidos.filter(filtro.vale);
  if (!pedidos.length) {
    $("lista").replaceChildren(vazio({
      titulo: "Você ainda não fez nenhum pedido",
      texto: "Escolha um sabor no cardápio e confirme. O pedido aparece aqui.",
      acao: h("a", { class: "btn btn-primario", href: "cardapio.html" }, "Ver cardápio"),
    }));
  } else if (!visiveis.length) {
    $("lista").replaceChildren(vazio({
      comArte: false,
      titulo: `Nenhum pedido em “${filtro.rotulo}”`,
      texto: "Troque o filtro para ver os outros pedidos.",
    }));
  } else {
    $("lista").replaceChildren(...visiveis.map(comanda));
  }
}

/* ---------- detalhe, finalizar, cancelar, remover item ---------- */

const fechar = () => { if (!estado.ocupado) janela.close(); };

async function abrirPedido(id) {
  Object.assign(estado, { atual: null, ocupado: false, confirmacao: null, erro: "" });
  const cabeca = () => h("div", { class: "janela-cabeca" },
    h("h2", { class: "janela-titulo" }, `Pedido #${id}`), botaoFechar(fechar));
  janela.setAttribute("aria-label", `Pedido ${id}`);
  janela.dataset.pedido = id;
  janela.replaceChildren(cabeca(), h("div", { class: "janela-corpo" }, ...esqueletos(1)));
  janela.showModal();
  try {
    const pedido = pedidoDe(await api.verPedido(id));
    if (!janela.open || janela.dataset.pedido !== String(id)) return;
    estado.atual = pedido;
    desenharDetalhe();
  } catch (erro) {
    if (janela.dataset.pedido !== String(id)) return;
    preencher(janela, cabeca(), h("div", { class: "janela-corpo" }, vazio({
      comArte: false, titulo: "Não deu para abrir o pedido", texto: erro.message,
      acao: h("button", { class: "btn btn-sec", type: "button", onClick: () => { janela.close(); abrirPedido(id); } }, "Tentar de novo"),
    })));
  }
}

function linhaItem(item, podeRemover) {
  return h("li", { class: "linha-item" },
    h("span", { class: "item-qtd" }, `${item.quantidade}×`),
    h("div", { class: "linha-info" },
      h("strong", {}, item.sabor),
      h("span", { class: "miudo" }, `${rotuloDoTamanho(item.tamanho)}, ${dinheiro(item.preco_unitario)} cada`)),
    h("strong", { class: "preco" }, dinheiro(item.preco_unitario * item.quantidade)),
    podeRemover && item.id != null
      ? h("button", {
        class: "btn-icone", type: "button", "aria-label": `Remover ${item.sabor} do pedido`, disabled: estado.ocupado,
        onClick: () => pedirConfirmacao({ tipo: "remover", item }),
      }, icone("lixo", 18))
      : null);
}

function pedirConfirmacao(confirmacao) {
  estado.confirmacao = confirmacao;
  estado.erro = "";
  desenharDetalhe();
  janela.querySelector('[data-foco="voltar"]')?.focus();
}

function acoesDoPedido(p) {
  const aberto = statusDe(p) === "PENDENTE";
  const c = estado.confirmacao;
  if (c) {
    const cancelar = c.tipo === "cancelar";
    return [
      h("p", { class: "msg msg-atencao" }, cancelar
        ? `Cancelar o pedido #${p.id}? Isso não pode ser desfeito.`
        : `Remover ${c.item.quantidade}× ${c.item.sabor} do pedido #${p.id}?`),
      h("button", {
        class: "btn btn-perigo", type: "button", disabled: estado.ocupado,
        onClick: () => cancelar
          ? agir(() => api.cancelar(p.id), `Pedido #${p.id} cancelado`)
          : agir(() => api.removerItem(c.item.id), "Item removido"),
      }, estado.ocupado ? "Aguarde…" : cancelar ? "Sim, cancelar pedido" : "Sim, remover item"),
      h("button", {
        class: "btn btn-sec", type: "button", "data-foco": "voltar", disabled: estado.ocupado,
        onClick: () => { estado.confirmacao = null; desenharDetalhe(); },
      }, "Voltar"),
    ];
  }
  if (!aberto && statusDe(p) !== "FINALIZADO") return [];
  const semItens = !itensDe(p).length;
  return [
    aberto && semItens ? h("p", { class: "miudo" }, "Este pedido está vazio. Cancele ou monte um novo no cardápio.") : null,
    aberto ? h("button", {
      class: "btn btn-primario", type: "button", disabled: estado.ocupado || semItens,
      onClick: () => agir(() => api.finalizar(p.id), `Pedido #${p.id} finalizado`),
    }, estado.ocupado ? "Finalizando…" : "Finalizar pedido") : null,
    h("button", {
      class: "btn btn-perigo", type: "button", disabled: estado.ocupado,
      onClick: () => pedirConfirmacao({ tipo: "cancelar" }),
    }, "Cancelar pedido"),
  ];
}

function desenharDetalhe() {
  const p = estado.atual;
  const itens = itensDe(p);
  preencher(janela,
    h("div", { class: "janela-cabeca" },
      h("div", { class: "cabeca-texto" }, h("h2", { class: "janela-titulo" }, `Pedido #${p.id}`), selo(p)),
      botaoFechar(fechar)),
    itens.length
      ? h("ul", { class: "janela-corpo lista" }, itens.map((i) => linhaItem(i, statusDe(p) === "PENDENTE")))
      : h("p", { class: "janela-corpo descricao" }, "Nenhum item neste pedido."),
    h("div", { class: "janela-rodape" },
      estado.erro ? h("div", { class: "msg msg-erro", role: "alert" }, estado.erro) : null,
      h("div", { class: "total" }, h("span", {}, "Total"), h("strong", {}, dinheiro(p.preco))),
      acoesDoPedido(p)));
}

// Executa uma ação, avisa o resultado e recarrega o pedido e a lista.
async function agir(acao, mensagemOk) {
  if (estado.ocupado) return;
  estado.ocupado = true;
  estado.erro = "";
  desenharDetalhe();
  try {
    await acao();
    estado.confirmacao = null;
    aviso(mensagemOk);
    estado.atual = pedidoDe(await api.verPedido(estado.atual.id));
    carregar(false);
  } catch (erro) {
    estado.erro = erro.message;
    aviso(erro.message, "erro");
  }
  estado.ocupado = false;
  desenharDetalhe();
}

/* ---------- início ---------- */

function iniciar() {
  const painel = criarPainelSacola({ aoEnviar: () => carregar(false) });
  montarTopo("pedidos", { aoAbrirSacola: painel.abrir });
  janela = criarJanela("modal", () => !estado.ocupado);
  const { email } = sessao.usuario();
  $("quem").textContent = email ? `${primeiroNome()}, ${email}` : primeiroNome();
  $("atualizar").prepend(icone("atualizar", 18));
  $("atualizar").addEventListener("click", () => carregar());
  carregar();
}

if (exigirLogin()) iniciar();
