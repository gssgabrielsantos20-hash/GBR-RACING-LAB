# Testes legados (fora da suíte)

Testes que existiam só no GitHub (até 19/11/2026) e que, em 17/12/2026, falham por expectativas desatualizadas — não por regressão:
contagem de Lendários (22 → 23), imagens convertidas para WebP, Série 9 e rotações de novembro removidas, fontes externas
removidas do tema de telemetria, formato antigo do `_worker.js` e evento de boosts reformulado.

Ficam guardados aqui como referência histórica. `tests/run-all.mjs` não os executa (lê só `tests/*.test.js`).
Para reativar um deles, atualize as expectativas e mova-o de volta para `tests/`.
