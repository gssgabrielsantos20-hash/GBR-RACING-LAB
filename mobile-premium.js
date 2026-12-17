/* GBR Racing Lab — Mobile Premium 4.0. UI navigation + contextual Help/FAQ. No data writes. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const support={
 dashboard:{title:'Início · como usar',intro:'Acompanhe sua garagem, os atalhos e os eventos. A aparência escura é a única disponível nesta versão.',steps:['Entre com sua conta ou use a demonstração local para conhecer o aplicativo.','Abra Minha garagem para registrar suas cartas e seus níveis reais.','Selecione Pistas, Montador, Duelos ou Baús. Em Mais, encontre Garagem e Equipes.']},
 event:{title:'Pistas · como usar',intro:'Consulte as prioridades orientativas dos circuitos, o desenho da pista e prepare estratégias usando os dados reais da sua corrida.',steps:['Escolha uma pista pela busca e selecione a série em que está jogando.','Confira as prioridades de carro e piloto e os traçados. Algumas informações são orientativas; confirme no jogo.','Informe as voltas da corrida e o desgaste real dos pneus para comparar os planos de box.']},
 builder:{title:'Montador · como usar',intro:'O Montador Completo combina peças, dois pilotos e recomendações de boosts conforme o circuito selecionado.',steps:['Marque as peças e os pilotos que realmente possui em Minha garagem.','Escolha a pista e a série ou mantenha um perfil de carro manual. A dupla de pilotos pode ser automática ou escolhida por você.','Calcule e confira o resultado. Salve o setup para consultar depois ou exporte o PNG para compartilhar.']},
 favorites:{title:'Meus setups · como usar',intro:'Guarde até oito composições pessoais do carro e da dupla de pilotos, mesmo misturando séries.',steps:['Em Minha garagem, marque as peças e os pilotos que possui.','Abra Mais > Meus setups e crie um favorito, escolhendo seis peças, bateria opcional e dois pilotos diferentes.','Dê um nome, registre a pista e suas observações. Use Ver setup, Editar ou PNG para consultar depois. Espere a sincronização antes de mudar de aparelho.']},
 duel:{title:'Duelos · como usar',intro:'Compare cartas permitidas na série e use o Engenheiro de Duelos nas pistas da rotação cadastrada.',steps:['Cadastre na garagem pelo menos dois pilotos de identidades diferentes e todas as peças que possui.','Abra Duelos e escolha a série. Selecione a pista e as prioridades.','Para a rotação ativa das séries 10 a 12, abra também Biblioteca de Pistas > Engenheiro de Duelos para consultar voltas, clima cadastrado e plano condicional.','Confira pneus, condições e boosters reais no jogo. Dados de GP não são reutilizados automaticamente como se fossem Duelo.']},
 chests:{title:'Baús · como usar',intro:'Controle a sequência de 240 posições. O app não lê automaticamente as vitórias do F1 Clash; você registra o progresso.',steps:['Selecione sua série e informe as vitórias totais e as vitórias de GP. Apenas vitórias de duelo avançam a sequência.','Use +1 Duelo após vencer ou ajuste a posição se já souber qual baú recebeu.','No Localizador, marque os baús anteriores para identificar possíveis posições. Confira e confirme antes de corrigir.']},
 garage:{title:'Garagem · como usar',intro:'A garagem é individual. O cadastro por print permite criar pilotos e peças sem alterar a tabela tradicional.',steps:['Toque em Importar print e selecione o tipo de carta, ou use a detecção automática.','Confira a leitura e corrija nome, raridade, nível, série e atributos antes de salvar. Lendário e Edição especial estão disponíveis.','As cartas permanecem na tabela padrão. Confira o estado de sincronização antes de trocar de aparelho.']},
 academy:{title:'Equipes · como usar',intro:'Seu convite de membro serve apenas ao ingresso. A equipe e o papel administrativo são controlados separadamente no banco.',steps:['Crie sua conta com e-mail e senha e confirme o e-mail, se solicitado. Para entrar na academia, informe seu nome no F1 Clash e o convite recebido da administração por canal privado.','A equipe é definida pelo convite. A seleção de equipe não é necessária e não altera permissões.','Não compartilhe convites nem senhas publicamente. O convite não concede papel administrativo.','Sua garagem e seus setups continuam individuais, mesmo que outros pilotos pertençam à mesma equipe.']},
 login:{title:'Conta · como usar',intro:'Entre ou crie sua conta no GBR Racing Lab. Não informe sua senha a outros pilotos ou administradores.',steps:['Para criar uma conta, use um e-mail seu e defina uma senha segura.','Se esqueceu a senha, toque em Esqueci minha senha para receber o link por e-mail.','Após entrar, verifique o status de sincronização. Para testar sem conta, escolha Demonstração local (não sincroniza).']}
};
support.notices={title:'Central de Avisos · como usar',intro:'Veja comunicados e notícias da academia. Administradores podem publicar, editar e fixar mensagens.',steps:['Abra Avisos no menu principal ou em Mais no celular (iOS ou Android).','Filtre por Atualização, Academia, Evento GP, Manutenção ou Dica.','Marque as mensagens lidas. Se você for administrador, toque em Publicar aviso para cadastrar notícias e comunicados.','Os avisos do sistema acompanham o aplicativo. Comunicados compartilhados da academia dependem de login e das permissões de administrador; a demonstração guarda somente seus próprios rascunhos locais.']};
support.raceLearning={title:'Inteligência GBR · como usar',intro:'Registre corridas do F1 Clash para comparar carros, quatro pilotos e estratégias de pneus. O parecer usa seu próprio histórico e não comprova a causa da vitória ou derrota.',steps:['Abra Mais > Inteligência GBR. Escolha série, pista, vitória ou derrota, condição observada e duelo de série ou evento semanal. Se desejar, vincule um setup salvo.','Anexe o print dos carros e o dos pilotos. O OCR começa a leitura no navegador; toque em Reler prints (assistido) se necessário. Você também pode digitar ou corrigir os valores manualmente.','Confira os seis indicadores dos carros (velocidade, curvas, potência, qualificação, tempo médio de pit stop e modo de ultrapassagem). Valores aproximados de pit stop dependem das peças identificadas e aparecem como estimativas.','Revise os quatro pilotos: nome, raridade, série quando conhecida, nível e cinco atributos — ultrapassagem, defesa, qualificação, início de corrida e gerenciamento de pneus. Correspondências pelo catálogo, como a do Fangio, são sugestões e devem ser conferidas.','Informe a quantidade real de voltas e o composto inicial de cada piloto. Para até três paradas, registre o fim da volta e o novo composto; revise a simulação antes de salvar.','Toque em Salvar corrida revisada. No histórico, consulte as comparações e o parecer da Inteligência GBR. Se houver um atributo suspeito em corrida anterior, use a correção assistida. Registre mais corridas comparáveis para melhorar a amostra.']};
support['gp-events']={title:'Eventos de GP · como usar',intro:'O Engenheiro Pré-GP cruza a categoria, a corrida, as regras do evento e sua garagem. O texto bruto do GP não é exibido aos jogadores.',steps:['Abra Pistas > Eventos de GP e selecione o evento pelo cartaz.','Escolha Júnior (séries 1–3), Competidor (1–6), Contendor (1–9) ou Campeão (1–12).','Selecione Classificação ou Abertura/Final, quando disponível, e toque na corrida desejada: a mesma pista pode aparecer em duas rodadas.','Veja voltas e chuva cadastradas, carro, dupla elegível, bônus +10%, gestão de pneus/boxes, potência, Overtake Mode e prioridades de reforços.','Confira as limitações antes de seguir um plano. Durabilidade e disponibilidade dos Boosts dependem da sua garagem; exporte o PNG para consultar a composição.']};
const faq=[
 {areas:['gp-events'],q:'Como funcionam os +10% dos eventos?',a:'O GBR aplica uma simulação de +10% aos atributos-base das cartas destacadas durante o cálculo e não modifica seus dados no Supabase. O pit stop não é tratado como atributo aumentado.'},
 {areas:['gp-events'],q:'Por que um piloto lendário não aparece no GP dos Estados Unidos?',a:'O GP dos Estados Unidos não permite pilotos Lendários. Edições Especiais são permitidas, mas cartas acima do limite da categoria ficam de fora.'},
 {areas:['gp-events'],q:'As sete pistas indicam a ordem das corridas?',a:'Não necessariamente. O calendário detalhado pode distinguir Classificação (4 provas) de Abertura/Final (8 provas, com pista repetida). O GBR mostra a ordem, voltas e chuva quando esses dados estiverem cadastrados e verificados; confirme sempre no jogo.'},
 {areas:['gp-events'],q:'O que significa Eagle no GP dos Estados Unidos?',a:'Eagle é o reforço anunciado para o GP. A inteligência mostra prioridades de efeitos, mas não presume seu estoque ou ganho numérico; confirme no jogo.'},
 {areas:['gp-events','duel'],q:'Como interpretar o Engenheiro de Corrida GBR?',a:'Ele combina prioridades da pista, cartas da sua garagem, categoria e dados disponíveis. Em GPs, as regras e bônus são exclusivos do evento; em Duelos, usa a rotação da série. Os avisos indicam dados estimados ou incompletos.'},
 {areas:['gp-events'],q:'As voltas e o clima são iguais em todas as dificuldades?',a:'No GP dos Estados Unidos de 2026, o calendário cadastrado apresenta números por rodada; as quatro categorias usam cartas de séries máximas distintas. Confirme o calendário no jogo caso o evento seja atualizado.'},

 {areas:['chests'],q:'Como descobrir minha posição na sequência de baús?',a:'Abra Baús > Localizador. Registre os tipos de baús recebidos na ordem correta, examine as posições possíveis e confirme somente quando estiver seguro. Também é possível ajustar a posição manualmente.'},
 {areas:['chests'],q:'As vitórias de GP avançam a sequência?',a:'Não. O progresso de baús usa as vitórias de duelo. Informe o total de vitórias e as vitórias de GP separadamente, para descontá-las do avanço.'},
 {areas:['chests'],q:'A sequência de baús vale para todas as séries?',a:'A sequência compartilhada pela academia foi conferida na Série 12. Outras séries podem ter alterações; antes de confiar nas previsões, confirme a sequência exibida no seu jogo.'},
 {areas:['chests'],q:'Como corrigir uma vitória registrada por engano?',a:'Use as ferramentas de correção ou desfazer disponíveis em Baús e confira o histórico. Para calibrar, use Sei em qual baú estou. As alterações devem ser sincronizadas com sua conta.'},
 {areas:['chests'],q:'As imagens dos baús são oficiais?',a:'O GBR preserva as imagens originais de baús fornecidas na atualização anterior: Verde, Dourado, Platina e Lendário. O novo design muda apenas os cards e espaçamentos.'},
 {areas:['event'],q:'Os desenhos das pistas são iguais aos traçados do jogo?',a:'A biblioteca apresenta 24 circuitos com traçados vetoriais e referências da academia. Prioridades, voltas e disponibilidade podem variar conforme a série, evento e atualização do F1 Clash.'},
 {areas:['event','duel','gp-events'],q:'Por que ainda preciso confirmar o desgaste dos pneus?',a:'A quantidade de voltas e o clima podem ser cadastrados pelo evento ou rotação, mas o desgaste por piloto e composto depende da situação real. Sem durabilidade suficiente, o GBR não inventa uma parada ou stint.'},
 {areas:['builder','event','duel'],q:'Como montar o melhor setup?',a:'Primeiro marque na garagem as peças e pilotos que realmente possui, com níveis e atributos corretos. Depois selecione a série e o perfil desejado. As sugestões são cálculos de comparação e não garantem vitória.'},
 {areas:['notices'],q:'O GBR envia notificações push automáticas no iOS ou Android?',a:'Não. A Central de Avisos funciona dentro do aplicativo; notificações push automáticas não foram validadas no iOS nem no Android. Publicações reais exigem a tabela protegida no Supabase.'},
 {areas:['garage'],q:'Como excluir uma carta duplicada?',a:'Use a ação Excluir ao lado da carta na Minha garagem. Revise a confirmação; a exclusão será salva apenas na sua conta e impede que versões antigas do catálogo recriem a carta.'},
 {areas:['garage'],q:'Posso importar um piloto ou uma peça por print?',a:'Sim. Em Minha garagem, toque em Importar print. O reconhecimento do texto da imagem ocorre no navegador quando o serviço de leitura está disponível. Revise sempre todos os atributos antes de salvar; se a leitura falhar, use a criação manual.'},
 {areas:['garage'],q:'Os pilotos antigos mudam para cards com fotos?',a:'Não. Os dados e a visualização padrão continuam como antes. O print aparece apenas na revisão da importação e não é enviado junto com os dados da garagem.'},
 {areas:['garage','builder'],q:'Como cadastrar Lendário ou Edição especial?',a:'Abra Importar print ou a edição da carta. Selecione Lendário ou Edição especial na raridade. Insira os atributos exatos que aparecem no jogo; essas cartas não fazem parte de todas as tabelas de referência.'},
 {areas:['builder'],q:'Como exportar meu setup como PNG?',a:'Abra o Montador, escolha a pista e os pilotos e calcule a composição. Toque em Exportar PNG. No celular (iOS ou Android), use Compartilhar ou Salvar imagem quando disponível; no PC, baixe o arquivo PNG.'},
 {areas:['event','builder'],q:'As recomendações de boosts indicam um item oficial?',a:'Não necessariamente. O GBR mostra efeitos estratégicos sugeridos para o carro, piloto e pneus. Confira quais boosts reais estão disponíveis na sua coleção antes de usar.'},
 {areas:['garage','builder'],q:'Como preencher os atributos de uma carta?',a:'Ao selecionar o nível de uma carta com referência disponível, o GBR preenche os atributos. Se a referência não existir, insira os valores mostrados no seu jogo e confira antes de salvar.'},
 {areas:['academy'],q:'Quem define minha equipe?',a:'Sua equipe é atribuída pelo código de ingresso: código 1 para a Equipe 1; código 2 para a Equipe 2. Digitar um código novo não transfere quem já possui equipe.'},
 {areas:['academy','login'],q:'Qual código devo usar para entrar na academia?',a:'Use somente o convite que a administração enviou a você por canal privado. Ele já define a sua equipe. Não divulgue convites.'},
 {areas:['academy'],q:'Como gerar ou trocar o convite de membros?',a:'O código de membros (id 2) é cadastrado e administrado diretamente no Supabase. A geração automática pelo aplicativo permanece indisponível. Distribua o código por canal privado; nunca o publique no manual.'},
 {areas:['academy'],q:'O convite de membros me torna administrador?',a:'Não. Um convite não atribui permissões administrativas. A Equipe 1 é preservada, novos membros deverão ficar na Equipe 2; qualquer mudança posterior exige autorização no servidor.'},
 {areas:['login'],q:'Como recuperar meu acesso?',a:'Use Esqueci minha senha na tela de entrada. Informe seu e-mail e abra o link de recuperação enviado. Verifique também a pasta de spam.'},
 {areas:['login','garage','chests'],q:'Meus dados sincronizam no iOS, Android e computador?',a:'Sim, quando ambos usam a mesma conta e o salvamento na nuvem é concluído. Espere o indicador de sincronização antes de abrir ou alterar dados em outro aparelho. A demonstração local não sincroniza.'},
 {areas:['login','dashboard'],q:'Como instalar o GBR Racing Lab no iOS ou Android?',a:'No iOS: abra no Safari, toque em Compartilhar e depois Adicionar à Tela de Início. No Android: abra no Chrome e procure Instalar app ou Adicionar à tela inicial no menu. Os nomes variam por navegador e versão.'},
 {areas:['dashboard','login'],q:'Como alterar meu nome no aplicativo?',a:'Abra Mais > Equipes e atualize o nome do jogador no perfil. Isso não altera o seu e-mail de login nem as cartas da garagem.'},
 {areas:['favorites'],q:'Posso salvar cartas de séries diferentes?',a:'Sim. Os favoritos não aplicam restrição de série: escolha qualquer peça e piloto que marcou como seu. Os valores ficam registrados como estavam no momento em que salvou.'},
 {areas:['favorites'],q:'Meus favoritos são visíveis para toda a academia?',a:'Não. Eles ficam dentro da garagem pessoal da sua conta e seguem as mesmas regras de sincronização e privacidade. O modo demonstração não sincroniza.'},
 {areas:['raceLearning'],q:'Por que Fangio ou outro piloto aparece como sugestão?',a:'Quando o OCR não consegue ler o nome, o app pode comparar os quatro atributos reconhecidos com cartas de referência do mesmo nível. Uma correspondência única é apenas uma sugestão: confira nome, raridade, nível, série e atributos antes de salvar.'},
 {areas:['raceLearning'],q:'Por que o tempo de pit stop aparece com ≈?',a:'O símbolo ≈ indica cálculo aproximado pelas sete peças identificadas e seus níveis, não leitura exata do jogo. Se o print mostrar o tempo real, insira ou confirme esse valor manualmente; a correção deixa de ser estimativa.'},
 {areas:['raceLearning'],q:'Por que Gerenciamento de pneus ficou sem valor?',a:'A linha pode ficar ilegível no print. Use Reler prints (assistido) ou informe os quatro números manualmente, conferindo a ordem Você 1, Você 2, Rival 1 e Rival 2. Sugestões do catálogo não são leituras confirmadas.'},
 {areas:['raceLearning'],q:'O parecer informa por que ganhei ou perdi?',a:'Não. Ele apresenta observações, diferenças, hipóteses e pontos de atenção usando os registros revisados. Uma única vitória ou derrota não prova que velocidade, pneus ou uma peça causou o resultado.'},
 {areas:['raceLearning'],q:'Como registrar paradas e pneus?',a:'Informe a quantidade real de voltas, o pneu inicial de cada piloto e até três pit stops por piloto. Em cada parada, a volta escolhida é a volta ao final da qual acontece a troca; o novo pneu começa na volta seguinte.'},
 {areas:['raceLearning'],q:'Minhas análises de corrida ficam visíveis para outros?',a:'A Inteligência GBR trabalha com registros da sua garagem pessoal. Não compartilha automaticamente imagens, setups ou histórico de corrida com os demais integrantes. Confira o indicador de sincronização antes de trocar de dispositivo.'},
 {areas:['favorites'],q:'Posso importar meus setups por print?',a:'Sim. Em Mais > Meus setups, use Importar prints, revise as sugestões de seis peças obrigatórias, bateria opcional e dois pilotos, e só então salve no editor. Uma imagem ilegível não vira seleção automática confirmada.'},
 {areas:['garage'],q:'Como atualizar fotos de pilotos e peças?',a:'Abra Minha garagem > Biblioteca Visual da Academia. As imagens podem ser consultadas no site; a edição compartilhada depende de permissão de administrador. Fotos e atributos de cartas são cadastros diferentes.'},
 {areas:['notices'],q:'Onde encontro as notas das versões mais recentes?',a:'Abra Avisos e selecione a categoria Atualizações. As notas do sistema aparecem para todos no aplicativo; os comunicados da academia são gerenciados por administradores autorizados.'},
 {areas:['dashboard','event','builder','favorites','duel','chests','garage','academy','notices','raceLearning','login','gp-events'],q:'Como consultar a ajuda de outro menu?',a:'Toque em ? no cabeçalho ou em Mais > Central de Ajuda. Escolha uma área e pesquise nas perguntas frequentes. Consultar a ajuda não altera os seus dados.'},
 {areas:['dashboard','login'],q:'Como ativo o modo claro?',a:'Abra Configurações (no menu lateral ou em Mais no iPhone) e escolha Claro ou Escuro. A preferência fica salva neste aparelho e não altera a garagem nem seus dados.'},
 {areas:['dashboard','login'],q:'Por que no celular aparece apenas uma marca GBR no topo?',a:'A marca oficial GBR Racing Lab identifica o cabeçalho. O logotipo decorativo duplicado foi removido. Para outras opções, use o menu Mais e o botão de ajuda ?.'},
 
 {areas:['login','garage'],q:'O que fazer se o cadastro ou a sincronização apresentar erro?',a:'Não repita o cadastro várias vezes nem apague a garagem. Anote a mensagem de erro sem compartilhar senha ou convite; confirme a conta, a conexão e o estado de sincronização. Se persistir, envie a mensagem à administração por canal privado.'},
 {areas:['garage','login'],q:'O que fazer em caso de conflito de sincronização?',a:'Evite editar a garagem em dois aparelhos ao mesmo tempo. Se houver aviso de conflito, exporte um backup antes de escolher entre carregar a nuvem ou enviar sua versão atual.'}

];
const helpMenuOrder=[['dashboard','Início'],['event','Pistas'],['gp-events','Eventos de GP'],['builder','Montador'],['duel','Duelos'],['chests','Baús'],['garage','Minha garagem e Biblioteca Visual'],['favorites','Meus setups'],['raceLearning','Inteligência GBR'],['notices','Avisos'],['academy','Equipes'],['login','Conta e acesso']];
// O seletor não navega pelo app nem escreve dados: só alterna o texto da ajuda.
const areaPicker=$('helpAreaSelect');
for(const [key,label] of helpMenuOrder){if(!support[key])throw Error('Ajuda sem guia para: '+key);const option=document.createElement('option');option.value=key;option.textContent=label;areaPicker.append(option)}
let returnFocus=null;let current='dashboard';
function activeArea(){
 if(!$('accessGate')?.classList.contains('hide')) return 'login';
 const tab=document.querySelector('.tab:not(.hide)');
 if(tab?.id==='event'&&document.getElementById('gbrEventHub')&&!document.getElementById('gbrEventHub').hidden)return 'gp-events';
 return tab?.id&&support[tab.id]?tab.id:'dashboard';
}
function renderHelp(area=activeArea()){
 current=support[area]?area:'dashboard';areaPicker.value=current;const data=support[current];
 $('helpTitle').textContent=data.title;$('helpIntro').textContent=data.intro;
 const steps=$('helpSteps');steps.replaceChildren();
 data.steps.forEach((step,i)=>{const el=document.createElement('div');el.className='help-step';const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');const p=document.createElement('p');p.textContent=step;el.append(n,p);steps.append(el)});
 renderFaq();
}
function renderFaq(){
 const filter=($('helpSearch').value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
 const list=faq.filter(x=>(x.areas.includes(current)||filter)&&(x.q+' '+x.a).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').includes(filter));
 const target=$('helpFaq');target.replaceChildren();$('helpFaqCount').textContent=`${list.length} respostas`;
 if(!list.length){const empty=document.createElement('p');empty.className='help-empty';empty.textContent='Nenhum resultado. Tente outra palavra ou consulte o guia acima.';target.append(empty);return}
 list.forEach(x=>{const det=document.createElement('details');det.className='help-item';const summary=document.createElement('summary');summary.textContent=x.q;const ans=document.createElement('p');ans.textContent=x.a;det.append(summary,ans);target.append(det)});
}
function openHelp(ev){
 closeMore();returnFocus=ev?.currentTarget||document.activeElement;
 $('helpSearch').value='';renderHelp();$('helpOverlay').hidden=false;$('helpOverlay').setAttribute('aria-hidden','false');document.body.classList.add('gbr-help-open');$('helpClose').focus();
}
function closeHelp(){
 $('helpOverlay').hidden=true;$('helpOverlay').setAttribute('aria-hidden','true');document.body.classList.remove('gbr-help-open');
 if(returnFocus&&returnFocus.isConnected){returnFocus.focus({preventScroll:true})}returnFocus=null;
}
function setMoreActive(){
 const open=!$('mobileMorePanel').hidden;
 const tab=activeArea();
 const direct=new Set(Array.from(document.querySelectorAll('#mobileNav [data-tab]')).map(b=>b.dataset.tab));
 // F2 17/12/2026: abrir o painel não marca o "Mais" como ativo; ele só destaca quando a tela atual pertence ao "Mais".
 const active=tab!=='login'&&tab!=='gp-events'&&!direct.has(tab);
 $('mobileMoreBtn').classList.toggle('active',active);
 $('mobileMoreBtn').setAttribute('aria-expanded',String(open));
}
function openMore(){
 $('mobileMorePanel').hidden=false;$('mobileMoreBackdrop').hidden=false;setMoreActive();$('mobileMoreClose').focus();
}
function closeMore(){
 $('mobileMorePanel').hidden=true;$('mobileMoreBackdrop').hidden=true;setMoreActive();
}
function toggleMore(){ $('mobileMorePanel').hidden?openMore():closeMore() }
$('openHelp')?.addEventListener('click',openHelp);
$('openLoginHelp')?.addEventListener('click',openHelp);
$('helpClose')?.addEventListener('click',closeHelp);
$('helpUnderlay')?.addEventListener('click',closeHelp);
$('helpSearch')?.addEventListener('input',renderFaq);
areaPicker.addEventListener('change',()=>{$('helpSearch').value='';renderHelp(areaPicker.value)});
$('mobileMoreBtn')?.addEventListener('click',toggleMore);
$('mobileMoreClose')?.addEventListener('click',()=>{closeMore();$('mobileMoreBtn').focus()});
$('mobileMoreBackdrop')?.addEventListener('click',closeMore);
$('mobileHelpFromMore')?.addEventListener('click',openHelp);
// 08/12/2026 — Apoio voluntário por Pix (chave e-mail). Só copia a chave; nenhum pagamento passa pelo app.
function openSupport(auto=false){closeMore();const d=$('gbrSupportDialog');if(!d||d.open)return;if($('gbrSupportFeedback'))$('gbrSupportFeedback').textContent='';
 if($('gbrSupportNever'))$('gbrSupportNever').hidden=!auto;if($('gbrSupportClose'))$('gbrSupportClose').textContent=auto?'Agora não':'Fechar';
 try{d.showModal()}catch(_){d.setAttribute('open','')}$('gbrSupportCopy')?.focus()}
// Lembrete automático, discreto: só com o app aberto (após o login), a partir da 3ª visita, depois de 25 s,
// no máximo 1 vez a cada 14 dias, nunca sobre outra janela, e "Não mostrar novamente" vale para sempre neste aparelho.
(function supportReminder(){
 const K={visits:'gbr.support.visits',last:'gbr.support.lastShown',never:'gbr.support.never'};
 const get=k=>{try{return localStorage.getItem(k)}catch(_){return null}},set=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(_){}};
 try{if(!sessionStorage.getItem('gbr.support.counted')){sessionStorage.setItem('gbr.support.counted','1');set(K.visits,Number(get(K.visits)||0)+1)}}catch(_){}
 $('gbrSupportNever')?.addEventListener('click',()=>{set(K.never,'1');$('gbrSupportDialog')?.close?.()});
 setTimeout(()=>{
  if(get(K.never)==='1'||Number(get(K.visits)||0)<3)return;
  if(Date.now()-Number(get(K.last)||0)<14*864e5)return;
  const gate=$('accessGate');if(gate&&gate.offsetParent!==null&&!gate.classList.contains('hide'))return;
  if(document.querySelector('dialog[open]')||$('mobileMorePanel')?.hidden===false||$('mobileHelpPanel')?.hidden===false)return;
  if(document.visibilityState!=='visible')return;
  set(K.last,Date.now());openSupport(true);
 },25000);
})();
async function copySupportKey(){const key=$('gbrSupportKey')?.textContent.trim()||'',out=$('gbrSupportFeedback');
 try{await navigator.clipboard.writeText(key);if(out)out.textContent='Chave copiada. Cole no app do seu banco.'}
 catch(_){const r=document.createRange();r.selectNodeContents($('gbrSupportKey'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);if(out)out.textContent='Não foi possível copiar automaticamente. A chave está selecionada: copie manualmente.'}}
$('gbrSupportFromMore')?.addEventListener('click',()=>openSupport(false));
document.querySelectorAll('.gbr-support-open').forEach(b=>b.addEventListener('click',()=>openSupport(false)));
$('gbrSupportCopy')?.addEventListener('click',copySupportKey);
$('mobileMorePanel')?.querySelectorAll('[data-go]').forEach(el=>el.addEventListener('click',()=>{closeMore();setTimeout(setMoreActive,0)}));
$('mobileNav')?.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>{closeMore();setTimeout(setMoreActive,0)}));
$('nav')?.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>setTimeout(setMoreActive,0)));
const title=$('pageName');if(title)new MutationObserver(setMoreActive).observe(title,{childList:true,subtree:true,characterData:true});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){
   if(!$('helpOverlay').hidden){ev.preventDefault();closeHelp();return}
   if(!$('mobileMorePanel').hidden){ev.preventDefault();closeMore();$('mobileMoreBtn').focus()}
 }
 if(ev.key==='Tab'&&!$('helpOverlay').hidden){
   const focusable=Array.from($('helpOverlay').querySelectorAll('button,input,summary,[tabindex="0"]')).filter(el=>el.getClientRects().length);
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}
   else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}
 }
});
// 08/12/2026 (auditoria M10): cada troca de aba entra no histórico; o botão/gesto Voltar volta à aba anterior em vez de sair do app.
(function installTabHistory(){
 let fromPop=false;
 const install=()=>{
  if(typeof window.tab!=='function'||window.tab.__gbrHistory)return;
  const previous=window.tab;
  const withHistory=function(name){const result=previous.apply(this,arguments);
   try{if(!fromPop&&name&&history.state?.gbrTab!==name)history.pushState({gbrTab:name},'',location.pathname+location.search+'#'+encodeURIComponent(name));}catch(_){}
   setTimeout(setMoreActive,0);return result};
  withHistory.__gbrHistory=true;withHistory.__gbrIconSync=previous.__gbrIconSync;window.tab=withHistory;
  try{if(!history.state?.gbrTab)history.replaceState({gbrTab:document.querySelector('.tab:not(.hide)')?.id||'dashboard'},'');}catch(_){}
 };
 window.addEventListener('popstate',event=>{const name=event.state?.gbrTab;if(!name||typeof window.tab!=='function'||!document.getElementById(name))return;fromPop=true;try{closeMore();window.tab(name)}finally{fromPop=false}});
 if(document.readyState==='complete')setTimeout(install,0);else window.addEventListener('load',()=>setTimeout(install,0),{once:true});
})();
// Lightweight immutable-test surface; no access to garage or authentication data.
window.GBRMobileHelp={open:()=>openHelp(),close:closeHelp,area:activeArea,faqCount:faq.length,menuCount:helpMenuOrder.length};
})();
