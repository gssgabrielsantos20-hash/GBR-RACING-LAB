# ADR 0028 — Modo claro gerado a partir dos CSS antigos

Data: 26/11/2026 · Status: aceito (homologação)

## Contexto
O modo claro publicado em 25/11 tinha texto ciano-neon e branco sobre fundo branco, cartões azul-marinho e boosts cinza ilegíveis. A causa: 21 CSS antigos fixam cores pensadas para o modo escuro, e a camada manual (`gbr-tema-2026.css`) cobria só parte delas. Uma auditoria de contraste (WCAG) encontrou 42 grupos de texto abaixo do mínimo.

## Decisão
- `tools/gerar-tema-claro.mjs` lê os CSS antigos e gera `gbr-tema-claro-gerado.css`. Para cada regra com cor fixa de modo escuro, cria a regra equivalente, válida **só** com `html[data-theme="light"]`:
  - texto claro → texto, texto secundário ou destaque legível, conforme o matiz (ciano da marca → `--gt-acc`; dourado, vermelho e azul → tons escuros);
  - fundo escuro, inclusive gradiente só de cores escuras → superfície clara (`--gt-s1`/`--gt-s2`);
  - borda escura → `--gt-line`.
- Ficam de fora: fotos e banners, botão principal, login, arte de cartas, o PNG exportado e pseudo-elementos (véus sobre fotos).
- O arquivo gerado carrega antes de `gbr-tema-2026.css`, onde ficam os ajustes finos feitos à mão.
- O teste `tema-claro-gerado-20261126` falha se o arquivo gerado estiver desatualizado ou tiver alguma regra que valha fora do modo claro.

## Consequências
- O modo escuro não muda: todas as regras geradas exigem o tema claro.
- Quem alterar um CSS antigo precisa rodar `node tools/gerar-tema-claro.mjs`. O teste lembra disso.

## Rollback
Remover a linha `gbr-tema-claro-gerado.css` do `index.html` e rodar `node tools/sincronizar-worker.mjs --write`.
