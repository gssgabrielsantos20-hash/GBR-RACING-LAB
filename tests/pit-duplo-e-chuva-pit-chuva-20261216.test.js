'use strict';
// Pit duplo (GBRPitEstimate.doublePit) e simulador de chuva por trechos (GBRRainSim), 16/12/2026.
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.join(__dirname,'..');
const ctx={window:{}};vm.createContext(ctx);
for(const f of ['gbr-pit-estimate.js','gbr-rain-sim.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const {GBRPitEstimate:pit,GBRRainSim:rain}=ctx.window;
assert(pit?.doublePit&&rain?.simulate,'módulos expostos');

// ---- Pit duplo ----
const p1={startCompound:'medium',stops:[{lap:4,compound:'medium'}]};
const p2={startCompound:'medium',stops:[{lap:4,compound:'medium'}]};
let r=pit.doublePit(p1,p2,{totalLaps:8});
assert.equal(r.risk,true);assert.deepEqual([...r.same],[4]);assert.equal(r.identical,true);
assert.equal(r.suggestion,null,'sem durabilidade cadastrada: apenas aviso');assert(r.message.includes('risco de empilhar'));
r=pit.doublePit(p1,p2,{totalLaps:8,life:{medium:5}});
assert.equal(r.suggestion.pilot,2);assert.equal(r.suggestion.to,5,'defasa +1 volta dentro da durabilidade (5/3)');
r=pit.doublePit(p1,p2,{totalLaps:8,life:{medium:4}});
assert.equal(r.suggestion,null,'4 voltas de durabilidade: 5+3 ou 3+5 excede, não sugere');
assert(r.options.every(o=>!o.ok));
// Sem coincidência
r=pit.doublePit(p1,{startCompound:'medium',stops:[{lap:3,compound:'medium'}]},{totalLaps:8});
assert.equal(r.risk,false);assert.equal(r.same.length,0);
// Arrays simples de voltas e total desconhecido
assert.equal(pit.doublePit([3],[3],{totalLaps:null}).risk,false);
assert.equal(pit.doublePit([3],[3],{totalLaps:6}).risk,true);
// Não move a parada para fora da corrida (volta final) nem para colidir com outra parada
r=pit.doublePit({startCompound:'soft',stops:[{lap:7,compound:'soft'}]},{startCompound:'soft',stops:[{lap:7,compound:'soft'}]},{totalLaps:8,life:{soft:8}});
assert(r.options.filter(o=>o.to===8).every(o=>!o.ok),'volta 8 = última volta, inválida');
assert.equal(r.suggestion.to,6);

// ---- Validação de trechos ----
let v=rain.validateSegments([],8);assert.equal(v.valid,false);assert(v.errors[0].includes('Nenhum trecho'),'vazio');
v=rain.validateSegments([{from:'',to:''}],8);assert.equal(v.valid,false,'linha vazia');
v=rain.validateSegments([{from:3,to:5}],'');assert.equal(v.valid,false,'sem total de voltas');
v=rain.validateSegments([{from:3,to:5},{from:5,to:7}],8);assert.equal(v.valid,false);assert(v.errors[0].includes('sobrepõem'),'sobreposição');
v=rain.validateSegments([{from:6,to:9}],8);assert.equal(v.valid,false);assert(v.errors[0].includes('passa do total'),'fora do total');
v=rain.validateSegments([{from:0,to:2}],8);assert.equal(v.valid,false,'volta 0');
v=rain.validateSegments([{from:5,to:3}],8);assert.equal(v.valid,false,'início > fim');
v=rain.validateSegments([{from:2.5,to:3}],8);assert.equal(v.valid,false,'não inteiro');
v=rain.validateSegments([{from:6,to:7},{from:3,to:5}],8);assert.equal(v.valid,true,'adjacentes, fora de ordem');assert.deepEqual(JSON.parse(JSON.stringify(v.segments)),[{from:3,to:5},{from:6,to:7}]);

// ---- Simulação ----
let s=rain.simulate({totalLaps:8,segments:[{from:3,to:5}]});
assert.equal(s.valid,true);
assert.deepEqual(JSON.parse(JSON.stringify(s.phases.map(p=>[p.from,p.to,p.condition]))),[[1,2,'dry'],[3,5,'wet'],[6,8,'dry']]);
assert.deepEqual(JSON.parse(JSON.stringify(s.stops.map(x=>[x.lap,x.compound]))),[[2,'wet'],[5,'dry']],'troca ao final da volta 2 e da 5');
assert.equal(s.durabilityKnown,false);assert(s.notModeled.some(n=>n.includes('Secagem da pista não é modelada')));
assert(s.notModeled.some(n=>/intermedi/i.test(n)),'intermediário não existe no catálogo');
// Com durabilidade: stint seco longo é dividido
s=rain.simulate({totalLaps:10,segments:[{from:1,to:2}],life:{medium:4,hard:5,wet:3}});
assert.deepEqual(JSON.parse(JSON.stringify(s.stints.map(x=>[x.compound,x.laps]))),[['wet',2],['hard',5],['hard',3]]);
assert.equal(s.durabilityKnown,true);
// Secagem desligada por padrão; parâmetro reservado só para chamadores
const off=rain.simulate({totalLaps:8,segments:[{from:3,to:5}]});const on=rain.simulate({totalLaps:8,segments:[{from:3,to:5}],drying:{enabled:true,lapsToDry:1}});
assert.equal(off.wetLaps.filter(Boolean).length,3);assert.equal(on.wetLaps.filter(Boolean).length,4);
// Plano da equipe: mesmo plano nos dois pilotos → alerta de pit duplo; troca de condição não é avaliável
const team=rain.teamPlan(off,null);assert.equal(team.doublePit.risk,true);assert.equal(team.doublePit.suggestion,null);
assert(team.doublePit.options.some(o=>o.status==='nao-avaliavel'&&o.reasons.some(x=>x.includes('não modelado'))));
// Parada por durabilidade dentro de trecho seco: defasagem avaliável
const dur=rain.simulate({totalLaps:10,segments:[{from:1,to:2}],life:{hard:5,wet:3}});
const t2=rain.teamPlan(dur,{hard:5,wet:3});assert.equal(t2.doublePit.risk,true);
assert(t2.doublePit.suggestion&&t2.doublePit.suggestion.from===7&&t2.doublePit.suggestion.to===6,'parada da volta 7 → 6 mantém 4+4 voltas de duro');
// Inválido não simula
assert.equal(rain.simulate({totalLaps:8,segments:[]}).valid,false);
console.log('PASS pit duplo e chuva por trechos: detecção, defasagem condicionada à durabilidade, validação (vazio, sobreposição, fora do total) e secagem desligada.');
