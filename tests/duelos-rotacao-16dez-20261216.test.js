// Rotação 16/12–29/12/2026: dados das capturas do jogo; Sakhir (S12) sem foco/voltas capturados.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','gbr-intelligence.js'),'utf8');
const win={};const ctx={window:win,document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},readyState:'complete'},console,setTimeout,clearTimeout};
vm.createContext(ctx);vm.runInContext(src,ctx);
const I=win.GBRIntelligence;assert(I,'GBRIntelligence exportado');
const p=I.rotationAt('2026-12-20');assert(p&&p.start==='2026-12-16'&&p.end==='2026-12-29','período 16–29/12 ativo');
const ids=s=>p.rotations[s].rotation.map(r=>r.id).join(',');
assert.strictEqual(ids(10),'madrid,zandvoort,austin,suzuka');
assert.strictEqual(ids(11),'sao-paulo,baku,spa,mexico');
assert.strictEqual(ids(12),'suzuka,silverstone,barcelona,sakhir');
for(const s of [10,11,12])for(const r of p.rotations[s].rotation)assert.strictEqual(r.weather,null,'clima nulo');
const sak=p.rotations[12].rotation[3];assert(sak.laps===8&&sak.driver==='tyreUse'&&sak.car==='power'&&!sak.pendingCapture);
assert.deepStrictEqual([...I.priorityFor(10,'zandvoort','2026-12-20')],['defending','corner']);
assert.strictEqual(I.rotationAt('2026-12-30').start,'2026-12-30','30/12 passa a ser o período seguinte');
const ps=[...I.periods].sort((a,b)=>a.start<b.start?-1:1);for(let i=1;i<ps.length;i++)assert(ps[i].start>ps[i-1].end,'períodos sem sobreposição');
console.log('ok duelos-rotacao-16dez');
