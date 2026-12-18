// Ilustrações em SVG (pizzas e bebidas), geradas por código. Não precisa de imagem nenhuma.
const CENTRO = 100;

// Distribui n pontos de forma uniforme dentro de um círculo (espiral áurea).
function pontos(n, raio, desloc = 0) {
  return Array.from({ length: n }, (_, i) => {
    const r = raio * Math.sqrt((i + 0.5) / n);
    const a = i * 2.399963 + desloc;
    return {
      i,
      x: +(CENTRO + r * Math.cos(a)).toFixed(1),
      y: +(CENTRO + r * Math.sin(a)).toFixed(1),
      rot: (i * 53) % 180,
    };
  });
}

const g = (p, corpo) => `<g transform="translate(${p.x} ${p.y}) rotate(${p.rot})">${corpo}</g>`;

const COBERTURAS = {
  pepperoni: (p) => g(p, `<circle r="9.5" fill="#B3261E"/><circle r="9.5" fill="none" stroke="#7E1710" stroke-width="1.2"/><circle cx="-3.2" cy="-2" r="1.4" fill="#7E1710"/><circle cx="3" cy="2.4" r="1.4" fill="#7E1710"/><circle cx="2.4" cy="-4" r="1" fill="#7E1710"/>`),
  calabresa: (p) => g(p, `<circle r="8.5" fill="#C4623F"/><circle r="8.5" fill="none" stroke="#E7A07A" stroke-width="1.6"/><circle cx="-2.5" cy="-1.5" r="1.1" fill="#8F3E22"/><circle cx="2.6" cy="2" r="1.1" fill="#8F3E22"/>`),
  presunto: (p) => g(p, `<rect x="-9" y="-6" width="18" height="12" rx="4" fill="#F4A7A7"/><rect x="-9" y="-6" width="18" height="12" rx="4" fill="none" stroke="#DD7E86" stroke-width="1.2"/>`),
  ovo: (p) => g(p, `<ellipse rx="9" ry="7.5" fill="#FFFDF5"/><circle cx="1" r="3.6" fill="#FFB629"/>`),
  cebola: (p) => g(p, `<ellipse rx="9" ry="5.5" fill="none" stroke="#F1E3F7" stroke-width="2.4"/>`),
  azeitona: (p) => g(p, `<circle r="5.2" fill="#2A2A28"/><circle r="1.9" fill="#FFD66E"/>`),
  pimentao: (p) => g(p, `<path d="M-9 2 Q0 -10 9 2" fill="none" stroke="#2F9150" stroke-width="3.4" stroke-linecap="round"/>`),
  tomate: (p) => g(p, `<circle r="8.5" fill="#E5472F"/><circle r="5.5" fill="#F06A52"/><circle cx="-2" cy="-1" r="1" fill="#FFD0C6"/><circle cx="2" cy="2" r="1" fill="#FFD0C6"/>`),
  manjericao: (p) => g(p, `<path d="M-9 0 Q0 -9 9 0 Q0 9 -9 0Z" fill="#2E8B4A"/><path d="M-8 0 H8" stroke="#1F6B38" stroke-width="1"/>`),
  mussarela: (p) => g(p, `<ellipse rx="11" ry="8" fill="#FFFBF0"/><ellipse cx="-2" cy="-2" rx="5" ry="3" fill="#FFFFFF" opacity=".7"/>`),
  provolone: (p) => g(p, `<ellipse rx="9" ry="7" fill="#FFE8A0"/>`),
  parmesao: (p) => g(p, `<rect x="-6" y="-2" width="12" height="4" rx="2" fill="#F2DCA6"/>`),
  catupiry: (p) => g(p, `<circle r="7.5" fill="#FFF6DE"/><circle cx="-2" cy="-2" r="3" fill="#fff" opacity=".8"/>`),
  frango: (p) => g(p, `<ellipse rx="10" ry="6" fill="#F3D9A8"/><path d="M-6 0 H6" stroke="#D9B473" stroke-width="1.4" stroke-linecap="round"/>`),
  oregano: (p) => g(p, `<rect x="-5" y="-1" width="10" height="2" rx="1" fill="#3F8F4B"/><rect x="-1" y="-5" width="2" height="10" rx="1" fill="#2E7A3C"/>`),
  banana: (p) => g(p, `<circle r="9" fill="#FFE38E"/><circle r="9" fill="none" stroke="#E6BA4E" stroke-width="1.4"/><circle cx="-2.5" cy="-2" r="1" fill="#9A5726"/><circle cx="2.5" cy="2" r="1" fill="#9A5726"/><circle cx="2.5" cy="-3" r=".8" fill="#9A5726"/>`),
  canela: (p) => g(p, `<rect x="-6" y="-1.2" width="12" height="2.4" rx="1.2" fill="#9A5726"/>`),
  morango: (p) => g(p, `<path d="M0 9 C-11 2 -9 -8 0 -6 C9 -8 11 2 0 9Z" fill="#DE3248"/><circle cx="-3" cy="-1" r=".9" fill="#FFD3D8"/><circle cx="3" cy="0" r=".9" fill="#FFD3D8"/><circle cx="0" cy="4" r=".9" fill="#FFD3D8"/><path d="M-3 -6 L0 -9 L3 -6Z" fill="#2E8B4A"/>`),
  raspas: (p) => g(p, `<rect x="-6" y="-1.5" width="12" height="3" rx="1.5" fill="#FFF1DC"/>`),
};

export function pizza({ coberturas = [], molho = "#D9432B", queijo = "#FFD56A", n = 16 } = {}) {
  const lista = coberturas.filter((c) => COBERTURAS[c]);
  const sobre = lista.length
    ? pontos(n, 64).map((p) => COBERTURAS[lista[p.i % lista.length]](p)).join("")
    : "";
  const bolhas = pontos(11, 70, 1.1)
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${3 + (p.i % 3)}" fill="#fff" opacity=".28"/>`)
    .join("");
  const cortes = [0, 1, 2, 3]
    .map((k) => {
      const a = (k * Math.PI) / 4;
      const dx = (90 * Math.cos(a)).toFixed(1);
      const dy = (90 * Math.sin(a)).toFixed(1);
      return `<line x1="${100 - dx}" y1="${100 - dy}" x2="${+dx + 100}" y2="${+dy + 100}" stroke="#5A2D0A" stroke-opacity=".3" stroke-width="1.3"/>`;
    })
    .join("");
  return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <circle cx="104" cy="108" r="94" fill="#000" opacity=".16"/>
    <circle cx="100" cy="100" r="94" fill="#E8A247"/>
    <circle cx="100" cy="100" r="94" fill="none" stroke="#C97F26" stroke-width="2"/>
    <circle cx="100" cy="100" r="86" fill="none" stroke="#F5C375" stroke-width="3" opacity=".7"/>
    <circle cx="100" cy="100" r="80" fill="${molho}"/>
    <circle cx="100" cy="100" r="76" fill="${queijo}"/>
    ${bolhas}${sobre}${cortes}
  </svg>`;
}

export function garrafa({ cor = "#5A2A1A", rotulo = "#D63A1F", tampa = "#D63A1F" } = {}) {
  return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <ellipse cx="100" cy="188" rx="46" ry="6" fill="#000" opacity=".14"/>
    <rect x="86" y="10" width="28" height="14" rx="4" fill="${tampa}"/>
    <path d="M88 24h24v26c0 12 24 20 24 44v82c0 7-6 12-12 12H76c-6 0-12-5-12-12V94c0-24 24-32 24-44z" fill="${cor}"/>
    <rect x="64" y="108" width="72" height="46" fill="${rotulo}"/>
    <circle cx="100" cy="131" r="10" fill="#fff" opacity=".9"/>
    <path d="M76 92c0-14 8-20 8-34" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28" fill="none"/>
  </svg>`;
}

export function copo({ cor = "#FFA62B" } = {}) {
  return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <ellipse cx="100" cy="186" rx="44" ry="6" fill="#000" opacity=".14"/>
    <path d="M60 52h80l-9 122c-.6 7-6 12-13 12H82c-7 0-12.4-5-13-12z" fill="#fff" opacity=".7"/>
    <path d="M64 84h72l-6.6 90c-.5 6-5.4 10-11.4 10H82c-6 0-11-4-11.4-10z" fill="${cor}"/>
    <path d="M76 62l6 108" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>
    <path d="M98 12l14 60" stroke="#D63A1F" stroke-width="5" stroke-linecap="round"/>
    <circle cx="138" cy="52" r="20" fill="#FF9F1C"/><circle cx="138" cy="52" r="15" fill="#FFC145"/>
    <path d="M138 37v30M123 52h30M127.5 41.5l21 21M148.5 41.5l-21 21" stroke="#FF9F1C" stroke-width="1.6"/>
  </svg>`;
}

export function arte(spec) {
  if (spec.tipo === "garrafa") return garrafa(spec);
  if (spec.tipo === "copo") return copo(spec);
  return pizza(spec);
}
