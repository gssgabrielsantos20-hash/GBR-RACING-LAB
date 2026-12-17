# ADR 0030 — Execução da auditoria de 08/12/2026

**Status:** aprovado pelo responsável em 08/12/2026 ("Pode executar tudo"), com os itens grandes adiados e os padrões de produto aceitos.
**Contexto:** auditoria em 4 frentes (melhorar, retirar, otimizar, creator Hutch), relatório validado em 08/12/2026.

## Decisões

1. **Rotação de Duelos como dado.** `ROTATION_PERIODS` em `gbr-intelligence.js` é a fonte única. Fora de qualquer período, o app mostra "Sem rotação cadastrada" e não reaproveita pistas vencidas. As rotações de 23/09 a 03/11 e a S9 de 04–10/11 saíram do código; a rotação de 18/11–01/12 fica como histórico (testes).
2. **Sem foco escondido.** Sem pista, o Montador e os boosts mostram "piloto não definido" em vez de assumir Ultrapassagem ou Largada.
3. **Montador → Meus setups.** Novo botão "Salvar em Meus setups" abre o editor de favorito já preenchido. "Salvar no histórico" continua separado.
4. **Retirada de rotas do Worker.** `tools/sincronizar-worker.mjs --remove=caminho` (só com `--write`; recusa `/`, `index.html`, `sw.js`, manifest). 62 arquivos sem uso saíram do site; o kit de marca foi para `docs/design/gbr-brand-kit/`.
5. **Cache longo seguro (revisa em parte o ADR 0022).** O `--write` reescreve cada `?v=` do `index.html` com os 8 primeiros hex do SHA-256 do arquivo. O Worker só responde `max-age=1 ano, immutable` quando o `?v=` bate com o conteúdo servido; qualquer outro `?v=` continua `no-cache`.
6. **Decodificação do Worker.** Base64 em laço simples (`b64`), no lugar de `Uint8Array.from(atob(),fn)`.
7. **Imagens.** Baús, 4 banners e 6 boosts em WebP; baús com `loading="lazy"`. `tools/otimizar-imagens.py` padroniza as próximas. Hotlinks da AllClash mantidos por decisão do responsável (ver ADR 0015).
8. **Supabase sem mudança de servidor.** A releitura de `gbr_card_images` a cada 2 min só roda se o canal em tempo real cair; a checagem `am_i_academy_admin` para a tela é reaproveitada por 60 s por usuário. Ações administrativas continuam validadas no banco.
9. **Conformidade.** Política de privacidade (`privacidade.html`), aviso legal Hutch/F1 no rodapé, `sitemap.xml`, remoção de textos sobre arquivos extraídos do app e de nomes internos do banco.

## Adiado (próximo pacote)
Refatoração do CSS em camadas, junção de JS/CSS, imagens fora do Worker (`_routes.json`), montagem das abas sob demanda e mover eventos para arquivos JSON.

## Rollback
Restaurar o ZIP `GBR_RACING_LAB_IMPLANTAVEL_08DEZ2026.zip` (último publicado). Nenhuma mudança no Supabase ou no Cloudflare foi feita por este pacote.
