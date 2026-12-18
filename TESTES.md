# Relatório de testes

**Resultado atual:** 36 verificações dos fluxos, 19 da sacola lateral e 11 de teclado, remoção e fotos passaram.

**Ambiente:** Chromium automatizado (Playwright), frontend servido por `python -m http.server` na porta 5500, e uma cópia da Delivery_API do GitHub com banco vazio e chave de teste (`ALGORITHM=HS256`).

## Passaram
| # | Fluxo | Observação |
|---|---|---|
| 1 | Criar conta | inclui e-mail repetido e cadastro pelo teclado |
| 2 | Login e senha errada | |
| 3, 4 | Busca e categorias | inclui busca sem resultado |
| 5, 6 | Tamanhos e sacola | preço confere com `cardapio-dados.js` |
| 7, 8 | Quantidades e remoção | sacola permanece após recarregar |
| 9 | Confirmar pedido | duplo clique cria um pedido só |
| 9 | Falha parcial | falhas simuladas ao adicionar item e ao finalizar |
| 10 | Consultar pedidos | |
| 11 | Finalizar e cancelar | |
| 11 | Remover item | somente na cópia com o ajuste do `BACKEND.md` |
| 12 | Renovação de sessão | access token vencido e refresh vencido |
| 13 | API indisponível | simulada bloqueando as requisições |
| 14 | Responsividade | sem rolagem horizontal em 320, 390, 768, 1024, 1440 e 2560 px |
| 15 | Logout | tokens apagados |
| extra | Teclado | tamanho, quantidade, Esc e retorno do foco |
| extra | Fotos | arquivo presente e ausente |
| extra | Sacola lateral (1366 px) | adicionar, quantidade, remover, persistência, confirmar sem duplicar, novo pedido, rolagem |
| extra | Mudança de largura | a sacola lateral vira janela abaixo de 1100 px e volta ao alargar |

## Não testado
- Firefox, Safari e celular físico
- Live Server do VS Code
- Sua versão local do backend, caso seja diferente da publicada (por exemplo, com Supabase)
- Leitor de tela e auditoria completa de acessibilidade
