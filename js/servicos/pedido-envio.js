// Fluxo de envio: cria o pedido, adiciona os itens e finaliza.
// O número do pedido em andamento fica guardado, para retomar depois de uma falha
// (mesmo que a página seja recarregada) sem criar um pedido duplicado.
import { api, sessao } from "../api.js";
import { sacola } from "../sacola.js";
import { pedidoDe, statusDe } from "../util/pedido.js";

const CHAVE = "df_pedido_pendente";
let memoria = null;

function guardar(id) {
  memoria = id ? { id, usuario: sessao.usuario().id } : null;
  try {
    if (memoria) localStorage.setItem(CHAVE, JSON.stringify(memoria));
    else localStorage.removeItem(CHAVE);
  } catch { /* sem armazenamento: vale só até sair da página */ }
}

export function pedidoPendente() {
  let dados = memoria;
  try { dados = JSON.parse(localStorage.getItem(CHAVE)) ?? memoria; } catch { /* usa a memória */ }
  return dados && dados.usuario === sessao.usuario().id ? dados.id : null;
}

export const esquecerPendente = () => guardar(null);

// Antes de retomar, confere se o pedido guardado ainda está em aberto.
// Sem isso, a API aceitaria itens em um pedido já cancelado.
async function conferirPendente(id) {
  try {
    return pedidoDe(await api.verPedido(id));
  } catch (erro) {
    if (erro.status === 403 || erro.status === 404) return null;
    throw erro;
  }
}

export async function enviarPedido(aoPasso) {
  const usuario = sessao.usuario();
  if (!usuario.id) throw new Error("Não consegui identificar o usuário. Saia e entre de novo.");

  let id = pedidoPendente();
  if (id) {
    aoPasso(`Conferindo o pedido #${id}…`);
    const anterior = await conferirPendente(id);
    if (statusDe(anterior) !== "PENDENTE") {
      guardar(null);
      if (!sacola.itens().length) {
        if (statusDe(anterior) === "FINALIZADO") return { id, total: anterior.preco };
        throw new Error(`O pedido #${id} não está mais em aberto. Monte a sacola de novo.`);
      }
      id = null;
    }
  }

  if (!id) {
    if (!sacola.itens().length) throw new Error("A sacola está vazia.");
    aoPasso("Criando o pedido…");
    id = (await api.criarPedido(usuario.id)).pedido_id;
    guardar(id);
  }

  // Cada item enviado sai da sacola; numa nova tentativa só vai o que faltou.
  const itens = [...sacola.itens()];
  for (const [indice, item] of itens.entries()) {
    aoPasso(`Enviando itens (${indice + 1} de ${itens.length})…`);
    await api.adicionarItem(id, {
      quantidade: item.quantidade,
      sabor: item.sabor,
      tamanho: item.tamanho,
      preco_unitario: item.preco,
    });
    sacola.remover(item.chave);
  }

  aoPasso("Confirmando o pedido…");
  const final = await api.finalizar(id);
  guardar(null);
  return { id, total: final.preco };
}
