'use strict';
// Verificador da Tarefa do Patrocinador (25/11/2026): somente leitura da garagem.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const garage={drivers:[{name:'Rubens Barrichello',rarity:'Legendary',owned:true,level:2},{name:'Rubens Barrichello',rarity:'Common',owned:true,level:9}],parts:[{name:'Stratos',owned:true,level:4},{name:'The Singularity',owned:false,level:3}],trackPlans:{}};
const snapshot=JSON.stringify(garage);
const ctx={window:{F1App:{getGarage:()=>garage},GBRSpecialEditions:{groupOf:d=>d.editionLabel==='Edições Especiais'?'green':d.editionLabel==='Escolhas do Paddock'?'paddock':d.editionLabel==='Escolhas do Paddock: Turbo'?'paddock-turbo':''}},document:{getElementById:()=>null},localStorage:{getItem:()=>null},Date,URL,console};
vm.createContext(ctx);
const src=read('events-gp.js');
const injected=src.replace('makeNav();\n})();','window.__t={EVENTS,sponsorStageStatus,sponsorHtml,eventCardsHtml};\n})();');
assert.notEqual(injected,src);
vm.runInContext(injected,ctx,{filename:'events-gp.js'});
const api=ctx.window.__t;
const q=api.EVENTS.find(e=>e.id==='qatar-legendary-event-2026');
const st=(tier,stage)=>api.sponsorStageStatus(q.sponsor[tier].stageChecks[stage]);
// Júnior pede Stratos 4+: cumpre. Competidor pede 5+: não cumpre.
assert.equal(st('junior','final').met,true);
assert.equal(st('competidor','qualifying').met,false);
assert.equal(st('competidor','qualifying').rows[0].level,4);
// Contendor: Barrichello LENDÁRIO 2 cumpre 2+, não cumpre 3+ na Final; o Comum Nv. 9 não conta.
assert.equal(st('contendor','opening').met,true);
assert.equal(st('contendor','final').met,false);
// Campeão: Singularity não possuído e Schumacher ausente → pendente.
assert.equal(st('campeao','qualifying').met,false);
for(const tier of ['junior','competidor','contendor','campeao'])for(const s of ['qualifying','opening','final'])assert(q.sponsor[tier].stageChecks[s].length>0);
const html=api.sponsorHtml(q,{id:'contendor',label:'Contendor'});
assert(html.includes('gp-sponsor-checklist'));assert(html.includes('ainda não cumpre'));
assert.equal(JSON.stringify(garage),snapshot,'Garagem não pode ser alterada');
// Eventos encerrados vão para o histórico recolhido.
assert(api.eventCardsHtml().includes('gp-event-history'));
console.log('PASS: verificador do patrocinador e histórico de eventos.');
