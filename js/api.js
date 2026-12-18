// Tudo que fala com a API fica aqui: sessão, token, renovação do token e rotas.
import { API_URL } from "./config.js";

const CHAVES = { acesso: "df_acesso", refresh: "df_refresh", usuario: "df_usuario" };
const TEMPO_LIMITE_LEITURA = 15000;

function ler(chave) {
  try { return localStorage.getItem(chave); } catch { return null; }
}
function gravar(chave, valor) {
  try {
    if (valor == null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch { /* navegador sem armazenamento: o app segue sem lembrar o login */ }
}

// O JWT que a API gera tem o id do usuário no campo "sub".
function idDoToken(jwt) {
  try {
    const corpo = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const id = Number(JSON.parse(atob(corpo)).sub);
    return Number.isFinite(id) ? id : null;
  } catch {
    return null;
  }
}

export const sessao = {
  token: () => ler(CHAVES.acesso),
  refresh: () => ler(CHAVES.refresh),
  logado: () => Boolean(ler(CHAVES.acesso)),
  usuario() {
    let guardado = {};
    try { guardado = JSON.parse(ler(CHAVES.usuario) || "{}"); } catch { /* usa vazio */ }
    return { id: idDoToken(ler(CHAVES.acesso) || ""), nome: guardado.nome || "", email: guardado.email || "" };
  },
  salvarTokens({ access_token, refresh_token }) {
    gravar(CHAVES.acesso, access_token);
    if (refresh_token) gravar(CHAVES.refresh, refresh_token);
  },
  salvarUsuario({ nome, email }) {
    gravar(CHAVES.usuario, JSON.stringify({ nome: nome || "", email: email || "" }));
  },
  limpar() {
    Object.values(CHAVES).forEach((c) => gravar(c, null));
  },
};

export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

const semConexao = () =>
  new ApiError(`Sem conexão com a API (${API_URL}). Confira se o servidor está rodando e tente de novo.`, 0);

function textoDoErro(dados, status) {
  const detalhe = dados?.detail;
  if (typeof detalhe === "string") return detalhe;
  if (status === 422) return "Confira os campos preenchidos.";
  if (status >= 500) return "A API deu erro interno. O terminal do uvicorn mostra o motivo.";
  return `A API respondeu com erro ${status}.`;
}

// Quando o access token vence (401), pede um novo com o refresh token e repete a requisição.
// Devolve false só quando o refresh token é recusado. Falha de rede não derruba a sessão.
let renovando = null;
function renovar() {
  const refresh = sessao.refresh();
  if (!refresh) return Promise.resolve(false);
  renovando ??= (async () => {
    let resp;
    try {
      resp = await fetch(`${API_URL}/auth/refresh`, { headers: { Authorization: `Bearer ${refresh}` } });
    } catch {
      throw semConexao();
    }
    if (resp.status === 401 || resp.status === 403) return false;
    if (!resp.ok) throw new ApiError(textoDoErro(null, resp.status), resp.status);
    const dados = await resp.json();
    sessao.salvarTokens({ access_token: dados.access_token });
    return true;
  })().finally(() => { renovando = null; });
  return renovando;
}

async function enviar(caminho, { metodo = "GET", corpo, auth = true, repetir = true } = {}) {
  const headers = { Accept: "application/json" };
  if (corpo !== undefined) headers["Content-Type"] = "application/json";
  const token = sessao.token();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let resp;
  try {
    resp = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      // Tempo limite só em leituras: cortar um POST no meio poderia duplicar dados.
      signal: metodo === "GET" ? AbortSignal.timeout(TEMPO_LIMITE_LEITURA) : undefined,
    });
  } catch {
    throw semConexao();
  }

  if (resp.status === 401 && auth) {
    if (repetir && (await renovar())) return enviar(caminho, { metodo, corpo, auth, repetir: false });
    sessao.limpar();
    location.href = "index.html?expirou=1";
    throw new ApiError("Sua sessão expirou. Entre de novo.", 401);
  }

  const dados = await resp.json().catch(() => null);
  if (!resp.ok) throw new ApiError(textoDoErro(dados, resp.status), resp.status);
  return dados;
}

export const api = {
  login: (email, senha) => enviar("/auth/login", { metodo: "POST", corpo: { email, senha }, auth: false }),
  criarConta: (nome, email, senha) =>
    enviar("/auth/criar_conta", { metodo: "POST", corpo: { nome, email, senha }, auth: false }),

  // Rota opcional. Sem ela o app mostra o começo do e-mail como nome.
  eu: () => enviar("/auth/me"),

  // POST /pedidos/ devolve hoje só uma mensagem com "ID do pedido: N".
  // Se a API passar a devolver "pedido_id", ele tem prioridade.
  async criarPedido(idUsuario) {
    const r = await enviar("/pedidos/", { metodo: "POST", corpo: { id_usuario: idUsuario } });
    const doTexto = /ID do pedido:\s*(\d+)/i.exec(r?.mensagem ?? "")?.[1];
    const id = Number(r?.pedido_id ?? doTexto);
    if (!id) throw new ApiError("A API criou o pedido mas não informou o número dele.", 0);
    return { ...r, pedido_id: id };
  },
  adicionarItem: (idPedido, item) =>
    enviar(`/pedidos/pedido/adicionar_item/${idPedido}`, { metodo: "POST", corpo: item }),

  // Tenta DELETE e, se a API responder "método não permitido", repete com POST.
  async removerItem(idItem) {
    const caminho = `/pedidos/pedido/remover-item/${idItem}`;
    try {
      return await enviar(caminho, { metodo: "DELETE" });
    } catch (erro) {
      if (erro.status === 405) return enviar(caminho, { metodo: "POST" });
      throw erro;
    }
  },
  verPedido: (id) => enviar(`/pedidos/pedido/${id}`),
  meusPedidos: () => enviar("/pedidos/listar/pedidos-usuario"),
  finalizar: (id) => enviar(`/pedidos/pedido/finalizar/${id}`, { metodo: "POST" }),
  cancelar: (id) => enviar(`/pedidos/pedido/cancelar/${id}`, { metodo: "POST" }),
};
