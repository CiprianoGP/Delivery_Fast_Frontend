// Mostra a foto do produto, se houver; senão (ou se o arquivo falhar), a ilustração.
import { h } from "../util/dom.js";
import { FOTOS } from "../dados/fotos.js";
import { arte } from "./arte.js";

export function imagem(chave, desenho, { classe = "", prioridade = false } = {}) {
  const caixa = h("span", { class: `imagem ${classe}`.trim(), "aria-hidden": "true" });
  const ilustrar = () => {
    caixa.classList.remove("imagem-foto");
    caixa.innerHTML = arte(desenho);
  };
  const arquivo = FOTOS[chave];
  if (!arquivo) {
    ilustrar();
    return caixa;
  }
  caixa.classList.add("imagem-foto");
  caixa.append(h("img", {
    src: `img/fotos/${arquivo}`, alt: "", decoding: "async",
    loading: prioridade ? "eager" : "lazy", onError: ilustrar,
  }));
  return caixa;
}
