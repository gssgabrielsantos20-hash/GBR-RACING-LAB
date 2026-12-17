'use strict';
// Otimizador pelo inventário (16/12/2026): caso pequeno conhecido, busca exata e paridade com app.js.
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
global.window=undefined;delete global.window;
const opt=require(path.join(root,'gbr-optimizer.js'));
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
// Paridade: fallback = mesmas constantes de trackWeights/profiles.qualifying e mesma fórmula de scorePart.
assert(app.includes("speed:car==='speed'?65:12")&&app.includes("corner:car==='corner'?65:12")&&app.includes("power:car==='power'?65:12")&&/qualifying:11\s*\n?\};/.test(app),'trackWeights mudou em app.js; atualize o fallback do otimizador');
assert(app.includes('qualifying:{speed:20,corner:20,power:15,qualifying:45}'),'profiles.qualifying mudou em app.js');
assert(app.includes('return ((p.speed*w.speed+p.corner*w.corner+p.power*w.power+p.qualifying*w.qualifying)/sum)'),'scorePart mudou em app.js');
const duel=fs.readFileSync(path.join(root,'gbr-duel-engineer.js'),'utf8');
assert(duel.includes('.65*n(d[focus])+DRIVER_FIELDS.reduce((sum,k)=>sum+.07*n(d[k]),0)'),'critério de pilotos mudou no Engenheiro de Duelos');

const P=(id,category,s,c,pu,q,extra={})=>({id,name:id,category,rarity:'Common',owned:true,level:3,series:1,speed:s,corner:c,power:pu,qualifying:q,pit:0.5,...extra});
const cats=['Suspensão','Motor','Asa traseira','Asa dianteira','Freios','Câmbio','Bateria'];
const parts=[];
cats.forEach((cat,i)=>{parts.push(P('V'+i,cat,30,5,5,5));parts.push(P('C'+i,cat,5,30,5,5));parts.push(P('U'+i,cat,5,5,30,5));parts.push(P('Q'+i,cat,22,3,3,28));});
parts.push(P('naoPossuida','Motor',99,99,99,99,{owned:false}));
parts.push(P('nivelZero','Motor',99,99,99,99,{level:0}));
parts.push(P('serieAlta','Motor',99,99,99,99,{series:12}));
const drivers=[
 {id:'d1',name:'Ana Alfa',rarity:'Epic',owned:true,level:4,series:1,overtaking:80,defending:10,qualifying:10,raceStart:10,tyreUse:10},
 {id:'d2',name:'Bia Beta',rarity:'Rare',owned:true,level:2,series:1,overtaking:70,defending:90,qualifying:10,raceStart:10,tyreUse:10},
 {id:'d3',name:'Outra Alfa',rarity:'Common',owned:true,level:2,series:1,overtaking:79,defending:10,qualifying:10,raceStart:10,tyreUse:10},
 {id:'d4',name:'Caio Gama',rarity:'Common',owned:true,level:1,series:1,overtaking:60,defending:20,qualifying:10,raceStart:95,tyreUse:10},
 {id:'d5',name:'Fora Delta',rarity:'Epic',owned:false,level:5,series:1,overtaking:99,defending:99,qualifying:99,raceStart:99,tyreUse:99}
];
const garage={parts,drivers};
const out=opt.run(garage,{series:5,driverFocus:'overtaking'});
assert.equal(out.builds.length,6,'precisa gerar 6 montagens');
assert.deepEqual(out.builds.map(b=>b.id),['speed','speed+q','corner','corner+q','power','power+q']);
const byId=Object.fromEntries(out.builds.map(b=>[b.id,b]));
assert(byId.speed.complete&&byId.speed.chosen.length===7);
assert(byId.speed.chosen.every(p=>p.id.startsWith('V')),'foco Velocidade escolhe as peças V');
assert(byId.corner.chosen.every(p=>p.id.startsWith('C')),'foco Curvas escolhe as peças C');
assert(byId.power.chosen.every(p=>p.id.startsWith('U')),'foco U. potência escolhe as peças U');
// V+Q: Q (22,3,3,28) => (22*42.5+3*16+3*13.5+28*28)/100=18.07 > V (30,5,5,5) => 16.35
assert(byId['speed+q'].chosen.every(p=>p.id.startsWith('Q')),'Velocidade + Qualificação prefere as peças Q');
assert.equal(byId.speed.totals.speed,210);assert.equal(byId.speed.totals.pit,3.5);
assert(!byId.speed.chosen.some(p=>['naoPossuida','nivelZero','serieAlta'].includes(p.id)),'ignora não possuídas, nível 0 e série acima do limite');
// Série ≤ 3 não usa Bateria.
assert.equal(opt.run(garage,{series:3}).builds[0].required.length,6);
// Busca exata: compara com força bruta em um subconjunto pequeno (3 categorias × 4 peças).
const small={parts:parts.filter(p=>['Suspensão','Motor','Freios'].includes(p.category)&&p.owned&&p.level>0&&p.series<=1).map(p=>({...p,speed:p.speed+(p.id.length%3),qualifying:p.qualifying+(p.id.charCodeAt(0)%5)}))};
for(const car of ['speed','corner','power'])for(const q of [false,true]){
 const w=opt.carWeights(car,q);
 const groups=['Suspensão','Motor','Freios'].map(c=>small.parts.filter(p=>p.category===c));
 let best=-Infinity;for(const a of groups[0])for(const b of groups[1])for(const c of groups[2])best=Math.max(best,opt.scorePart(a,w)+opt.scorePart(b,w)+opt.scorePart(c,w));
 const r=opt.buildFor({parts:small.parts},{series:12,weights:w});
 const got=r.chosen.reduce((s,p)=>s+opt.scorePart(p,w),0);
 assert(Math.abs(got-best)<1e-9,'resultado deve igualar a força bruta ('+car+(q?'+q':'')+')');
}
// Pesos "foco + Qualificação" = média dos perfis existentes.
assert.deepEqual(opt.carWeights('speed',true),{speed:42.5,corner:16,power:13.5,qualifying:28});
// Pilotos: dupla distinta (sobrenome Alfa não repete), ignora não possuídos.
assert.deepEqual(out.pair.drivers.map(d=>d.id),['d1','d2']);
assert.equal(out.pair.focusTotal,150);assert(out.pair.complete);
assert.deepEqual(opt.run(garage,{series:5,driverFocus:'raceStart'}).pair.drivers.map(d=>d.id),['d4','d2']);
assert.deepEqual(opt.run(garage,{series:5,driverFocus:'defending'}).pair.drivers.map(d=>d.id)[0],'d2');
// Somente leitura: a garagem não muda.
const snap=JSON.stringify(garage);opt.run(garage,{series:12,driverFocus:'tyreUse'});assert.equal(JSON.stringify(garage),snap);
// Garagem vazia não quebra.
const empty=opt.run({parts:[],drivers:[]},{});assert(empty.builds.every(b=>!b.complete&&b.missing.length===7));assert.equal(empty.pair.complete,false);
console.log('PASS: otimizador pelo inventário — 6 montagens, busca exata, dupla de pilotos e somente leitura.');
