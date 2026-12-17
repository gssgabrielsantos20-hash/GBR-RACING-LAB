# Pacote implantável — 19/11/2026

`GBR_RACING_LAB_IMPLANTAVEL_19NOV2026.zip`: estado publicado de 18/11, auditoria de 19/11 e temas Transmissão/Boletim.

## Verificações (todas neste pacote)
| Verificação | Resultado |
| --- | --- |
| Sintaxe dos 46 scripts (`cloud.js` como módulo) e do Worker | 0 erros |
| JSON e `manifest.webmanifest` | 0 inválidos |
| Rotas do Worker (GET em cada uma) | 209 de 209 com HTTP 200 |
| Worker x arquivos locais | 0 divergências |
| Referências locais em HTML/CSS/JS sem rota | 0 de 122 |
| Navegador: 18 telas × 2 temas × celular/desktop | 0 erros de script, 0 arquivos 404, 0 bloqueios de CSP |
| `npm test` | 28 de 28 |
| Varredura de segredos | Só a chave publicável esperada em `config.js` |

Única mensagem no console durante a verificação: fonte do Google bloqueada pela rede do ambiente de teste (não ocorre no site).

## Mudanças nos testes
- Novo `tests/duelos-rotacao-s10-s12-20261118.test.js`: 13 pistas, voltas, focos, clima nulo e janela 18/11–01/12.
- 4 testes de dados substituídos movidos para `tests/legado/` (motivo em `tests/legado/LEIA-ME.md`).
- `boost-art-link`: passa a exigir parâmetro de versão, não um número fixo.

## Observação (não bloqueia)
Simulando datas anteriores a 18/11, a prévia da Série 9 mostra "18/11/2026 a 10/11/2026" (`gbr-intelligence.js`, `SERIES_WINDOW_END[9]`). Só aparece em datas passadas.

## Como implantar
1. Cloudflare Pages → projeto `gbr-racing-lab` → **Create deployment** (prévia primeiro) → enviar o conteúdo da pasta `gbr_moustache_update/` (o ZIP inteiro também serve).
2. Na prévia: login e logout; tema escuro e claro em Configurações; Início, Duelos, Pistas, Montador; console sem erros.
3. Promover para produção.
4. Rollback: republicar `GBR_RACING_LAB_MELHORIAS_SDK_LOCAL_18NOV2026.zip`.

Pendências fora do pacote: ativar proteção de senhas vazadas no Supabase e testar "Excluir conta" com conta de teste.
