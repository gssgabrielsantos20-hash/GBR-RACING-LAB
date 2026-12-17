'use strict';
// Opções de cálculo das recomendações (16/12/2026): níveis, filtro de Lendários/Especiais,
// bônus de destaque aplicado uma única vez e Top 10 de boosts por atributo.
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');

const store=new Map();
const localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))};
const ctx={console,localStorage,document:{getElementById:()=>null,addEventListener(){}},CSS:{escape:x=>x}};
ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
for(const f of ['legendary-drivers.js','catalog.js','special-editions.js','gbr-boost-catalog.js','boosts-plus.js','gbr-recommendation-engine.js'])vm.runInContext(read(f),ctx,{filename:f});
const O=ctx.GBRRecommendations.options;
assert(O,'GBRRecommendations.options ausente');

// 1) Preferências: padrão mantém o comportamento anterior; persistência tolera falhas.
assert.deepEqual({...O.loadPrefs(localStorage)},{levelMode:'garage',excludeSpecial:false,featured:true});
O.savePrefs({levelMode:'max',excludeSpecial:true,featured:false},localStorage);
assert.deepEqual({...O.loadPrefs(localStorage)},{levelMode:'max',excludeSpecial:true,featured:false});
store.set(O.PREFS_KEY,'{quebrado');
assert.equal(O.loadPrefs(localStorage).levelMode,'garage','JSON inválido volta ao padrão');
const broken={getItem(){throw Error('bloqueado')},setItem(){throw Error('bloqueado')}};
assert.equal(O.loadPrefs(broken).levelMode,'garage');
assert.doesNotThrow(()=>O.savePrefs({levelMode:'max'},broken));
assert.equal(O.sanitizePrefs({levelMode:'<script>'}).levelMode,'garage');

// Garagem mínima: Anchor (Comum, série 1, referência até Nv. 11) e pilotos de raridades diferentes.
const ref=ctx.F1Reference;
const anchorRef=ref.parts['Anchor'];
const garage={
 parts:[
  {id:'p1',name:'Anchor',category:'Freios',rarity:'Common',series:1,level:3,owned:true,speed:3,corner:3,power:4,qualifying:4,pit:0.92},
  {id:'p2',name:'Tempest',category:'Motor',rarity:ref.parts['Tempest'].rarity,series:1,level:0,owned:false,speed:0,corner:0,power:0,qualifying:0,pit:0}
 ],
 drivers:[
  {id:'d1',name:'Bottas',rarity:'Common',series:1,level:2,owned:true,overtaking:4,defending:6,qualifying:9,raceStart:7,tyreUse:10},
  {id:'d2',name:'Senna',rarity:'Legendary',series:1,level:1,owned:true,overtaking:90,defending:90,qualifying:90,raceStart:90,tyreUse:90},
  {id:'d3',name:'Lawson',rarity:'Special',editionLabel:'Edições Especiais',series:1,level:1,owned:true,overtaking:80,defending:80,qualifying:80,raceStart:80,tyreUse:80},
  {id:'d4',name:'Lawson',rarity:'Common',series:1,level:1,owned:true,overtaking:5,defending:5,qualifying:5,raceStart:5,tyreUse:5}
 ]
};
const snapshot=JSON.stringify(garage);

// 2) Modo garagem = filtro anterior (posse, nível > 0, série). Modo máximo = maior nível verificado.
const own=O.pool(garage,'parts',{series:12,levelMode:'garage',reference:ref});
assert.deepEqual([...own.map(p=>p.id)],['p1']);
assert.equal(own[0],garage.parts[0],'modo garagem devolve a própria carta, sem cópia alterada');
const max=O.pool(garage,'parts',{series:12,levelMode:'max',reference:ref});
const top=O.maxReferenceLevel(anchorRef);
assert.equal(top.level,Math.max(...Object.keys(anchorRef.levels).map(Number)));
const anchorMax=max.find(p=>p.id==='p1');
assert.equal(anchorMax.level,top.level);assert.equal(anchorMax.speed,top.values[0]);assert.equal(anchorMax.pit,top.values[4]);
assert.equal(anchorMax.levelSource,'reference-max');assert.equal(anchorMax.garageLevel,3);
assert(max.some(p=>p.id==='p2'),'nível máximo inclui carta liberada não cadastrada');
// Sem referência numérica (Lendário), usa a carta própria; nunca extrapola.
const maxDrivers=O.pool(garage,'drivers',{series:12,levelMode:'max',reference:ref});
assert.equal(maxDrivers.find(d=>d.id==='d2').overtaking,90);
assert.equal(maxDrivers.find(d=>d.id==='d2').levelSource,'garage');
assert.equal(O.maxReferenceLevel({levels:{1:[1,2,3],2:[1,2,3,4,'x']}}),null,'níveis incompletos não contam');

// 3) Filtro de Lendários e Edições Especiais.
const filtered=O.filterDrivers(garage.drivers,{excludeSpecial:true});
assert.deepEqual([...filtered.map(d=>d.id)],['d1','d4']);
assert.equal(O.filterDrivers(garage.drivers,{excludeSpecial:false}).length,4);

// 4) Destaque do evento: só em andamento, só com featuredPercent explícito, aplicado uma vez.
const ev={id:'x',label:'Teste',rulesConfirmed:true,starts:'2026-12-16',ends:'2026-12-20',featuredPercent:10,partBoosts:['Anchor'],driverBoosts:[{key:'lawson',rarity:'any'}]};
assert.equal(O.currentFeaturedEvent([ev],'2026-12-15'),null,'antes do início não aplica');
assert.equal(O.currentFeaturedEvent([ev],'2026-12-21'),null,'depois do fim não aplica');
assert.equal(O.currentFeaturedEvent([{...ev,featuredPercent:null}],'2026-12-17'),null,'sem percentual não aplica');
assert.equal(O.currentFeaturedEvent([{...ev,rulesConfirmed:false}],'2026-12-17'),null);
const featured=O.currentFeaturedEvent([ev],'2026-12-17');
assert.equal(featured.percent,10);
const matchers={isFeaturedPart:(p,e)=>e.partBoosts.includes(p.name),isFeaturedDriver:(d,e)=>e.driverBoosts.some(s=>String(d.name).toLowerCase().includes(s.key))};
const boosted=O.applyFeatured(garage.parts[0],'parts',featured,matchers);
assert.equal(boosted.featuredBonus,10);
assert.ok(Math.abs(boosted.speed-3.3)<1e-9);assert.ok(Math.abs(boosted.qualifying-4.4)<1e-9);
assert.equal(boosted.pit,0.92,'pit não recebe bônus (igual a events-gp.js)');
assert.equal(O.applyFeatured(boosted,'parts',featured,matchers),boosted,'não aplica em dobro');
const fromEvents={...garage.parts[0],speed:3.3,eventFeatured:true,eventBoostPercentage:10};
assert.equal(O.applyFeatured(fromEvents,'parts',featured,matchers),fromEvents,'item já bonificado por GBREvents não recebe de novo');
assert.equal(O.applyFeatured(garage.parts[0],'parts',null,matchers),garage.parts[0],'sem evento não aplica');
assert.equal(O.applyFeatured(garage.drivers[0],'drivers',featured,matchers),garage.drivers[0],'item fora do destaque fica igual');

// prepare(): combina as opções e informa quando o cálculo difere do padrão.
const base=O.prepare(garage,{series:12,prefs:{levelMode:'garage',excludeSpecial:false,featured:true},reference:ref,events:[ev],matchers,today:'2026-12-01'});
assert.equal(base.customParts,false);assert.equal(base.customDrivers,false);assert.equal(base.featured,null);
const during=O.prepare(garage,{series:12,prefs:{featured:true},reference:ref,events:[ev],matchers,today:'2026-12-17'});
assert.equal(during.boostedParts,1);assert.equal(during.boostedDrivers,2);assert.equal(during.customParts,true);
const off=O.prepare(garage,{series:12,prefs:{featured:false},reference:ref,events:[ev],matchers,today:'2026-12-17'});
assert.equal(off.boostedParts,0);assert.equal(off.customParts,false);assert(off.availableFeatured,'evento continua informado com o alternador desligado');
const noSpecial=O.prepare(garage,{series:12,prefs:{excludeSpecial:true},reference:ref,events:[ev],matchers,today:'2026-12-17'});
assert(!noSpecial.drivers.some(d=>d.rarity==='Legendary'||d.rarity==='Special'));

// Otimizador espelha app.js: uma peça por categoria e sem Bateria até a Série 3.
const opt=O.optimizeParts(during.parts,{speed:65,corner:12,power:12,qualifying:11},12,'none');
assert.deepEqual([...opt.chosen.map(p=>p.id)],['p1']);assert.equal(opt.required.length,7);
assert.equal(O.optimizeParts([],{speed:1},3).required.includes('Bateria'),false);
// Mesma pessoa não ocupa duas vagas no nível máximo.
assert.deepEqual([...O.distinctTop([garage.drivers[2],garage.drivers[3],garage.drivers[0]],2).map(d=>d.id)],['d3','d1']);

assert.equal(JSON.stringify(garage),snapshot,'as funções não podem alterar a garagem');

// 5) Boosts: Top 10 por atributo só com itens do catálogo, sem itens em disputa.
const B=ctx.GBRBoostRanking,items=ctx.GBRBoostCatalog.items;
assert.deepEqual([...B.favoredAttributes({car:'qualifying',driver:'qualifying'})],['speed','raceStart']);
const tyre=B.topByAttribute(items,'tyreUse',10);
assert(tyre.length>0&&tyre.length<=10);
assert(tyre.every((x,i)=>i===0||tyre[i-1].stats.tyreUse>=x.stats.tyreUse),'ordem decrescente');
assert(!tyre.some(x=>x.disputed),'itens em disputa ficam fora');
assert(tyre.every(x=>items.includes(x)),'somente itens do catálogo');
const tabs=B.attributeTabs(items,{car:'power',driver:'tyreUse'},ctx.GBRBoostCatalog.attributes);
assert.deepEqual([...tabs.slice(0,2)],['power','tyreUse'],'atributos da pista primeiro');

// 6) Integração estática: montador e duelos usam as opções; salvamento bloqueado no modo simulação.
const builder=read('builder-plus.js');
for(const needle of ['optionsHTML(\'builder\')','installDuelOptions','renderDuelWithOptions','MAX_SAVE_MSG','featuredBadge'])assert(builder.includes(needle),'builder-plus.js sem '+needle);
assert(/if\(!prep\|\|\(!prep\.customParts&&!prep\.customDrivers\)\)return;/.test(builder),'Duelos com opções padrão mantêm a saída original');
console.log('PASS: opções de recomendação (níveis, filtro, destaque único) e Top 10 de boosts.');
