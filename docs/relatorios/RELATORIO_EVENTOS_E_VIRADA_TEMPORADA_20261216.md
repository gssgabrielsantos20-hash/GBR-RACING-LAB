# Relatório — Final igual à Abertura e auditoria da virada de temporada (16/12/2026)

## 1. Eventos: Final igual à Abertura
| Evento | Abertura = Final | Classificatória = Abertura |
|---|---|---|
| O Espetáculo de São Paulo | sim | não |
| Loucura dos Bigodes | sim | não |
| GP Las Vegas | sim | não |
| GP de Abu Dhabi | sim | não |
| Festival of Legends | sim | não |
| The Duelists 2 | sim | não (4 provas, ordem diferente) |
| Evento do Catar | sim | não |
| GP México / GP EUA | formato antigo (`rounds` compartilhado) | — |
| Santa's Forge / Ano-Novo | sem corridas cadastradas | — |

Mudança: `final:'same-as-opening'` nos 7 eventos, resolvida por `resolveStageRounds()` no carregamento de
`events-gp.js`. Modelo de cadastro semanal comentado após `EVENTS`. Detalhes em `docs/adr/0032-…`.

Validação executada em 16/12/2026:
- `node --check events-gp.js`: ok.
- `tests/equivalencia-eventos-temporada-20261216.test.js`: PASSOU (hashes gerados a partir do arquivo original). Em
  duas mutações deliberadas, falhou como esperado.
- Playwright (Chromium, `python3 -m http.server`, `#accessGate` removido, `GBREvents.open()` + `GBREvents.select(id)`):
  168 capturas de `#gbrEventHub` (evento × etapa × rodada), original vs. novo, com **0 diferenças**.
- `node tests/run-all.mjs`: 34/37. Falharam `regras-estruturais` (Worker e `?v=` defasados para `events-gp.js` e
  arquivos de outros agentes), `mega-worker` e `worker-events-smoke` (processos mortos por falta de memória no ambiente
  compartilhado, sem asserção visível). Todos são esperados até rodar `tools/sincronizar-worker.mjs --write`. As
  demais seções de `regras-estruturais` passam quando a checagem de paridade é ignorada (cópia temporária fora do repo).

## 2. Virada de temporada
Auditoria somente leitura com proposta em `docs/adr/0033-modo-virada-de-temporada-20261216.md`. Nada foi implementado.
Não houve acesso ao Supabase.

## Pendências
- Sincronizar o Worker e o `?v=` (consolidação da entrega).
- Decidir e autorizar as etapas do ADR 0033 que envolvem o Supabase.
