# Relatório — Calendário anunciado de dezembro/2026 e janeiro/2027 (26/11/2026)

**Fonte:** calendário divulgado na comunidade e enviado pelo usuário em 26/11/2026. Os tópicos oficiais ainda não saíram.

## Eventos cadastrados (`events-gp.js`)
| Evento | Datas | Pistas anunciadas |
|---|---|---|
| GP de Abu Dhabi | 02–06/12/2026 | Spielberg (Red Bull), Monza, Zandvoort, Jeddah, Shanghai, Mônaco, Yas Marina |
| Festival of Legends | 09–13/12/2026 | a confirmar |
| The Duelists 2 | 16–20/12/2026 | Spa, Miami, Hungaroring, Yas Marina, Interlagos, Madri (Miami aparece duas vezes na lista: 7 entradas, 6 pistas) |
| Santa’s Forge | 23–27/12/2026 | Barcelona, Baku (Azerbaijão), Silverstone, Melbourne, Spielberg (Red Bull), Marina Bay, Hermanos Rodríguez |
| Evento de Ano-Novo | 30/12/2026–03/01/2027 | Interlagos, Miami, Hungaroring, Yas Marina, Spa, Madri, Las Vegas |

## O que fica a confirmar
- **Não preenchido:** bônus, cartas em destaque, pilotos lendários, edições especiais, tarefas do patrocinador, ordem das corridas, voltas e clima.
- **Recomendação:** com `rulesConfirmed:false`, o site não gera recomendação de setup para esses eventos. Ela só volta quando as regras forem confirmadas.
- **Arte:** como a arte oficial ainda não saiu, usa-se uma arte neutra (`assets/events/evento-anunciado.svg`), sem texto nem marca do jogo.

## Correções feitas junto
- **Datas na virada do ano:** o banner fixava "de 2026" no fim do intervalo. Agora o Ano-Novo mostra "30/12/2026 — 03/01/2027".
- **Banner no modo claro:** o texto sobre a arte do banner ficava escuro, inclusive no do Catar. Agora fica claro nos dois temas.
- **Imagem no Início:** o cartão do evento no Início passou a aceitar imagem `.svg`, ainda restrito à pasta `assets/events/`.

## Verificação
- **Testes:** `npm test` passou 31 de 31, incluindo `calendario-dez-jan-20261126.test.js`, que confere datas e pistas e garante que nada foi inventado.
- **Navegador:** sem erros nos modos escuro e claro.
