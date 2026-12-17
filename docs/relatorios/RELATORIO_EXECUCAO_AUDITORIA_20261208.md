# Execução da auditoria — 08/12/2026

Pacote de homologação. **Não publicado**; nada mudou no Supabase nem no Cloudflare. Decisões em `docs/adr/0030-auditoria-execucao-20261208.md`.

## Validação feita
- `npm test`: 34 de 34 testes passaram (testes ajustados: regras estruturais, mega-worker, versões `?v=`, aviso antigo de coleções).
- Navegador (Chromium, 390×844, temas escuro e claro): 0 erros de JavaScript e 0 respostas 4xx/5xx locais.
- Conferido na tela: rotação de Duelos de hoje e de 16/12 ("Sem rotação cadastrada"), Montador sem foco escondido, Pit Wall com grupos "Em andamento e próximos" e "Encerrados", .ics com 4 eventos futuros, Garagem em cartões (0 campos sem rótulo), mapa de baús colorido no tema claro, registro de corrida de evento habilitado, botão Voltar retornando à aba anterior, Central de Eventos sem "Android.zip", "Unity" ou chaves internas.
- Não verificado: iPhone/Safari físico, produção no Cloudflare e o apagamento em cascata da função `delete-account` (citado na política de privacidade).

## O que foi feito

| Área | Itens |
| --- | --- |
| Melhorar (alta) | A1 rotação de Duelos por períodos com aviso honesto; A2 sem padrão "Ultrapassagem"; A3 Pit Wall sem "novembro", .ics só com eventos futuros, botões citados corretamente; A4 Garagem em cartões no celular |
| Melhorar (média) | M1 textos internos; M2 nomes (categorias em PT, menus iguais, eventos pelo nome em PT); M3 seletores ordenados e datas dd/mm; M4 títulos dos painéis do Montador; M5 "Salvar em Meus setups"; M6 baús sem previsão sem posição; M7 cores do mapa no tema claro; M8 corrida de evento GP na Inteligência GBR; M9 pilotos em 1 coluna; M10 Voltar; M11 rótulos e área de toque; M12 avisos atualizados; M13 fonte não repetida no Engenheiro |
| Melhorar (baixa) | B1 manual PDF desatualizado retirado; B2 painel com dado real e sem ajuda duplicada; B3 seletor e concordância de Duelos; B4 imagem de boost quebrada vira ⚡; B5 "hoje" no horário local; B6 regras de código e nome de tabela fora do texto público; B7 versão única (08/12/2026) |
| Retirar | Opção `--remove` no Worker; 62 arquivos sem uso fora do site; 70 regras de CSS mortas; funções `comparisonHTML`, `cardDetails`, `distance`; rotações vencidas; estratégias de Nightmare Fuel; 16 manifests e 17 relatórios e resultados antigos arquivados em `docs/arquivo/2026-11/`; pasta `preview/` removida |
| Otimizar | Baús em WebP lazy (588 KB → 27 KB); 4 banners e 6 boosts em WebP; decodificação do Worker; `?v=` automático + cache longo seguro; releitura do Supabase só como reserva; checagem de admin reaproveitada; fonte JetBrains Mono removida; `npm run entrega`; `tools/otimizar-imagens.py` |
| Creator Hutch | Aviso legal Hutch/F1, política de privacidade, `sitemap.xml`, sem menção a arquivos extraídos do app |

## Mantido por decisão
- Imagens da AllClash continuam por link (hotlink); o responsável vai baixá-las depois.

## Adiado (itens grandes)
CSS em camadas, junção de JS/CSS, imagens fora do Worker, abas montadas sob demanda, eventos em JSON.

## Pendente de você
- Contato público para a política de privacidade (hoje aponta para a administração da academia).
- Fontes: Inter e Barlow continuam; a redução exige revisão visual.

## Adendo 08/12/2026 (noite) — Apoio por Pix
- Botão "♥ Apoie o GBR (Pix)" no rodapé e item "Apoie o GBR" no menu Mais do celular.
- Janela com a chave Pix suporte.gbrracinglab@gmail.com, botão "Copiar chave" e orientação para conferir o nome do recebedor no banco.
- Nenhum pagamento passa pelo app; nenhum dado novo é coletado. Validado em Chromium 390×844, temas escuro e claro: cópia da chave ok, 0 erros.
- Destaque (20h): faixa "Curte o GBR Racing Lab?" no Painel, botão de rodapé em destaque e lembrete automático (a partir da 3ª visita, após 25 s, no máximo a cada 14 dias, com "Não mostrar novamente"). Validado nos dois temas, 0 erros.

## Adendo 08/12/2026 (noite) — Notificações push (ADR 0031)
- Supabase (aplicado): migration `push_notifications_20261208`, Edge Function `send-push` v1. Permissões conferidas por SQL: anon/authenticated sem acesso à chave privada; só o próprio usuário lê suas inscrições.
- Testado: cifra e VAPID (teste automatizado), lógica da função com banco simulado (401 sem login, 403 para não admin, link externo recusado, inscrição 410 removida), handlers do service worker simulados, painel no navegador (Android/desktop, iPhone sem instalar, administrador).
- Não testado daqui: envio real a um aparelho (a rede deste ambiente não alcança o Supabase nem os serviços de push).

## Adendo 11/12/2026 — Boosts com imagem própria
- 52 imagens de boosts baixadas pelo responsável (ZIP de 11/12) convertidas para WebP (1.366 KB → 294 KB) em `assets/boosts/<id>.webp`; com as 6 que já existiam, 58 boosts usam imagem do próprio site.
- Correção: desde 08/12 o app só aceitava imagem local `.png`, então as 6 imagens em WebP voltavam ao link da AllClash; agora aceita `.png` e `.webp`.
- 13 boosts seguem sem imagem (11 com link 404 e 2 sem link). Imagens de pilotos e peças continuam por link da AllClash.
- Validado: 35/35 testes; no navegador, painel de boosts e Central de Eventos com 100% das imagens de boost locais, 0 quebradas.
- 11/12: "Livewire" corrigido para "Livewire Lite" (informado pelo responsável; existem Lite e Plus). Livewire Lite fica sem imagem até chegar uma captura.
- 11/12 (correção): "Livewire" (Sob Tensão) volta ao nome original e ganha a variante "Livewire Lite" (Sob Tensão Lite); imagens de Livewire, Livewire Lite e Heartbreaker (Quebra-corações) recortadas da captura do jogo enviada pelo responsável, com fundo removido. Catálogo visual: 72 boosts, 61 com imagem própria.
- 11/12 (capturas): Rena (Reindeer), Palmeira (Palm), Merlion, Exceção (Eggcepton) e o boost novo Peru recortados das capturas do jogo. Catálogo visual: 73 boosts, 66 com imagem própria; faltam Champion, Confetti, Djinn, Feral, Launch Pad, Schooner e Tune-In.
- 14/12: The Duelists 2 com ordem das corridas, voltas, chuva e temperaturas das capturas do jogo (Classificatória: Spa, Miami, Hungaroring, Abu Dhabi; Abertura e Final: Spa, São Paulo, Miami, Madrid, Hungaroring, Las Vegas, Abu Dhabi, Spa). Hungaroring com 100% de chuva.

## Adendo 16/12/2026 — Rotação de Duelos 16/12–29/12

- Fonte: 11 capturas do F1 Clash enviadas pelo responsável em 16/12/2026 (contador 13d 23h).
- `gbr-intelligence.js`: novo período `DEC2_SERIES_ROTATIONS` (16/12–29/12) em `ROTATION_PERIODS`.
  - S10 Bronze (Curvas): Madrid 6, Zandvoort 8, Austin 6, Suzuka 5.
  - S11 Prata (Unidade de potência): São Paulo 5, Baku 7, Spa 6, Cidade do México 9.
  - S12 Ouro: Suzuka 5 (Curvas), Silverstone 7 (Velocidade), Barcelona 10 (Velocidade), Sakhir/Bahrein (só bandeira; voltas e focos nulos, `pendingCapture`). Correção 16/12: primeira leitura da bandeira apontou Lusail por engano; o responsável confirmou Sakhir.
- Clima nulo em todas (não aparece nas capturas). Sem dicas inventadas.
- `duelContext`/`priorityFor` retornam nulo para pista sem foco confirmado (o Engenheiro de Duelo não monta plano com foco presumido).
- Teste novo: `tests/duelos-rotacao-16dez-20261216.test.js`. Supabase: sem mudanças.
- Sakhir (S12) completada com captura de 16/12 07:57: 8 voltas, Gerenciamento de pneus, Unidade de potência.

## Adendo 16/12/2026 (tarde) — Melhorias inspiradas em AllClash / f1clash-setup / Hutch (4 agentes)

- Recomendações (`gbr-recommendation-engine.js`, `builder-plus.js`, `boosts-plus.js`): "Meus níveis × nível máximo (simulação)", filtro sem Lendários/Edições Especiais, bônus dos Destaques do evento vigente (só com `featuredPercent` explícito e `rulesConfirmed`; sem dupla aplicação), Top 10 de boosts por atributo.
- Garagem (`gbr-optimizer.js/.css` novos, `garage-plus.js`): otimizador pelo inventário (6 montagens + dupla), backup exportar/importar com validação, prévia e confirmação. Decisão a validar pelo PO: perfil "Foco + Qualificação" = média dos perfis existentes.
- Pit (`gbr-pit-estimate.js`, `gbr-race-verdict.js`, `gbr-rain-sim.js/.css` novos): alerta de pit duplo; simulador de chuva por trechos. Secagem, intensidade, intermediário e tempo de fila: não modelados (declarado na UI).
- Eventos (`events-gp.js`): `final:'same-as-opening'` em 7 eventos, saída idêntica (teste de equivalência + 168 renderizações). ADRs 0032 e 0033 (virada de temporada — proposta, sem mudança de schema).
- Integração: index.html registra gbr-rain-sim e gbr-optimizer; Worker sincronizado (4 rotas novas). Supabase: sem mudanças.
