export const $ = (id) => document.getElementById(id);

// h("button", { class: "x", onClick: fn }, "texto") cria o elemento sem usar innerHTML com dados.
// A chave "html" é só para os SVG que o próprio app desenha.
export function h(tag, atributos = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(atributos ?? {})) {
    if (valor == null || valor === false) continue;
    if (chave === "class") el.className = valor;
    else if (chave === "html") el.innerHTML = valor;
    else if (/^on[A-Z]/.test(chave) && typeof valor === "function") el.addEventListener(chave.slice(2).toLowerCase(), valor);
    else el.setAttribute(chave, valor === true ? "" : valor);
  }
  for (const filho of filhos.flat(Infinity)) {
    if (filho == null || filho === false) continue;
    el.append(filho.nodeType ? filho : document.createTextNode(filho));
  }
  return el;
}
