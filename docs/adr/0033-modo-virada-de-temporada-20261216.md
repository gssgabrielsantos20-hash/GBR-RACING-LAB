# ADR 0033 — Modo de virada de temporada (proposta)

**Status:** PROPOSTA, nada foi implementado. Auditoria somente leitura em 16/12/2026. As etapas que tocam no
Supabase só podem ser executadas com autorização explícita do responsável.

## Contexto
**Regras da virada (atualizado em 16/12/2026).** Fontes: blog oficial da Hutch ("The 2026 Season Is Here", 20/04/2026;
"2025 Season Score Guide", 02/03/2026), FAQ oficial 911 da central de ajuda da Hutch e confirmação do responsável (PO).
- **Cartas:** pilotos, Lendários, Edições Especiais e peças da temporada vão para o Hall da Fama; podem ser vistos,
  mas não usados em corridas da temporada seguinte (Hutch). O PO confirma: na virada **zera tudo**, e peças e pilotos
  recomeçam do **nível 1**.
- **Zera também:** bandeiras, progresso de Série e moedas (as que sobram viram CC Points; todos começam com o mesmo
  saldo). **Continuam:** Bucks, Boosts e Medalhas (Hutch).
- **Vantagem inicial:** a Season Score vira CC Points para a loja CC da temporada nova (Hutch). O app não modela isso.
- **Catálogo 2027:**
  - Peças: aguardar o anúncio oficial. Na virada de 2026 surgiu um tipo de peça novo (Bateria, que alimenta o Modo
    Ultrapassagem), então o catálogo precisa aceitar tipos e atributos novos.
  - Pilotos: segundo o PO, a lista continua a mesma, **exceto a saída de Ocon e a entrada de Rafael Câmara**. Atributos,
    raridades e séries de Câmara só entram com dados oficiais; nada é presumido.
- **Data:** a temporada 2027 ainda não foi anunciada. Histórico: a de 2022 começou em 09/05 e a de 2026 foi anunciada em
  20/04. O guia da Season Score (02/03 em 2026) é o sinal de que a virada está próxima.

**Consequência para o GBR:** a virada **não é uma migração** de cartas. É **arquivar** a garagem da temporada (Hall da
Fama, só leitura) e **abrir uma garagem nova** da temporada seguinte. Por isso a Etapa 3 foi reescrita.

## Evidências (código local; nenhum acesso ao banco)
Persistência da garagem
- `cloud.js:64-65`: uma linha por usuário em `public.garage_states` (`user_id`, `garage` = JSON inteiro, `revision`).
  O `insert` grava a revisão 1. O `update` é otimista (`.eq('revision',oldRevision)`) e **substitui** o JSON, sem histórico
  no servidor. `cloud.js:75-87` (`loadRemote`) lê a linha e decide entre nuvem e rascunho.
- `cloud.js:58-60`: rascunho local `localStorage['f1-draft-v3:<uid>']` com `basedOn: revision`. `cloud.js:276` o apaga
  quando a conta é excluída. `cloud.js:292-293`: "recarregar da nuvem" e "sobrescrever a nuvem" (confirmação manual).
- O `create table` de `garage_states` **não está** em `supabase/migrations/` (as migrations versionadas começam em
  15/10/2026). A tabela só aparece em `tests/sql/rls-garagem-dois-usuarios.sql` (RLS com dois usuários, ADR 0024).
  O esquema real, as policies e a política de backup/PITR do projeto **não foram verificados**.
- `app.js:5-9` (`init`): ids **posicionais** `'p'+i`/`'d'+i`, na ordem de `F1Reference`. Mais `saved`,
  `favoriteSetups`, `raceAnalyses`, `gpPodiumObservations`, `trackPlans`, `deletedCards`, `chests` e `schemaVersion`.
- `app.js:19-78` (`migrateGaragem`): migração não destrutiva e incremental (`schemaVersion` 2→8). Acrescenta cartas
  novas do catálogo com `owned:false`, respeita exclusões (`deletedCards`, identidade `nome|raridade|edição`, `app.js:34-36`)
  e **nunca reescreve** atributos pessoais. `app.js:498`: `F1App.setGarage` sempre passa por `migrateGaragem`.
- `app.js:493`: exportação/importação JSON local. Em 16/12/2026, `garage-plus.js:248-414` está ganhando, em paralelo
  (outro agente), um backup validado (`BACKUP_FORMAT='gbr-racing-lab/garage-backup'`, lista branca `GARAGE_KEYS` na
  linha 255). Reconferir antes de usar.
- `favorites-model.js:9`: os favoritos guardam uma cópia da carta (id, nome, raridade, edição, nível, série), mas
  resolvem a escolha nova por `id` (`:17`). `builder-plus.js:183`: setups salvos referenciam `ids` de peças/pilotos.
- `events-gp.js:303`: `trackPlans` usa a chave `"<série>:<pista>"`. `chests` guarda `series:12`.

Identificação de temporada, peças e pilotos no catálogo
- `catalog.js:2`: `window.F1Reference` é estático ("Resource Sheet v1.1 … 2026"). **Não existe campo de temporada.**
  Peças são indexadas pelo nome (uma raridade por nome); pilotos por `"Raridade|Nome"`; cada carta tem `series` (1–12) e
  `levels`.
- `catalog.js:9-12`: inclusões posteriores levam `introduced:'2026-10-22'` e nunca sobrescrevem a referência existente.
- `special-editions.js:6-11`: as edições especiais são reconhecidas por listas fixas de nomes e variantes.
- `gbr-intelligence.js:113` (`ROTATION_PERIODS`) e `events-gp.js` (`EVENTS`, carimbo "RACE STRATEGY / 2026") usam datas,
  não temporadas.

## Riscos identificados
1. **Sem histórico no servidor:** um `update` errado (cliente antigo, migração com bug, importação) substitui a única
   cópia. Só restam o rascunho local e a exportação manual.
2. **Ids posicionais:** se o catálogo de 2027 mudar a ordem ou retirar cartas, garagens novas e antigas terão ids
   divergentes. Favoritos e setups salvos referenciam ids.
3. **Catálogo sem temporada:** não dá para saber a qual temporada pertencem os atributos de uma carta da garagem. Um
   rebalanceamento poderia misturar valores de 2026 e 2027.
4. **Clientes desatualizados:** um PWA aberto antes da virada pode gravar o formato antigo por cima do novo. Hoje
   `migrateGaragem` não recusa um `schemaVersion` maior que o conhecido.
5. **Lista branca do backup:** um campo novo (por exemplo `season`) seria descartado pelo `GARAGE_KEYS` se não for
   acrescentado a ela.
6. **Histórico misturado:** `raceAnalyses`, `gpPodiumObservations` e `trackPlans` (por série) da temporada antiga
   continuariam alimentando as recomendações da nova.
7. **Tamanho do JSON:** arquivar temporadas dentro do mesmo JSON faria a linha crescer sem limite.

## Proposta: "modo de virada de temporada", em etapas reversíveis
**Etapa 0 — Preparação (cliente, sem schema).** Acrescentar `catalogSeason:'2026'` ao `F1Reference` e uma chave
estável de carta (`nome|raridade|edição`, a mesma de `deletedCards`) como referência alternativa ao id. Fazer
`migrateGaragem` gravar `season:'2026'` na garagem e incluir `season` em `GARAGE_KEYS`. Pôr uma guarda: o cliente não
grava se o `schemaVersion` remoto for maior que o seu (pede para atualizar o app). Rollback: os campos são aditivos e
o código antigo os ignora.

**Etapa 1 — Backup antes de tudo.** (a) Local: na virada, exportar o backup automaticamente e pedir ao usuário que o
guarde (sem gravar nada). (b) Servidor, **com autorização**: tabela `garage_snapshots(id, user_id, season, revision,
garage jsonb, reason, created_at)` com RLS "dono lê e insere os próprios", sem `update` pelo cliente, e apagada em
cascata com a conta (ADR 0024). Um RPC `archive_garage(p_season text)` `security invoker` copia a linha atual de
`garage_states` do próprio `auth.uid()`. Antes de criar, verificar PITR e backups do projeto. Rollback: `drop` do RPC e
da tabela, depois de exportar o conteúdo.

**Etapa 2 — Catálogo versionado.** `catalog.js` passa a ter `seasons:{'2026':…, '2027':…}`, ou arquivos separados, e
um mapa de renomeações e aposentadorias entre temporadas, preenchido **só com dados confirmados** no jogo/anúncio
oficial. Nada é presumido antes do anúncio.

**Etapa 3 — Arquivar e abrir garagem nova (pura e testável).** Substitui a migração proposta antes, porque o jogo não
leva cartas de uma temporada para a outra. `archiveSeason(garage, season)` devolve a garagem como está, marcada
`season` e `archived:true`, para o Hall da Fama (só leitura, fora das recomendações). `newSeasonGarage(catalog2027)`
devolve uma garagem vazia da temporada nova: nenhuma carta herdada, e cada carta que o jogador marcar como obtida
começa no nível 1. Nada é gravado sem o snapshot da Etapa 1 e sem confirmação do usuário; a gravação passa pelo caminho
oficial (`F1App.setGarage` + `scheduleSave`). Testes: a garagem arquivada fica idêntica à original; a nova não contém
cartas da temporada anterior; nenhuma carta da garagem nova nasce acima do nível 1.

**Etapa 4 — Interface.** Aviso "Nova temporada" explicando que a garagem será arquivada e uma nova será aberta, botão de backup, visualização somente leitura da
temporada arquivada e restauração a partir do snapshot. `raceAnalyses`/`trackPlans` da temporada anterior ficam
marcados como históricos e fora das recomendações.

**Etapa 5 — Eventos e Duelos.** Campo `season` em `EVENTS` e `ROTATION_PERIODS`; eventos antigos arquivados na Central.

## Rollback geral
Cada etapa é aditiva: o snapshot (local e servidor) permite restaurar a garagem anterior por usuário. A migração só
grava após confirmação, e a versão anterior do app continua lendo o JSON, porque os campos novos são ignorados.

## O que exige autorização explícita
- Qualquer DDL no Supabase (tabela `garage_snapshots`, RPC, policies RLS, índices), migration versionada e aplicação.
- Consulta ao esquema/policies reais de `garage_states` e ao status de PITR/backup do projeto.
- Qualquer backfill ou gravação em massa de garagens (inclusive o carimbo de `season`).
- Publicação no Cloudflare e sincronização do Worker.

## Decisões
**Já decididas pelo PO (16/12/2026):** na virada zera tudo (cartas recomeçam no nível 1); o catálogo de peças 2027 só
entra após o anúncio oficial; pilotos 2027 = lista atual sem Ocon e com Rafael Câmara.

**Em aberto:** quanto tempo guardar os snapshots; se a virada no app é automática na data oficial ou acionada por cada
usuário; se a garagem arquivada fica visível na aba Garagem ou numa área própria de Hall da Fama.
