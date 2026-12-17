# ADR 0027 — Verificador da Tarefa do Patrocinador

Data: 25/11/2026 · Status: aceito (homologação)

## Contexto
A Central de Eventos mostrava os requisitos das Tarefas do Patrocinador só como texto. O jogador precisava comparar de cabeça com a própria garagem.

## Decisão
- Cada tarefa ganha `stageChecks` por etapa: uma lista de recursos aceitos. Peças usam `{kind:'parts',name,minLevel}`; pilotos usam `{kind:'drivers',key,rarity,minLevel}`.
- A etapa conta como cumprida quando **ao menos um** recurso possuído tem nível ≥ mínimo, como o jogo descreve ("use ao menos um recurso").
- A garagem é **somente lida**, por `F1App.getGarage()`, a mesma fonte do Montador. Nada é gravado e nada é enviado ao servidor.
- Para pilotos, a raridade precisa bater: um Barrichello Comum não conta onde o jogo pede o Lendário.
- Eventos sem `stageChecks` continuam com o texto antigo, sem verificação. Assim não há inferência a partir de texto livre.

## Consequências
- Por enquanto só o Evento do Catar tem `stageChecks`. Eventos futuros precisam cadastrar o campo para exibir a verificação.
- Se a garagem estiver desatualizada, o resultado também estará. A tela avisa isso.

## Rollback
Remover `sponsorChecklistHtml(task)` de `sponsorHtml` em `events-gp.js`. Os dados `stageChecks` podem ficar, porque são ignorados.
