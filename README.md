# Delivery Fast (frontend)

Aplicação web de delivery de pizzas em HTML, CSS e JavaScript puro (módulos ES), integrada por `fetch` à [Delivery_API](https://github.com/CiprianoGP/Delivery_API), feita em Python com FastAPI.

![Cardápio](docs/cardapio.png)

| Login | Meus pedidos | Celular |
|---|---|---|
| ![Login](docs/login.png) | ![Meus pedidos](docs/pedidos.png) | ![Celular](docs/celular.png) |

## Funcionalidades
- Cadastro e login com access token, refresh token e renovação automática da sessão
- Cardápio com banner, três sugestões, busca instantânea, categorias, tamanhos e quantidade
- Sacola persistente: coluna fixa ao lado do cardápio em telas largas (1100 px ou mais), painel ou folha inferior nas demais
- Envio do pedido com retomada após falha, sem criar outro pedido
- Meus pedidos com filtros, detalhes, finalizar, cancelar e remover item (ver "Limitações")
- Layout responsivo, navegação por teclado e respeito a movimento reduzido

## Como rodar
1. Coloque a pasta `frontend` ao lado da pasta do backend.
2. No backend: `python -m uvicorn main:app --reload`
3. Abra a pasta `frontend` no VS Code e clique em **Go Live** (extensão Live Server).
4. Acesse `http://127.0.0.1:5500/index.html`.

Não abra o HTML com duplo clique: módulos JavaScript precisam de um servidor.

O CORS do backend precisa liberar `http://127.0.0.1:5500` e `http://localhost:5500`. O endereço da API fica em `js/config.js`.

## Estrutura
```
index.html  cardapio.html  pedidos.html
css/
  tokens.css        cores, fontes, espaços, raios e sombras
  base.css          estilos gerais
  componentes.css   botões, cabeçalho, janelas, avisos
  telas/            um arquivo por tela
js/
  config.js         endereço da API
  api.js            toda a comunicação com a API
  sacola.js         estado da sacola
  servicos/         fluxo de envio do pedido
  componentes/      peças de interface reutilizáveis
  paginas/          um arquivo por tela
  dados/            cardápio e fotos
  util/             DOM, formatação e leitura de pedidos
fonts/  img/  docs/
```

## Rotas usadas
| Ação | Rota |
|---|---|
| Criar conta | `POST /auth/criar_conta` |
| Entrar | `POST /auth/login` |
| Nome do usuário | `GET /auth/me` |
| Renovar sessão | `GET /auth/refresh` |
| Enviar pedido | `POST /pedidos/`, `POST /pedidos/pedido/adicionar_item/{id}`, `POST /pedidos/pedido/finalizar/{id}` |
| Listar e abrir | `GET /pedidos/listar/pedidos-usuario`, `GET /pedidos/pedido/{id}` |
| Cancelar | `POST /pedidos/pedido/cancelar/{id}` |
| Remover item | `DELETE /pedidos/pedido/remover-item/{id}` (tenta `POST` se receber 405) |

## Fotos dos produtos
O app usa ilustrações SVG (pizzas e bebidas desenhadas por código). Com fotos, o banner e os cards ficam mais próximos de apps como iFood. Para usar fotos, siga as instruções em `js/dados/fotos.js` e registre os créditos em `img/fotos/CREDITOS.md`.

## Limitações
- **Preço enviado pelo navegador:** `preco_unitario` vem do cliente e pode ser alterado. O backend deveria calcular o preço.
- **Usuário do pedido:** `POST /pedidos/` aceita qualquer `id_usuario`. O backend deveria usar o usuário do token.
- **Tokens no `localStorage`:** aceitável para estudo; em produção, prefira cookie `HttpOnly`.
- **Remover item de um pedido:** a API não devolve o `id` do item, então o botão fica oculto até o ajuste descrito em `BACKEND.md`.
- **Queda de conexão durante o envio:** se a API gravar um item e a resposta se perder, uma nova tentativa pode repetir esse item.
- A validação no navegador não substitui a validação no servidor.

Relatório de testes em `TESTES.md`.

Fontes Unbounded e Figtree sob licença SIL Open Font (textos em `fonts/`).
