import { CARDAPIO, CATEGORIAS, TONS, achar, precoMinimo } from "../dados/cardapio-dados.js";
import { adicionarNaSacola, criarDetalheProduto } from "../componentes/detalhe-produto.js";
import { vazio } from "../componentes/estados.js";
import { icone } from "../componentes/icones.js";
import { imagem } from "../componentes/imagem.js";
import { criarPainelSacola } from "../componentes/painel-sacola.js";
import { exigirLogin, primeiroNome } from "../componentes/sessao-ui.js";
import { montarTopo } from "../componentes/topo.js";
import { sacola } from "../sacola.js";
import { $, h } from "../util/dom.js";
import { dinheiro, normalizar, plural } from "../util/formato.js";

const filtro = { categoria: "Tudo", termo: "" };
const DESTAQUES = ["mussarela", "quatro-queijos", "banana-canela"];
let abrirDetalhe;

function desenharChips() {
  const chip = (nome) =>
    h("button", {
      class: "chip", type: "button", "aria-pressed": String(filtro.categoria === nome),
      onClick: (e) => {
        filtro.categoria = nome;
        for (const b of $("chips").children) b.setAttribute("aria-pressed", String(b === e.currentTarget));
        desenharLista();
      },
    }, nome);
  $("chips").replaceChildren(chip("Tudo"), ...CATEGORIAS.map(chip));
}

function produto(item) {
  const personaliza = item.tamanhos.length > 1;
  return h("article", { class: "produto" },
    h("div", { class: "produto-foto", style: `--tom:${TONS[item.categoria]}` },
      imagem(item.id, item.arte),
      h("span", { class: "produto-selo", "data-selo": item.id, hidden: true }),
      h("button", {
        class: "btn-add", type: "button",
        "aria-label": personaliza ? `Escolher tamanho de ${item.nome}` : `Adicionar ${item.nome}`,
        onClick: () => (personaliza ? abrirDetalhe(item) : adicionarNaSacola(item, item.tamanhos[0])),
      }, icone("mais", 22))),
    h("div", { class: "produto-texto" },
      h("h3", {}, h("button", { class: "produto-nome", type: "button", onClick: () => abrirDetalhe(item) }, item.nome)),
      h("p", {}, item.descricao)),
    h("div", { class: "produto-base" },
      h("span", { class: "produto-preco" },
        h("span", { class: "miudo" }, personaliza ? "A partir de" : item.tamanhos[0].nome),
        h("strong", {}, dinheiro(precoMinimo(item))))));
}

function destaque(item) {
  return h("button", { class: "destaque", type: "button", "aria-label": `Ver ${item.nome}`, onClick: () => abrirDetalhe(item) },
    h("span", { class: "destaque-texto" },
      h("strong", {}, item.nome),
      h("span", { class: "miudo" }, item.categoria),
      h("span", { class: "destaque-preco" }, h("span", { class: "miudo" }, "A partir de"), h("strong", {}, dinheiro(precoMinimo(item))))),
    h("span", { class: "destaque-foto", style: `--tom:${TONS[item.categoria]}` }, imagem(item.id, item.arte)));
}

// Atualiza só os contadores dos cards, sem redesenhar a lista (o foco do teclado fica no lugar).
function marcarSelos() {
  for (const selo of document.querySelectorAll("[data-selo]")) {
    const n = sacola.quantidadeDoPrato(selo.dataset.selo);
    selo.hidden = n === 0;
    selo.textContent = `${n} na sacola`;
  }
}

function limparFiltros() {
  filtro.termo = "";
  filtro.categoria = "Tudo";
  $("busca").value = "";
  desenharChips();
  desenharLista();
  $("busca").focus();
}

function desenharLista() {
  const termo = normalizar(filtro.termo);
  const grupos = CATEGORIAS
    .filter((c) => filtro.categoria === "Tudo" || filtro.categoria === c)
    .map((categoria) => ({
      categoria,
      itens: CARDAPIO.filter((i) =>
        i.categoria === categoria && (!termo || normalizar(`${i.nome} ${i.descricao}`).includes(termo))),
    }))
    .filter((g) => g.itens.length);

  const total = grupos.reduce((s, g) => s + g.itens.length, 0);
  $("resultado").textContent = plural(total, "produto encontrado", "produtos encontrados");

  if (!grupos.length) {
    const onde = filtro.categoria === "Tudo" ? "no cardápio" : `em ${filtro.categoria}`;
    $("lista").replaceChildren(vazio({
      titulo: "Nenhum item encontrado",
      texto: `Não há “${filtro.termo.trim()}” ${onde}. Tente outro nome ou limpe os filtros.`,
      acao: h("button", { class: "btn btn-sec", type: "button", onClick: limparFiltros }, "Limpar filtros"),
    }));
    return;
  }
  $("lista").replaceChildren(...grupos.map((g) =>
    h("section", { class: "grupo", "aria-labelledby": `g-${g.categoria}` },
      h("h2", { id: `g-${g.categoria}` }, g.categoria),
      h("div", { class: "grade" }, g.itens.map(produto)))));
  marcarSelos();
}

function desenharBarra() {
  const barra = $("barra-sacola");
  const qtd = sacola.quantidade();
  barra.hidden = qtd === 0;
  document.body.classList.toggle("com-barra", qtd > 0);
  barra.replaceChildren(
    h("span", {}, `Ver sacola (${plural(qtd, "item", "itens")})`),
    h("strong", {}, dinheiro(sacola.total())));
}

function iniciar() {
  document.body.classList.add("com-sacola-fixa");
  const painel = criarPainelSacola({ lateral: $("sacola-fixa") });
  abrirDetalhe = criarDetalheProduto();
  montarTopo("cardapio", { aoAbrirSacola: painel.abrir });

  $("saudacao").replaceChildren("Qual ", h("span", { class: "sublinhado" }, "pizza"), ` hoje, ${primeiroNome()}?`);
  $("hero-arte").append(imagem("destaque",
    { tipo: "pizza", coberturas: ["pepperoni", "tomate", "azeitona", "manjericao"] }, { prioridade: true }));
  $("destaques").replaceChildren(...DESTAQUES.map(achar).filter(Boolean).map(destaque));

  desenharChips();
  desenharLista();
  desenharBarra();
  $("busca").addEventListener("input", (e) => {
    filtro.termo = e.target.value;
    desenharLista();
  });
  $("barra-sacola").addEventListener("click", painel.abrir);
  sacola.ouvir(() => { marcarSelos(); desenharBarra(); });
}

if (exigirLogin()) iniciar();
