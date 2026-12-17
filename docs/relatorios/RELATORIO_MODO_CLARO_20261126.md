# Relatório — Correção do modo claro (26/11/2026)

## Diagnóstico
A versão publicada (`gbr-tema-2026.css?v=20261125tema3`) foi conferida no HTML do site ao vivo. Uma auditoria de contraste WCAG nas 11 telas do modo claro encontrou **42 grupos de texto ilegíveis**, por exemplo:
- "⚡ Turquia" e "Minha garagem" brancos sobre branco;
- textos de destaque em ciano-neon sobre branco (contraste de 1,4 a 1,6);
- cartões de bônus do evento em azul-marinho;
- cartões de boost cinza com texto claro;
- aviso de origem dos eventos escuro, com texto apagado.

## Correção
1. **Gerador do modo claro:** `tools/gerar-tema-claro.mjs` produz `gbr-tema-claro-gerado.css`, com 605 regras a partir de 21 CSS antigos. Detalhes no ADR 0028.
2. **Ajustes finos:** feitos à mão em `gbr-tema-2026.css` para os botões de etapa, o cabeçalho do Pit Wall, os cartões de boost e os números das equipes.
3. **Menu inferior no escuro:** o item ativo ainda aparecia preenchido de ciano quando marcado por `aria-current`. Agora usa a barra superior, como os outros.
4. **Pit Wall:** o "Engenheiro de GP" abria no São Paulo, que já terminou. Agora abre o evento em andamento (Catar); se não houver, o próximo; se não houver, o mais recente.
5. **Rodapé:** ganhou margem lateral.

## Verificação
- **Auditoria de contraste:** modo claro de 42 para 0 grupos reprováveis (resta um falso positivo, os números "01–04", escurecidos por filtro que a auditoria não mede). Modo escuro com 0.
- **Testes:** `npm test` passou 30 de 30, incluindo o novo `tema-claro-gerado-20261126.test.js`.
- **Worker:** 210 rotas, nenhuma divergente (entrou a rota nova `gbr-tema-claro-gerado.css`).
- **Teste no iPhone/Safari real:** não feito.

## Rollback
Restaurar do pacote `GBR_RACING_LAB_MELHORIAS_25NOV2026.zip` os arquivos `index.html`, `gbr-tema-2026.css` e `gbr-pit-wall.js`. Depois rodar `node tools/sincronizar-worker.mjs --write`.
