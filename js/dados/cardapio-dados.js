// Cardápio de exemplo. Edite à vontade: nomes, descrições, preços e coberturas.
// Para a API, cada item da sacola vira { quantidade, sabor, tamanho, preco_unitario }.
// "sabor" recebe o nome do prato e "tamanho" recebe o id do tamanho (BROTO, MEDIA, GRANDE, GIGA, 2L...).

export const CATEGORIAS = ["Tradicionais", "Especiais", "Doces", "Bebidas"];

// Cor de fundo do "azulejo" da ilustração em cada categoria.
export const TONS = {
  Tradicionais: "#FFE6B0",
  Especiais: "#FFD2C2",
  Doces: "#EBDDF6",
  Bebidas: "#D3EAF5",
};

const TAMANHOS_PIZZA = [
  { id: "BROTO", nome: "Broto", detalhe: "4 fatias", fator: 0.6 },
  { id: "MEDIA", nome: "Média", detalhe: "6 fatias", fator: 0.8 },
  { id: "GRANDE", nome: "Grande", detalhe: "8 fatias", fator: 1 },
  { id: "GIGA", nome: "Giga", detalhe: "12 fatias", fator: 1.3 },
];

// O preço de cada tamanho sai do preço da Grande multiplicado pelo fator do tamanho.
function pizza(id, categoria, nome, descricao, precoGrande, arte) {
  return {
    id,
    categoria,
    nome,
    descricao,
    arte: { tipo: "pizza", ...arte },
    tamanhos: TAMANHOS_PIZZA.map(({ fator, ...t }) => ({ ...t, preco: Math.round(precoGrande * fator) })),
  };
}

function bebida(id, nome, descricao, volume, preco, arte) {
  return {
    id,
    categoria: "Bebidas",
    nome,
    descricao,
    arte,
    tamanhos: [{ id: volume, nome: volume, detalhe: "", preco }],
  };
}

export const CARDAPIO = [
  pizza("mussarela", "Tradicionais", "Mussarela", "Molho de tomate, mussarela e orégano.", 58,
    { coberturas: ["oregano", "mussarela"] }),
  pizza("calabresa", "Tradicionais", "Calabresa", "Calabresa fatiada, cebola e azeitonas.", 62,
    { coberturas: ["calabresa", "cebola", "azeitona"] }),
  pizza("portuguesa", "Tradicionais", "Portuguesa", "Presunto, ovo, cebola, pimentão e azeitona.", 68,
    { coberturas: ["presunto", "ovo", "cebola", "azeitona", "pimentao"] }),
  pizza("margherita", "Tradicionais", "Margherita", "Mussarela, tomate fresco e manjericão.", 66,
    { coberturas: ["mussarela", "tomate", "manjericao"] }),

  pizza("frango-catupiry", "Especiais", "Frango com catupiry", "Frango desfiado e catupiry cremoso.", 70,
    { coberturas: ["frango", "catupiry"] }),
  pizza("quatro-queijos", "Especiais", "Quatro queijos", "Mussarela, provolone, parmesão e catupiry.", 74,
    { coberturas: ["mussarela", "provolone", "catupiry", "parmesao"] }),
  pizza("pepperoni", "Especiais", "Pepperoni", "Pepperoni crocante e mussarela.", 76,
    { coberturas: ["pepperoni"] }),

  pizza("banana-canela", "Doces", "Banana com canela", "Banana, açúcar e canela.", 60,
    { coberturas: ["banana", "canela"], molho: "#F2D9A6", queijo: "#FBE9BC" }),
  pizza("chocolate-morango", "Doces", "Chocolate com morango", "Chocolate ao leite e morangos.", 72,
    { coberturas: ["morango", "raspas"], molho: "#4A2A1B", queijo: "#6A3B24" }),

  bebida("cola", "Refrigerante cola", "Garrafa de 2 litros.", "2L", 12,
    { tipo: "garrafa", cor: "#5A2A1A", rotulo: "#D63A1F", tampa: "#D63A1F" }),
  bebida("guarana", "Refrigerante de guaraná", "Garrafa de 2 litros.", "2L", 11,
    { tipo: "garrafa", cor: "#D9A32B", rotulo: "#2E8B4A", tampa: "#2E8B4A" }),
  bebida("laranja", "Suco de laranja", "Jarra de 1 litro.", "1L", 14,
    { tipo: "copo", cor: "#FFA62B" }),
  bebida("agua", "Água mineral", "Sem gás, garrafa de 500 ml.", "500ml", 4,
    { tipo: "garrafa", cor: "#BFE3F4", rotulo: "#2D7FB8", tampa: "#2D7FB8" }),
];

export const precoMinimo = (item) => Math.min(...item.tamanhos.map((t) => t.preco));

export const achar = (id) => CARDAPIO.find((i) => i.id === id);

// A API guarda "GRANDE"; na tela mostramos "Grande".
export function rotuloDoTamanho(id) {
  const t = TAMANHOS_PIZZA.find((x) => x.id === String(id).toUpperCase());
  return t ? t.nome : String(id);
}
