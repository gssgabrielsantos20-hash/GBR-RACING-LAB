# ADR 0026 — Temas "Transmissão" (escuro) e "Boletim" (claro) e revisão de ícones (19/11/2026)

**Status:** incorporado ao pacote de homologação; não publicado.

## Decisão
O responsável escolheu, no canvas "GBR Racing Lab — 5 direções visuais", a opção 2 para o modo escuro e a 5 para o claro.

- `gbr-tema-2026.css`, carregado por último. Altera só cores, tipografia, bordas e raios; nenhum layout ou comportamento.
  - **Escuro:** fundo #050607, superfícies #0E1113/#14181B, títulos Barlow Condensed em caixa alta, botão principal branco, menu ativo em ciano, filete ciano nas pistas dos Duelos.
  - **Claro:** fundo #F4F7F8, cartões brancos, tinta #0F2328, destaque #006A6E, Inter, números em JetBrains Mono, botão principal escuro e menu ativo com barra superior.
- **Seletores:** usam `html:not(#t):not(#t2)` para vencer as regras antigas com `!important` sem editar os 23 CSS. As variáveis se chamam `--gt-*`, porque `#dashboard` já usa `--t-*`.
- **Destaque do Início:** mantém a foto, com texto e botões sempre claros.
- **Logo no tema claro:** usa `logo-horizontal-claro-transparente.svg`. O original tem texto branco e sumia no fundo claro.
- **Fontes:** Barlow Condensed, Barlow, Inter e JetBrains Mono foram adicionadas ao link do Google Fonts. Permitidas pela CSP.

## Ícones revisados
Foram revisados os 32 ícones, exceto pilotos, peças e boosts. Cinco foram redesenhados no mesmo traço, em versão escura e clara:

| Ícone | Antes | Agora |
| --- | --- | --- |
| baus | Grade de armário | Baú com tampa e fechadura |
| cambio | Forma de balança ou âncora | Alavanca com padrão de marchas em H |
| classificacao | Grade de jogo da velha | Lista de posições com o 1º destacado |
| duelos | Setas cruzadas, lidas como "aleatório" | Duas setas frente a frente com linha central |
| painel | Quase igual ao de velocidade | Quatro blocos de painel |

## Evidência
- Chrome, Worker do pacote, no celular (Início, Duelos, Pistas e login) e no desktop, nos dois temas.
- `npm test`: 26 de 31, com as mesmas 5 falhas antigas.
- **Limite:** sem rede, as capturas usaram fontes substitutas. O desenho das letras precisa ser conferido na prévia.

## Reversibilidade
Mão dupla. Rollback: remover a linha `gbr-tema-2026.css` do `index.html`, restaurar o link de fontes e os 10 SVG, e rodar `npm run worker:sync`.
