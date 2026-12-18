import { api, sessao } from "../api.js";
import { imagem } from "../componentes/imagem.js";
import { $ } from "../util/dom.js";

if (sessao.logado()) location.replace("cardapio.html");

$("arte").append(imagem("entrada",
  { tipo: "pizza", coberturas: ["pepperoni", "manjericao"] }, { prioridade: true }));

const abas = { entrar: $("aba-entrar"), criar: $("aba-criar") };
const forms = { entrar: $("form-entrar"), criar: $("form-criar") };
const msg = $("msg");

function mostrarMensagem(texto, tipo = "erro") {
  msg.textContent = texto;
  msg.className = `msg msg-${tipo}`;
  msg.hidden = !texto;
}

function mostrar(qual) {
  for (const k of Object.keys(forms)) {
    forms[k].hidden = k !== qual;
    abas[k].setAttribute("aria-pressed", String(k === qual));
  }
  $("titulo-form").textContent = qual === "entrar" ? "Entre para pedir" : "Crie sua conta";
  mostrarMensagem("");
  forms[qual].querySelector("input").focus();
}

abas.entrar.addEventListener("click", () => mostrar("entrar"));
abas.criar.addEventListener("click", () => mostrar("criar"));

for (const botao of document.querySelectorAll("[data-mostrar-senha]")) {
  botao.addEventListener("click", () => {
    const campo = botao.parentElement.querySelector("input");
    const visivel = campo.type === "text";
    campo.type = visivel ? "password" : "text";
    botao.textContent = visivel ? "Mostrar" : "Ocultar";
    botao.setAttribute("aria-pressed", String(!visivel));
  });
}

/* ---------- validação ---------- */

function erroDoCampo(campo) {
  const valor = campo.value.trim();
  if (campo.name === "nome" && !valor) return "Digite seu nome.";
  if (campo.name === "email") {
    if (!valor) return "Digite seu e-mail.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return "Use um e-mail como nome@exemplo.com.";
  }
  if (campo.name === "senha" && !campo.value) return "Digite sua senha.";
  return "";
}

function validar(campo) {
  const texto = erroDoCampo(campo);
  const aviso = $(`${campo.id}-erro`);
  aviso.textContent = texto;
  aviso.hidden = !texto;
  campo.setAttribute("aria-invalid", String(Boolean(texto)));
  return !texto;
}

for (const campo of document.querySelectorAll("form input")) {
  campo.addEventListener("input", () => {
    if (campo.getAttribute("aria-invalid") === "true") validar(campo);
  });
}

function formularioValido(form) {
  const invalidos = [...form.querySelectorAll("input")].filter((campo) => !validar(campo));
  invalidos[0]?.focus();
  return !invalidos.length;
}

/* ---------- autenticação ---------- */

async function entrar(email, senha, nome) {
  const tokens = await api.login(email, senha);
  sessao.salvarTokens(tokens);
  sessao.salvarUsuario({ nome, email });
  if (!nome) {
    try {
      const eu = await api.eu();
      sessao.salvarUsuario({ nome: eu.nome, email: eu.email ?? email });
    } catch { /* rota opcional: segue sem o nome */ }
  }
  location.href = "cardapio.html";
}

async function enviar(form, rotulo, acao) {
  const botao = form.querySelector("button[type=submit]");
  if (botao.disabled) return;
  const original = botao.textContent;
  botao.disabled = true;
  botao.classList.add("carregando");
  botao.textContent = rotulo;
  mostrarMensagem("");
  try {
    await acao();
  } catch (erro) {
    mostrarMensagem(erro.message || "Algo deu errado. Tente de novo.");
    botao.disabled = false;
    botao.classList.remove("carregando");
    botao.textContent = original;
  }
}

forms.entrar.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!formularioValido(forms.entrar)) return;
  const email = $("entrar-email").value.trim();
  const senha = $("entrar-senha").value;
  enviar(forms.entrar, "Entrando…", () => entrar(email, senha));
});

forms.criar.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!formularioValido(forms.criar)) return;
  const nome = $("criar-nome").value.trim();
  const email = $("criar-email").value.trim();
  const senha = $("criar-senha").value;
  enviar(forms.criar, "Criando conta…", async () => {
    await api.criarConta(nome, email, senha);
    await entrar(email, senha, nome);
  });
});

if (new URLSearchParams(location.search).get("expirou")) {
  mostrarMensagem("Sua sessão expirou. Entre de novo para continuar.", "info");
}
