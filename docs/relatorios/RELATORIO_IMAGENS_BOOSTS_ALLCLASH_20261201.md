# Relatório — Imagens de boosts no AllClash (01/12/2026)

**Como foi feito:** a busca rodou pelo Chrome do usuário, que estava conectado. Foram lidas as páginas de guias do AllClash (Séries 1, 5, 10 e 12, GPs de Abu Dhabi, Catar e Las Vegas) e cada arquivo `f1booster-*.png` foi conferido diretamente no servidor.

## Resultado
- **Imagens que já usávamos:** as 50 continuam disponíveis, nenhuma quebrou.
- **Novas:**
  - **Crown:** antes dava 404, agora existe;
  - **Livewire Plus:** bônus do Festival of Legends;
  - **Glamour**;
  - **Nuke Boost**.
  
  Livewire Plus, Glamour e Nuke Boost não estavam na planilha do usuário e entram com `outsideWorkbook:true`.
- **Ainda sem imagem no próprio AllClash:** Champion, Confetti, Djinn, Eggcepton, Feral, Ghoulfuel, Heartbreaker, Launch Pad, Livewire, Merlion, Palm, Reindeer, Schooner e Tune-In. O AllClash mostra só a inicial do nome no lugar da imagem. Palm é o bônus do GP de Abu Dhabi.

## Política mantida (ADR 0015)
- **Referência externa:** as imagens continuam como link para o AllClash, sem cópia para o pacote nem para o Supabase.
- **Permissão:** `imageReferencePermission:not_verified` continua em todas as referências.

## Verificação
- **Testes:** `npm test` passou 32 de 32. Os testes de catálogo agora contam 68 itens visuais (65 da planilha + 3) e 54 com imagem.

## Complemento (mesma data): busca na biblioteca de mídia do AllClash
- **Testes por nome:** o padrão `wp-content/uploads/AAAA/MM/f1booster-<nome>.png` foi testado com variações de grafia e de mês. A busca foi interrompida para não sobrecarregar o site.
- **Biblioteca de mídia:** a consulta à API pública de mídia do WordPress (`/wp-json/wp/v2/media?search=f1booster`) lista 59 imagens `f1booster-*`.
- **Ghoulfuel:** existe como `f1booster-ghoulfuel-copy.png`, com nome fora do padrão, e foi adicionado.
- **Novos fora da planilha:** Mushroom, Nightmare Fuel e Tango.
- **Inexistentes no AllClash:** Champion, Confetti, Djinn, Eggcepton, Feral, Heartbreaker, Launch Pad, Livewire, Merlion, Palm, Reindeer, Schooner e Tune-In não estão na biblioteca de mídia.
- **Totais:** 71 boosts no catálogo visual, 58 com imagem e 13 sem.
- **Testes:** `npm test` passou 32 de 32.

## Correção: imagens de boosts na Central de Eventos GP
- **Causa:** `gpBoostRecommendationsHtml` (`events-gp.js`) só aceitava o arquivo local `assets/boosts/*.png`. Por isso apenas os 6 boosts locais tinham imagem; Butterfly, Pretzel, Eclipse, Dragon, Surf e os demais apareciam com ⚡.
- **Correção:** o painel passou a usar `GBRCardArt.getImage`, a mesma fonte do resto do site. A ordem é: arquivo local, Biblioteca Visual (Supabase) e referência publicada. Se não houver nada, volta para o arquivo local.
- **Verificação:**
  - navegador: Abu Dhabi, Festival, Duelists 2, Catar e Las Vegas percorridos em todas as categorias e corridas; todos os boosts recomendados saíram com imagem;
  - `npm test`: 33 de 33, com o novo `gp-boost-imagens-20261201`.

## Supabase (autorizado pelo usuário em 01/12/2026)
- `gbr_card_images`: Confetti, Djinn, Eggcepton, Feral e Launch Pad tiveram o link do emoji do Discord trocado de `size=32` para `size=128`. Só o tamanho mudou; nenhum outro registro foi alterado.
