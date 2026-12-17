# ADR 0032 — Final declarada como igual à Abertura nos eventos GP

**Status:** implementado localmente em 16/12/2026 (`events-gp.js`). Worker **não** sincronizado nesta entrega.

## Contexto
Em `events-gp.js`, cada evento com calendário por etapa tem `stageRounds:{qualifying, opening, final}`. A conferência
evento a evento (pista, voltas, chuva e temperatura) mostrou que a lista da Final era cópia literal da Abertura em
7 eventos: O Espetáculo de São Paulo, Loucura dos Bigodes, GP Las Vegas, GP de Abu Dhabi, Festival of Legends,
The Duelists 2 e Evento do Catar. A Classificatória difere da Abertura em **todos** eles (4 provas vs. 8; no
The Duelists 2 a ordem também difere), então não pode ser presumida igual. México e EUA usam o formato antigo
(`qualifying`/`rounds`); Santa's Forge e Ano-Novo ainda não têm corridas cadastradas.

## Decisão
- A Final pode ser declarada `final:'same-as-opening'`. `resolveStageRounds()` roda uma vez no carregamento e troca a
  marcação por uma cópia por corrida da Abertura (sem objeto compartilhado). Pit Wall, Pódio, montador e testes
  continuam recebendo arrays, no mesmo formato e na mesma ordem de chaves.
- A marcação só existe para a Final e só referencia a Abertura do próprio evento. Se a Abertura faltar, a Final é
  removida e um aviso vai ao console (a Final nunca é inventada).
- Os 7 eventos acima passaram a usar a marcação. Um modelo de cadastro semanal está comentado logo após a lista `EVENTS`.
- API de leitura: `GBREvents.FINAL_SAME_AS_OPENING`, `GBREvents.resolveStageRounds`, `GBREvents.finalMirrorsOpening(id)`.

## Evidência
- `tests/equivalencia-eventos-temporada-20261216.test.js`: hashes SHA-256 de `stageRounds` e de `knownRaceContext`
  (toda etapa × rodada 1–8 × pista) gerados a partir do arquivo **original**, comparados com o arquivo novo para os 9
  eventos com dados fechados; também verifica cópias distintas, Classificatória não espelhada, idempotência e o caso
  sem Abertura. Testado contra mutações (Final alterada, temperatura alterada): falha como esperado.
- Navegador (Playwright, Chromium): HTML de `#gbrEventHub` capturado em 168 combinações evento × etapa × rodada com o
  arquivo original e com o novo: 0 diferenças.

## Rollback
Restaurar as 7 listas literais da Final (iguais às da Abertura) e remover `resolveStageRounds`/o modelo de comentário;
apagar o teste de equivalência. Nenhum dado persistido é afetado.

## Pendência
`_worker.js` e o `?v=` do `index.html` ainda servem a versão anterior: rodar `node tools/sincronizar-worker.mjs --write`
na consolidação da entrega (não executado por este agente, por regra da tarefa).
