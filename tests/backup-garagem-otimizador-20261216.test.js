'use strict';
// Backup da garagem (16/12/2026): exportação sem credenciais e importação validada com prévia.
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'garage-plus.js'),'utf8');
const ctx={window:{},document:{getElementById:()=>null,addEventListener(){},querySelector:()=>null},TextEncoder,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const B=ctx.window.GBRGarageBackup;assert(B,'GBRGarageBackup deve ser exposto mesmo sem DOM da garagem');
const part=(id,level,extra={})=>({id,name:'Peça '+id,category:'Motor',rarity:'Common',owned:level>0,level,series:1,speed:level*2,corner:1,power:1,qualifying:1,pit:0.5,...extra});
const drv=(id,level)=>({id,name:'Piloto '+id,rarity:'Rare',owned:level>0,level,series:1,overtaking:10,defending:10,qualifying:10,raceStart:10,tyreUse:10});
const current={parts:[part('p1',1),part('p2',2),part('p3',0)],drivers:[drv('d1',1)],saved:[{name:'x',ids:['p1']}],favoriteSetups:[],raceAnalyses:[],trackPlans:{},deletedCards:{parts:[],drivers:[]},chests:{series:12},schemaVersion:8,
 authToken:'segredo',email:'a@b.c',session_id:'s'};
// Exportação: envelope versionado, sem credenciais.
const doc=B.exportBackup(current,new Date('2026-12-16T12:00:00Z'));
assert.equal(doc.format,'gbr-racing-lab/garage-backup');assert.equal(doc.backupSchema,1);assert.equal(doc.exportedAt,'2026-12-16T12:00:00.000Z');assert.equal(doc.garageSchemaVersion,8);
const text=JSON.stringify(doc);
assert(!/segredo|a@b\.c|authToken|session_id|"email"/.test(text),'backup não pode conter token, e-mail ou sessão');
assert.equal(doc.garage.parts.length,3);
// Ida e volta: sem mudanças na prévia.
const same=B.parseBackup(text,current);assert(same.ok,same.error);
assert.deepEqual({...same.preview.parts},{total:3,owned:2,ownedBefore:2,added:0,removed:0,levelChanged:0,ownedChanged:0,statsChanged:0});
// Prévia com mudanças: nível, atributos, nova carta e carta removida.
const changed=JSON.parse(text);changed.garage.parts[0]={...changed.garage.parts[0],level:5,speed:10};changed.garage.parts.splice(2,1);changed.garage.parts.push(part('p9',3));changed.garage.favoriteSetups=[{id:'f'}];
const pv=B.parseBackup(JSON.stringify(changed),current);assert(pv.ok,pv.error);
assert.equal(pv.preview.parts.levelChanged,1);assert.equal(pv.preview.parts.statsChanged,1);assert.equal(pv.preview.parts.added,1);assert.equal(pv.preview.parts.removed,1);
assert.equal(JSON.stringify(pv.preview.lists.find(l=>l.key==='favoriteSetups')),JSON.stringify({key:'favoriteSetups',before:0,after:1}));
// A prévia não altera a garagem atual.
assert.equal(current.parts[0].level,1);
// Formato antigo (JSON cru do app) continua aceito, com aviso.
const legacy=B.parseBackup(JSON.stringify({parts:current.parts,drivers:current.drivers,schemaVersion:8}),current);assert(legacy.ok);assert.equal(legacy.preview.envelope,false);
// Malformados.
for(const bad of ['{',"",'[]','null','{"parts":[]}','{"format":"outro","garage":{}}','{"format":"gbr-racing-lab/garage-backup","backupSchema":99,"garage":{"parts":[],"drivers":[]}}'])
 assert.equal(B.parseBackup(bad,current).ok,false,'deveria recusar: '+bad);
const badCard=(c)=>B.parseBackup(JSON.stringify({parts:[c],drivers:[]}),current);
assert.equal(badCard({id:'x',name:'A',level:'abc'}).ok,false,'nível não numérico');
assert.equal(badCard({id:'x',name:'A',rarity:'Mítica'}).ok,false,'raridade desconhecida');
assert.equal(badCard({id:'x',name:'A',level:150}).ok,false,'nível fora da faixa');
assert.equal(badCard({name:'Sem id'}).ok,false,'id ausente');
assert.equal(badCard({id:'x',name:'A',owned:'sim'}).ok,false,'owned não booleano');
assert.equal(B.parseBackup(JSON.stringify({parts:[part('a',1),part('a',2)],drivers:[]}),current).ok,false,'id repetido');
assert.equal(B.parseBackup('{"parts":[{"id":"x","name":"A","speed":1e999}],"drivers":[]}',current).ok,false,'número infinito');
// Número em texto é convertido; campo desconhecido em carta é ignorado e contado.
const coerced=badCard({id:'x',name:'A',level:'3',owned:true,html:'<img onerror=1>'});assert(coerced.ok);assert.equal(coerced.garage.parts[0].level,3);assert.equal(coerced.garage.parts[0].html,undefined);assert.equal(coerced.preview.ignoredFields,1);
// Chaves proibidas (prototype pollution) em qualquer nível => arquivo recusado.
for(const payload of ['{"__proto__":{"polluted":1},"parts":[],"drivers":[]}','{"parts":[{"id":"x","name":"A","constructor":{"prototype":{"p":1}}}],"drivers":[]}','{"parts":[],"drivers":[],"trackPlans":{"a":{"prototype":1}}}','{"format":"gbr-racing-lab/garage-backup","backupSchema":1,"garage":{"parts":[],"drivers":[],"saved":[{"__proto__":{"x":1}}]}}']){
 const r=B.parseBackup(payload,current);assert.equal(r.ok,false,'deveria recusar chave proibida: '+payload);assert(/proibida/.test(r.error));
}
assert.equal(({}).polluted,undefined);assert.equal(Object.prototype.p,undefined);
// Seções desconhecidas no topo são ignoradas e listadas; credenciais descartadas.
const extra=B.parseBackup(JSON.stringify({parts:[],drivers:[],adminFlag:true,refresh_token:'t'}),current);assert(extra.ok);
assert.equal(JSON.stringify(extra.preview.ignoredKeys),'["adminFlag"]');assert.equal(extra.garage.adminFlag,undefined);assert.equal(extra.garage.refresh_token,undefined);assert.equal(extra.preview.sensitiveRemoved,1);
// Tamanho: > 2 MB recusado; profundidade excessiva recusada.
const big=JSON.stringify({parts:[],drivers:[],saved:[{n:'x'.repeat(3000)}]}).replace('"saved":[','"saved":['+'"y",'.repeat(Math.ceil(2.1*1024*1024/4)));
const rBig=B.parseBackup(big,current);assert.equal(rBig.ok,false);assert(/2 MB/.test(rBig.error));
let deep='1';for(let i=0;i<30;i++)deep='['+deep+']';
assert.equal(B.parseBackup('{"parts":[],"drivers":[],"saved":'+deep+'}',current).ok,false,'profundidade excessiva');
// A gravação usa o caminho oficial do app, somente após confirmação.
assert(src.includes('window.F1App.setGarage(result.garage);window.F1Session?.scheduleSave?.()'),'gravar via F1App.setGarage + scheduleSave');
assert(/gbrBackupConfirm[\s\S]{0,80}disabled/.test(src)&&src.includes("if(!$('gbrBackupAck').checked)return;"),'confirmação explícita obrigatória');
console.log('PASS: backup da garagem — envelope versionado, sem credenciais, validação, prévia e bloqueio de prototype pollution.');
