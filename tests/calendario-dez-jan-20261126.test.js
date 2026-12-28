'use strict';
// Calendário anunciado de dezembro/2026 e janeiro/2027 (mensagem do usuário em 26/11/2026).
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.resolve(__dirname,'..');const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const garage={drivers:[],parts:[],trackPlans:{}};
const ctx={window:{F1App:{getGarage:()=>garage},GBRSpecialEditions:{groupOf:d=>d.editionLabel==='Edições Especiais'?'green':d.editionLabel==='Escolhas do Paddock'?'paddock':d.editionLabel==='Escolhas do Paddock: Turbo'?'paddock-turbo':''}},document:{getElementById:()=>null},localStorage:{getItem:()=>null},Date,URL,console};
vm.createContext(ctx);
const src=read('events-gp.js');
const injected=src.replace('makeNav();\n})();','window.__t={EVENTS,computeSetup,dateRangeLabel,CATEGORIES:typeof CATEGORIES!=="undefined"?CATEGORIES:null};\n})();');
assert.notEqual(injected,src);
vm.runInContext(injected,ctx,{filename:'events-gp.js'});
const {EVENTS,computeSetup,dateRangeLabel}=ctx.window.__t;
const get=id=>{const e=EVENTS.find(x=>x.id===id);assert(e,'Evento ausente: '+id);return e};
const expected={
 'abu-dhabi-grand-prix-2026':['2026-12-02','2026-12-06','spielberg,monza,zandvoort,jeddah,shanghai,monaco,abu-dhabi'],
 'festival-of-legends-2026':['2026-12-09','2026-12-13',''],
 'the-duelists-2-2026':['2026-12-16','2026-12-20','spa,miami,hungaroring,abu-dhabi,sao-paulo,madrid'],
 'santas-forge-2026':['2026-12-23','2026-12-27','barcelona,baku,silverstone,melbourne,spielberg,singapore,mexico'],
 'new-years-event-2027':['2026-12-30','2027-01-03','sao-paulo,miami,hungaroring,abu-dhabi,spa,madrid,las-vegas']
};
for(const [id,[s,e,tracks]] of Object.entries(expected)){
 if(['abu-dhabi-grand-prix-2026','festival-of-legends-2026','the-duelists-2-2026','santas-forge-2026','new-years-event-2027'].includes(id))continue; // detalhado em 30/11; ver bloco próprio abaixo
 const ev=get(id);
 assert.equal(ev.starts,s);assert.equal(ev.ends,e);assert.equal(ev.tracks.join(','),tracks);
 // Nada inventado: regras, bônus, cartas, ordem e clima ficam a confirmar.
 assert.equal(ev.rulesConfirmed,false);assert.equal(ev.allowLegendary,null);assert.equal(ev.featuredPercent,null);
 assert.equal(ev.driverBoosts.length,0);assert.equal(ev.partBoosts.length,0);
 assert(!ev.rounds&&!ev.stageRounds&&!ev.qualifying&&!ev.sponsor,'Sem ordem, voltas ou tarefas inventadas: '+id);
 assert.equal(computeSetup(ev,{id:'campeao',label:'Campeão',series:12},ev.tracks[0]||'',{drivers:[],parts:[]}),null);
}
const ad=get('abu-dhabi-grand-prix-2026');
assert.equal(ad.stageRounds.qualifying.map(r=>r.track).join(','),'abu-dhabi,shanghai,zandvoort,spielberg');
assert.equal(ad.stageRounds.final.map(r=>r.track+':'+r.laps).join(','),'abu-dhabi:8,monaco:7,shanghai:7,jeddah:8,zandvoort:8,monza:9,spielberg:10,abu-dhabi:8');
assert.equal(ad.stageRounds.opening.find(r=>r.track==='zandvoort').rain,100);
assert.equal(ad.sponsor.campeao.final,'+5 troféus');assert.equal(ad.sponsor.junior.qualifying,'+2 troféus');
assert.equal(ad.sponsor.campeao.stageRequirements.final,'Verstappen Signature Nv. 2');
// Regras oficiais (anúncio da Hutch, 30/11): Palm, lendários proibidos, edições especiais permitidas, +10%.
assert.equal(ad.rulesConfirmed,true);assert.equal(ad.eventBoost,'Palm');assert.equal(ad.allowLegendary,false);assert.equal(ad.allowSpecial,true);assert.equal(ad.featuredPercent,10);
assert.equal(ad.partBoosts.join(','),'Adrenaline,DriveOS,Shockwave');
assert.equal(ad.driverBoosts.map(d=>d.key).join(','),'verstappen,lindblad');
assert.equal(ad.sponsor.junior.stageChecks.final[0].rarity,'Common');assert.equal(ad.sponsor.competidor.stageChecks.final[0].rarity,'Rare');
assert.equal(ad.sponsor.contendor.stageChecks.final[0].specialGroups[0],'paddock');
assert.equal(ad.sponsor.campeao.stageChecks.final[0].specialGroups[0],'green');assert.equal(ad.sponsor.campeao.stageChecks.final[0].minLevel,2);
const fe=get('festival-of-legends-2026'),du=get('the-duelists-2-2026');
assert.equal(fe.tracks.join(','),'austin,melbourne,silverstone,barcelona,sakhir,montreal,suzuka');
assert.equal(fe.eventBoost,'Livewire Plus');assert.equal(fe.allowLegendary,true);assert.equal(fe.partBoosts.join(','),'Overdrive,Energy Reserve,Laminar');
assert.equal(fe.sponsor.campeao.stageChecks.final.map(c=>c.key+c.minLevel).join(','),'senna4,fittipaldi2');
assert.equal(fe.sponsor.contendor.stageChecks.final[0].minLevel,3);assert.equal(fe.sponsor.junior.final,'+3 pontos de corrida');
assert.equal(du.tracks.join(','),'spa,miami,hungaroring,abu-dhabi,sao-paulo,las-vegas,madrid');
assert.equal(du.eventBoost,'Frost');assert.equal(du.allowLegendary,false);assert.equal(du.partBoosts.join(','),'Thunderbolt,Flashpoint,Jumpstart');
assert.equal(du.sponsor.competidor.stageChecks.qualifying.map(c=>c.key).join(','),'lawson');
assert.equal(du.sponsor.competidor.stageChecks.opening.map(c=>c.key).join(','),'hulkenberg');
assert.equal(du.sponsor.contendor.stageChecks.final.map(c=>c.rarity+c.minLevel).join(','),'Epic5,Rare5');
assert.equal(du.sponsor.campeao.final,'+3.500.000 moedas');
// Festival: ordem/voltas/clima e nomes de tarefas conferidos nas capturas do jogo (07/12/2026).
assert.equal(fe.stageRounds.qualifying.map(r=>r.track+':'+r.laps).join(','),'austin:6,melbourne:9,silverstone:8,barcelona:10');
assert.equal(fe.stageRounds.final.map(r=>r.track+':'+r.laps).join(','),'austin:6,suzuka:7,melbourne:9,sakhir:8,silverstone:8,montreal:8,barcelona:10,austin:6');
assert.equal(fe.stageRounds.opening.find(r=>r.track==='silverstone').rain,100);
assert.equal(fe.stageRounds.opening.find(r=>r.track==='montreal').tempMin,24);
assert.equal(fe.sponsor.junior.title,'Linha de Corrida');assert.equal(fe.sponsor.campeao.title,'Limite Absoluto');
// Duelists 2 continua sem ordem/voltas/clima nem nomes de tarefas até haver captura.
// 14/12/2026: ordem, voltas e clima transcritos das capturas do jogo.
assert.equal(du.stageRounds.qualifying.map(r=>r.track+':'+r.laps).join(','),'spa:6,miami:6,hungaroring:9,abu-dhabi:8');
assert.equal(du.stageRounds.final.map(r=>r.track+':'+r.laps).join(','),'spa:6,sao-paulo:9,miami:6,madrid:5,hungaroring:9,las-vegas:6,abu-dhabi:8,spa:6');
assert.equal(du.stageRounds.opening.find(r=>r.track==='hungaroring').rain,100);
assert.equal(du.stageRounds.opening.find(r=>r.track==='las-vegas').tempMin,20);
assert(du.stageRounds.opening.filter(r=>r.track!=='hungaroring').every(r=>r.rain===0));assert(!/Linha de Corrida|Pico Apex/.test(JSON.stringify(du.sponsor)),'Nomes de tarefas não divulgados');
const sf=get('santas-forge-2026'),ny=get('new-years-event-2027');
assert.equal(sf.eventBoost,'Christmas');assert.equal(sf.allowLegendary,false);assert.equal(sf.partBoosts.join(','),'Eco Cell+,Impact,Flow Logic');
assert.equal(sf.tracks.join(','),'barcelona,baku,silverstone,melbourne,spielberg,singapore,mexico');
assert.equal(sf.sponsor.junior.stageChecks.qualifying[0].minLevel,2);assert.equal(sf.sponsor.junior.stageChecks.final[0].minLevel,3);
assert.equal(sf.sponsor.contendor.stageChecks.final[0].rarity,'Rare');assert.equal(sf.sponsor.campeao.stageChecks.final[0].minLevel,2);
assert.equal(ny.eventBoost,'Firework');assert.equal(ny.partBoosts.join(','),'Flex XXL,Leading Edge,Flow 2K');
assert.equal(ny.sponsor.campeao.stageChecks.final.map(c=>(c.key||c.name)+c.minLevel).join(','),'norris2,Flex XXL2');
assert.equal(ny.sponsor.junior.final,'+2 troféus');
// 21/12/2026: Santa's Forge recebe ordem, voltas e clima das capturas; o Ano-Novo segue sem dados.
assert.equal(sf.stageRounds.qualifying.map(r=>r.track+':'+r.laps).join(','),'barcelona:10,baku:7,silverstone:8,melbourne:9');
assert.equal(sf.stageRounds.opening.map(r=>r.track+':'+r.laps).join(','),'barcelona:10,spielberg:10,baku:7,singapore:6,silverstone:8,mexico:9,melbourne:9,barcelona:10');
assert.equal(sf.stageRounds.opening.find(r=>r.track==='silverstone').rain,100);assert.equal(sf.stageRounds.opening.filter(r=>r.rain!==0).length,1);
assert.equal(JSON.stringify(sf.stageRounds.final),JSON.stringify(sf.stageRounds.opening));
assert.equal(new Set(sf.stageRounds.opening.map(r=>r.track)).size,sf.tracks.length);
// 28/12/2026: Ano-Novo recebe ordem, voltas e clima das capturas.
assert.equal(ny.stageRounds.qualifying.map(r=>r.track+':'+r.laps).join(','),'sao-paulo:9,miami:6,hungaroring:9,abu-dhabi:8');
assert.equal(ny.stageRounds.opening.map(r=>r.track+':'+r.laps).join(','),'sao-paulo:9,spa:6,miami:6,madrid:5,hungaroring:9,las-vegas:6,abu-dhabi:8,sao-paulo:9');
assert.equal(ny.stageRounds.opening.filter(r=>r.rain!==0).map(r=>r.track).join(','),'hungaroring');
assert.equal(JSON.stringify(ny.stageRounds.final),JSON.stringify(ny.stageRounds.opening));
assert.equal(dateRangeLabel(get('new-years-event-2027')),'30/12/2026 — 03/01/2027');
assert(dateRangeLabel(get('abu-dhabi-grand-prix-2026')).endsWith('de 2026'));
console.log('PASS: calendário anunciado de dez/2026–jan/2027 sem dados inventados.');
