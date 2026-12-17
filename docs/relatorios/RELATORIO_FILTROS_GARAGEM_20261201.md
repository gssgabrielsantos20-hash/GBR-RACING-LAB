# Relatório — Filtros da Minha Garagem (01/12/2026)

## Novos filtros
- **Posse:** todas as cartas, só as que tenho ou só as que faltam.
- **Tipo de peça:** asa dianteira, asa traseira, bateria, câmbio, freios, motor ou suspensão. Aparece só em Peças, e as opções vêm das categorias da própria garagem.
- **Série:** lista apenas as séries que existem na garagem.
- **Destaque de evento:** "Só destaques: <evento>" usa o evento em andamento ou o próximo com regras confirmadas, com a mesma regra da Central de Eventos. Com Abu Dhabi, mostra Shockwave, DriveOS e Adrenaline nas peças e as 10 cartas de Verstappen e Lindblad nos pilotos.
- **Ordenar por:** padrão, nome, nível (maior primeiro) ou série (maior primeiro).
- **Contador:** mostra "X de Y cartas", e há um botão "Limpar filtros".
- **Busca sem acento:** "hulken" e "hülken" encontram a mesma carta.

## Garantias
- **Só leitura:** os filtros não alteram a garagem. O teste `garagem-filtros-20261201` confere isso.
- **Raridade e coleção especial:** os filtros que já existiam continuam iguais e se combinam com os novos.

## Correção feita durante o desenvolvimento
- **Lista vazia:** a ordenação padrão esvaziava a lista porque reaproveitava o mesmo array. Foi corrigida antes da entrega, e o teste cobre a regressão.

## Verificação
- **Testes:** `npm test` passou 32 de 32.
- **Navegador:** sem erros, com os filtros testados um a um nos dois temas.
