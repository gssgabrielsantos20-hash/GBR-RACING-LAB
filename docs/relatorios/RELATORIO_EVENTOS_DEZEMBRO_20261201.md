# Relatório — Festival of Legends e The Duelists 2 (01/12/2026)

**Fonte:** anúncios oficiais da Hutch (texto e cartazes) e tabelas de tarefas, enviados pelo usuário em 01/12/2026.

## Festival of Legends (09–13/12)
- **Regras:** bônus Livewire Plus; lendários permitidos; edições especiais permitidas; +10% nos destaques.
- **Destaques:** Fittipaldi, Senna, Massa e Barrichello (lendários); Overdrive (motor), Energy Reserve (bateria) e Laminar (asa dianteira).
- **Pistas:** Austin (Américas), Melbourne, Silverstone, Barcelona, Sakhir (Bahrein), Montreal (Villeneuve) e Suzuka.
- **Tarefas (pontos de corrida):**
  - Júnior: Laminar 4+ (+3);
  - Competidor: Laminar 5+ (+4);
  - Contendor: Barrichello Lendário 2/2/3+ (+5);
  - Campeão: Senna Lendário 3/3/4+ **ou** Fittipaldi Lendário 1/1/2+ (+6).

## The Duelists 2 (16–20/12)
- **Regras:** bônus Frost; lendários não permitidos; edições especiais permitidas; +10% nos destaques.
- **Destaques:** Lawson e Hülkenberg (todas as raridades + Signature Collection); Thunderbolt (bateria), Flashpoint (asa dianteira) e Jumpstart (suspensão).
- **Pistas:** Spa, Miami, Hungaroring, Yas Marina, Interlagos, Las Vegas e Madri. O anúncio oficial corrige o Miami repetido do calendário da comunidade.
- **Tarefas (moedas):**
  - Júnior: Jumpstart 4+ (+3.000);
  - Competidor: Lawson Comum 6+ na Classificatória, Hülkenberg Comum 6+ na Abertura, qualquer um dos dois na Final (+40.000);
  - Contendor: Lawson Épico 4+ na Classificatória, Hülkenberg Raro 4+ na Abertura, Lawson Épico 5+ ou Hülkenberg Raro 5+ na Final (+500.000);
  - Campeão: Lawson ou Hülkenberg Signature 1/1/2+ (+3.500.000).

## Catálogo
- **Hülkenberg Signature Collection:** entrou no grupo verde, com a evidência do cartaz oficial e arte local recortada do cartaz. A garagem passa a ter 24 edições especiais.

## O que não foi inventado
- **Corridas:** a ordem, as voltas e o clima ainda não foram divulgados e não foram cadastrados.
- **Nomes das tarefas:** não aparecem nas tabelas. O site mostra "Tarefa Júnior/Competidor/Contendor/Campeão".

## Verificação
- **Testes:** `npm test` passou 31 de 31.
- **Worker:** 216 rotas, nenhuma divergente.
- **Navegador:** sem erros nos dois temas.
- **Verificador de tarefas:** Senna Lendário Nv. 3 cumpre Classificatória e Abertura do Festival e não cumpre a Final (pede 4+). Lawson Comum Nv. 6 cumpre a Classificatória do Competidor no Duelists 2, mas não a Abertura, que pede Hülkenberg.

## Atualização 07/12/2026: Festival das Lendas com as capturas do jogo
- **Corridas:**
  - Classificatória (4): Austin 6, Melbourne 9, Silverstone 8 (chuva 100%), Barcelona 10.
  - Abertura e Final (8, mesma ordem): Austin 6, Suzuka 7, Melbourne 9, Sakhir 8, Silverstone 8 (chuva 100%), Montreal 8, Barcelona 10, Austin 6.
  - Temperaturas transcritas por corrida.
- **Tarefas:** os nomes oficiais (Linha de Corrida, Desempenho Delta, Pico Apex, Limite Absoluto) foram confirmados. Requisitos e bônus batem com a tabela de 01/12.
- **Datas:** o jogo mostra 09–14/12 em horário do servidor; as etapas seguem a regra geral (09–11, 12 e 13/12).
- **Verificação:** `npm test` passou 34 de 34; navegador sem erros nos dois temas.

## Atualização 08/12/2026: Santa's Forge e Evento de Ano-Novo (anúncios oficiais)
- **Santa's Forge (23–27/12):**
  - Regras: bônus Christmas; lendários não permitidos; edições especiais permitidas.
  - Destaques (+10%): Russell em todas as raridades + Signature; Eco Cell+, Impact e Flow Logic.
  - Tarefas (pontos de corrida):
    - Júnior: Flow Logic 2/3/3+ (+3);
    - Competidor: Russell Comum 3/4/4+ (+4);
    - Contendor: Russell Raro 2/3/3+ (+5);
    - Campeão: Russell Signature 1/1/2+ (+6).
- **Ano-Novo (30/12–03/01):**
  - Regras: bônus Firework; lendários não permitidos; edições especiais permitidas.
  - Destaques (+10%): Norris em todas as raridades + Signature; Flex XXL e Leading Edge (asas dianteiras) e Flow 2K.
  - Tarefas (troféus do Pit Pass):
    - Júnior: Flow 2K 5+ (+2);
    - Competidor: Norris Comum 5+ (+3);
    - Contendor: Norris Raro 5+ (+4);
    - Campeão: Norris Signature **ou** Flex XXL 1/1/2+ (+5).
- **Catálogo:** Russell e Norris Signature Collection entraram no grupo verde, com arte local recortada dos cartazes oficiais. A garagem passa a ter 26 edições especiais.
- **Ainda não divulgados:** ordem das corridas, voltas, clima e nomes das tarefas.
- **Verificação:**
  - `npm test`: 34 de 34;
  - Worker: 220 rotas, nenhuma divergente;
  - navegador sem erros nos dois temas;
  - verificador testado com Russell Signature Nv. 1 (cumpre Classificatória e Abertura, não a Final) e com Flex XXL Nv. 2 (cumpre as três etapas do Ano-Novo).
