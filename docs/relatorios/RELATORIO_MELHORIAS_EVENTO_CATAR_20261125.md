# Relatório — Melhorias para o Evento do Catar (25/11/2026)

Plano aprovado pelo responsável em 25/11/2026 (briefing em 7 partes). Nada foi publicado no Cloudflare, nada foi enviado ao GitHub e nada foi alterado no Supabase.

## O que mudou

### 1. Verificador da Tarefa do Patrocinador (`events-gp.js`)
- Mostra se a garagem cumpre cada etapa: ✓ "você cumpre" ou ✕ "ainda não cumpre", com o nível que você tem e o nível exigido.
- Dados estruturados do Catar (`stageChecks`), conferidos com as capturas de 23/11:
  - Júnior: Stratos Nv. 4+
  - Competidor: Stratos Nv. 5+
  - Contendor: Barrichello Lendário 2+ / 2+ / 3+
  - Campeão: Schumacher Lendário **ou** The Singularity, 1+ / 1+ / 2+
- A garagem é somente lida. Decisão registrada no ADR 0027.

### 2. Calendário do evento
- Cada corrida mostra o foco de carro e de piloto, pelo mesmo critério usado no Montador da categoria escolhida.
- Corridas com chuva de 100% ganham destaque azul (Silverstone no Catar).
- Eventos encerrados vão para "Eventos encerrados (N)", recolhido. O evento em andamento aparece primeiro.

### 3. Tema nas telas restantes (`gbr-tema-2026.css`)
- Pit Wall, Montador, Garagem e Central de Eventos seguem o tema nos modos escuro e claro.
- Avisos têm um padrão único: faixa âmbar e texto legível.
- **Pit Wall estourava a largura no celular (637 px em tela de 390 px).** Corrigido: as tabelas rolam dentro do próprio quadro.

### 4. Bugs encontrados na revisão
- **Fallback de imagem das cartas bloqueado pela CSP.** O `onerror` inline era recusado pela política de segurança, então a troca para a imagem alternativa não acontecia. Agora usa um listener delegado (`card-art.js`) e a CSP continua sem `unsafe-inline`.
- **Pit Wall com texto desatualizado.** O "Engenheiro de GP" dizia "temperaturas de São Paulo" para qualquer evento. Agora usa o nome do evento selecionado (`gbr-pit-wall.js`).

## Verificação (3 revisões)
1. `npm test`: 29 de 29 testes passaram, incluindo o novo `patrocinador-verificador-20261125.test.js`. O Worker tem 209 rotas, nenhuma divergente.
2. Navegador simulando celular (390 px), modos escuro e claro, 9 abas: nenhum erro de JavaScript, nenhuma violação de CSP e nenhuma tela mais larga que a viewport.
3. Dados do Catar conferidos com as capturas; o teste confirma também que a garagem não é alterada.

## Limitações
- O foco por corrida vem da tabela de séries do Montador. Para as categorias não há rotação oficial capturada, então o foco é o mesmo que o Montador já usava.
- O teste em iPhone/Safari real não foi feito.
- Só o Catar tem `stageChecks`. Eventos futuros precisam desse cadastro.

## Rollback
Restaurar do pacote anterior (`GBR_RACING_LAB_CATAR_23NOV2026.zip`) os arquivos `events-gp.js`, `card-art.js`, `gbr-pit-wall.js`, `gbr-tema-2026.css` e `index.html`. Depois rodar `node tools/sincronizar-worker.mjs --write`.
