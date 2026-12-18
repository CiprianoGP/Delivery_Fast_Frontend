import { sessao } from "../api.js";
import { sacola } from "../sacola.js";
import { esquecerPendente } from "../servicos/pedido-envio.js";

export function primeiroNome() {
  const u = sessao.usuario();
  const base = u.nome.trim().split(/\s+/)[0] || u.email.split("@")[0] || "visitante";
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export function exigirLogin() {
  if (sessao.logado()) return true;
  location.replace("index.html");
  return false;
}

export function sair() {
  esquecerPendente();
  sacola.limpar();
  sessao.limpar();
  location.href = "index.html";
}
