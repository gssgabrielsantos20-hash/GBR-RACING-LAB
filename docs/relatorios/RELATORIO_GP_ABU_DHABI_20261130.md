# Relatório — GP de Abu Dhabi (30/11/2026)

**Fonte:** 6 capturas do F1 Clash enviadas pelo usuário em 30/11/2026.

## Etapas e corridas
- **Datas:** o jogo mostra 02–07/12, em horário do servidor. As etapas seguem a regra geral confirmada pelo responsável:
  - Qualificação: 02–04/12;
  - Abertura: 05/12;
  - Final: 06/12.
- **Qualificação (4 corridas):** Abu Dhabi 8, Shanghai 7, Zandvoort 8 (chuva 100%), Spielberg 10.
- **Abertura e Final (8 corridas, mesma ordem):** Abu Dhabi 8, Mônaco 7, Shanghai 7, Jeddah 8, Zandvoort 8 (chuva 100%), Monza 9, Spielberg 10, Abu Dhabi 8.
- **Temperaturas:** transcritas por corrida.

## Tarefas do Patrocinador (bônus em troféus)
| Categoria | Tarefa | Requisito | Bônus por etapa |
|---|---|---|---|
| Júnior | Linha de Corrida | A. Lindblad Nv. 4+ | +2 troféus |
| Competidor | Desempenho Delta | A. Lindblad Nv. 3+ | +3 troféus |
| Contendor | Pico Apex | A. Lindblad Nv. 3+ | +4 troféus |
| Campeão | Limite Absoluto | M. Verstappen Nv. 1+ (Final 2+) | +5 troféus |

**Verificação automática desligada.** Cada categoria mostra uma arte diferente da carta, e as capturas não informam a raridade. O Verstappen com assinatura também não existe no catálogo. Para não comparar com a carta errada, a verificação com a garagem fica desligada até a versão ser confirmada.

## Ainda a confirmar
- **Regras do evento:** bônus do evento, cartas em destaque e regras para pilotos lendários e edições especiais. Por isso o evento segue com `rulesConfirmed:false` e o site não gera recomendação de setup.
- **Arte do banner:** recortada da captura do jogo (`assets/events/abu-dhabi-gp-2026.webp`).

## Verificação
- **Testes:** `npm test` passou 31 de 31. O teste do calendário agora confere a ordem, as voltas, a chuva e as tarefas de Abu Dhabi.
- **Navegador:** sem erros nos modos escuro e claro.

## Atualização 30/11/2026 (anúncio oficial e tabela de tarefas)
- **Regras confirmadas:** bônus do evento **Palm**; pilotos lendários **não permitidos**; edições especiais **permitidas**; +10% nos ativos destacados. Com isso, `rulesConfirmed:true` e o site passa a gerar a recomendação de setup.
- **Destaques (+10%):**
  - Verstappen: todas as raridades + Signature Collection;
  - Lindblad: todas as raridades + edições especiais (Paddock, Paddock Turbo, Signature);
  - peças: Adrenaline (bateria), DriveOS (motor), Shockwave (suspensão).
- **Tarefas:** a raridade de cada carta veio da tabela oficial:
  - Júnior: Lindblad Comum 4+;
  - Competidor: Lindblad Raro 3+;
  - Contendor: Lindblad Escolhas do Paddock 3+;
  - Campeão: Verstappen Signature 1+/1+/2+.
  
  A verificação "você cumpre" está ligada.
- **Catálogo:** Lindblad Signature Collection entrou no grupo verde, com a evidência do cartaz oficial e arte local recortada do cartaz. A garagem passa a ter 23 edições especiais.
- **Banner:** agora usa o cartaz oficial.
- **Verificação:**
  - `npm test` passou 31 de 31;
  - o Worker tem 213 rotas, nenhuma divergente;
  - navegador sem erros nos dois temas;
  - verificador testado com Verstappen Signature Nv. 1: cumpre Classificatória e Abertura, não cumpre a Final (pede 2+).
