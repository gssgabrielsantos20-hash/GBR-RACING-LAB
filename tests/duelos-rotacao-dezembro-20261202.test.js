'use strict';
// Rotação S10–S12 de 02/12 a 15/12/2026 (vídeo de guia + anúncio oficial). Sem clima e sem voltas inventadas.
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const ctx={window:{},document:{getElementById:()=>null,querySelectorAll:()=>[],addEventListener(){}},console,setTimeout,Date};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'gbr-intelligence.js'),'utf8'),ctx);
const I=ctx.window.GBRIntelligence;
const r=I.rotationAt('2026-12-02');assert(r&&r.start==='2026-12-02'&&r.end==='2026-12-15');
const ids=s=>r.rotations[s].rotation.map(x=>x.id).join(',');
assert.equal(ids(10),'hungaroring,spa,abu-dhabi,sao-paulo');
assert.equal(ids(11),'austin,melbourne,singapore,montreal');
assert.equal(ids(12),'monza,monaco,jeddah,zandvoort');
// Atributo do piloto compartilhado conforme o anúncio oficial.
for(const [s,d] of [[10,'overtaking'],[11,'raceStart'],[12,'defending']])assert(r.rotations[s].rotation.every(x=>x.driver===d),'atributo errado na série '+s);
for(const s of [10,11,12])assert(r.rotations[s].rotation.every(x=>x.weather===null),'clima não pode ser inventado');
const ad=r.rotations[10].rotation.find(x=>x.id==='abu-dhabi');assert.equal(ad.laps,null,'voltas de Abu Dhabi não informadas');
assert.equal(r.rotations[12].rotation.find(x=>x.id==='jeddah').laps,4);
assert(I.rotationAt('2026-12-15'));assert.notEqual(I.rotationAt('2026-12-16')?.start,'2026-12-02');
// Referência de guia: dicas por pista e por série, sem nomear a fonte.
for(const sv of [10,11,12]){const info=r.rotations[sv];assert(info.communityGuide&&info.communityGuide.boosts,'guia ausente na série '+sv);assert(info.rotation.every(x=>x.tips&&x.tips.dry&&x.tips.plan),'dica de pista ausente na série '+sv);}
const src=fs.readFileSync(path.join(root,'gbr-intelligence.js'),'utf8');
assert(!/azzaw|youtu|gemini/i.test(src),'A fonte do guia não deve ser nomeada no site');
console.log('PASS: rotação de dezembro (02–15/12) cadastrada sem dados inventados.');
