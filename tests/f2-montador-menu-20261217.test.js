// Fase F2 (17/12/2026): Montador sem rótulos longos; "Mais" com um único Avisos, ícones da marca e um só item ativo.
const fs=require('fs'),path=require('path'),assert=require('assert');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=r('index.html'),bp=r('builder-plus.js'),css=r('builder-plus.css'),mp=r('mobile-premium.js'),ev=r('events-gp.js');
assert.strictEqual((html.match(/data-go="notices"/g)||[]).length,1,'um único item Avisos no menu Mais');
assert(!/Automático \(recomendado\)/.test(bp)&&!/perfil manual/.test(bp),'rótulos longos removidos do Montador');
assert(/@media\(max-width:820px\)\{\.gbr-build-fields\{grid-template-columns:minmax\(0,1fr\)\}\}/.test(css),'Montador em 1 coluna no mobile');
const more=html.slice(html.indexOf('id="mobileMorePanel"'),html.indexOf('</section>',html.indexOf('id="mobileMorePanel"')));
for(const g of ['▦','⚙','♥','🔔','>?<'])assert(!more.includes(g),'sem glifo/emoji como ícone: '+g);
assert(!/🏆<\/span><b>Eventos de GP/.test(ev),'Eventos de GP com ícone da marca');
for(const d of ['icons','icons-light'])for(const k of ['pit-wall','eventos-gp','configuracoes','apoio','ajuda'])assert(fs.existsSync(path.join(__dirname,'..','assets/gbr-brand',d,k+'.svg')),d+'/'+k);
const fn=mp.slice(mp.indexOf('function setMoreActive'),mp.indexOf('function openMore'));
assert(!/const active=open\|\|/.test(fn),'abrir o painel não marca o Mais como ativo');
console.log('ok f2-montador-menu');
