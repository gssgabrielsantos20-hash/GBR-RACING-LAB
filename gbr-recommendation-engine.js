/* GBR 5.5.14 — motor determinístico pessoal; sem coleta oculta ou acesso a outras contas. */
(()=>{'use strict';
const CAR=Object.freeze(['speed','corner','power','qualifying']);
const LABEL=Object.freeze({speed:'Velocidade',corner:'Curvas',power:'Unidade de potência',qualifying:'Qualificação'});
const n=v=>Number.isFinite(Number(v))?Number(v):0;
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function normalizedWeights(weights){
 const w=Object.fromEntries(CAR.map(key=>[key,Math.max(0,Math.min(100,n(weights?.[key])))]));
 const sum=CAR.reduce((total,k)=>total+w[k],0);
 return sum>0?Object.fromEntries(CAR.map(k=>[k,100*w[k]/sum])):{speed:25,corner:25,power:25,qualifying:25};
}
function scoped(garage,series,trackId){
 if(!Number.isInteger(Number(series))||Number(series)<1||Number(series)>12||!trackId)return [];
 return (Array.isArray(garage?.raceAnalyses)?garage.raceAnalyses:[]).slice(-150).filter(r=>r&&Number(r.series)===Number(series)&&r.trackId===trackId&&['win','loss'].includes(r.result));
}
function evidence(garage,{series,trackId,baseWeights}={}){
 const base=normalizedWeights(baseWeights);
 const records=scoped(garage,series,trackId);
 const learning=window.GBRRaceLearning;
 const summary=learning?.summary?.(records,{series:Number(series),trackId})||{sample:0,wins:0,losses:0,patterns:[],quality:'insuficiente'};
 const snapshots=records.filter(r=>r.setupSnapshot?.parts?.length>=6&&r.setupSnapshot?.drivers?.length===2);
 const safe=summary.sample>=8&&summary.wins>=3&&summary.losses>=3;
 // Só elevar prioridades com histórico de composição imutável; dados antigos servem para contexto, não para treinamento.
 const canTest=safe&&snapshots.length>=6&&snapshots.filter(r=>r.result==='win').length>=3&&snapshots.filter(r=>r.result==='loss').length>=3;
 let weights={...base},reasons=[];
 if(canTest){
  const choices=(summary.patterns||[]).filter(p=>CAR.includes(p.key)&&p.gap>0&&p.observations>=6).slice(0,2);
  for(const p of choices){
   const desired=Math.min(6,Math.max(2,Math.round(p.gap/3)));
   // Modificação conservadora, máximo 6 pontos por atributo. Só sugere um teste, não afirma efeito causal.
   weights[p.key]+=desired;
   reasons.push({key:p.key,label:LABEL[p.key],observations:p.observations});
  }
  weights=normalizedWeights(weights);
 }
 const hasExperiment=canTest&&reasons.length>0;
 return {mode:hasExperiment?'experiment':'baseline',weights:hasExperiment?weights:base,baseWeights:base,
  sample:summary.sample||0,wins:summary.wins||0,losses:summary.losses||0,snapshots:snapshots.length,
  quality:summary.quality||'insuficiente',reasons,hasExperiment,
  message:hasExperiment?`Teste GBR baseado em ${summary.sample} corridas desta pista/série, sendo ${snapshots.length} com composição confirmada. É uma hipótese, não uma garantia.`:
  summary.sample===0?'Sem histórico nesta pista e série. O setup-base permanece ativo.':
  `Histórico de ${summary.sample} corridas. Dados ainda insuficientes para ajustar a recomendação automaticamente.`};
}
function eligibleFavorite(f,garage,series,trackId){
 if(!f||!trackId||String(f.trackId)!==String(trackId)||!Array.isArray(f.parts)||!Array.isArray(f.drivers)||f.drivers.length!==2)return null;
 const required=Number(series)<=3?6:7;
 if(f.parts.length!==required||new Set(f.parts.map(p=>p.category)).size!==required)return null;
 const selected=[],drivers=[];
 for(const part of f.parts){const actual=(garage.parts||[]).find(p=>p.owned&&p.id===part.id&&p.category===part.category&&p.rarity===part.rarity&&p.level===part.level&&n(p.series)<=Number(series));if(!actual||n(actual.level)<=0)return null;selected.push(actual);}
 for(const d of f.drivers){const actual=(garage.drivers||[]).find(p=>p.owned&&p.id===d.id&&p.rarity===d.rarity&&p.level===d.level&&n(p.series)<=Number(series));if(!actual||n(actual.level)<=0||drivers.some(x=>x.id===actual.id))return null;drivers.push(actual);}
 const totals={speed:0,corner:0,power:0,qualifying:0,pit:0};
 for(const p of selected)for(const k of Object.keys(totals))totals[k]+=n(p[k]);
 return {id:f.id,name:String(f.name||'').slice(0,64),chosen:selected,drivers,totals,required:selected.map(p=>p.category)};
}
function candidates(garage,{series,trackId,baseWeights}={}){
 const all=(Array.isArray(garage?.favoriteSetups)?garage.favoriteSetups:[]).map(f=>eligibleFavorite(f,garage,series,trackId)).filter(Boolean);
 const records=scoped(garage,series,trackId);
 return all.map(candidate=>{
  // Versões anteriores sem snapshot não comprovam a composição; cartas alteradas não herdam vitórias.
  const wins=records.filter(r=>r.favoriteId===candidate.id&&r.result==='win'&&r.setupSnapshot&&sameSnapshot(r.setupSnapshot,candidate));
  const allRelevant=records.filter(r=>r.favoriteId===candidate.id&&r.setupSnapshot&&sameSnapshot(r.setupSnapshot,candidate));
  return {...candidate,sample:allRelevant.length,wins:wins.length,rate:allRelevant.length?wins.length/allRelevant.length:null,validated:allRelevant.length>=10};
 });
}
function sameSnapshot(stored,candidate){
 const canon=(x,kind)=>JSON.stringify([String(x.id||''),String(x.name||''),String(x.rarity||''),String(x.editionLabel||''),String(x.category||''),Number(x.level),
  ...(kind==='parts'?['speed','corner','power','qualifying','pit']:['overtaking','defending','qualifying','raceStart','tyreUse']).map(k=>Math.round(n(x[k])*100)/100)]);
 if(!stored||!Array.isArray(stored.parts)||!Array.isArray(stored.drivers))return false;
 return stored.parts.length===candidate.chosen.length&&stored.drivers.length===candidate.drivers.length&&
 stored.parts.every((p,i)=>canon(p,'parts')===canon(candidate.chosen[i],'parts'))&&stored.drivers.every((d,i)=>canon(d,'drivers')===canon(candidate.drivers[i],'drivers'));
}
// Alternativas de pilotos para o GP, sem alterar o otimizador já validado.
// O perfil observado só habilita comparação após amostra suficiente por categoria/série.
function podiumPairs(garage,category,event,summary){
 if(!category||!event||event.rulesConfirmed===false||!summary?.adequate)return {eligible:false,pairs:[],reason:'Aguardando regras confirmadas e amostra mínima de observações da mesma categoria/série.'};
 const weights={
  grid:{qualifying:0.45,raceStart:0.35,defending:0.1,tyreUse:0.1},
  recovery:{overtaking:0.5,defending:0.2,tyreUse:0.2,raceStart:0.1},
  consistency:{tyreUse:0.45,defending:0.3,overtaking:0.15,qualifying:0.1}
 };
 const allowed=window.GBREvents?.isAllowedDriver;
 const available=(Array.isArray(garage?.drivers)?garage.drivers:[]).filter(d=>typeof allowed==='function'?allowed(d,event,category):
  d?.owned&&Number(d.level)>0&&Number(d.series)<=Number(category.series)&&
  (event.allowLegendary===true||d.rarity!=='Legendary')&&(event.allowSpecial===true||d.rarity!=='Special'));
 const normName=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const pairs=Object.entries(weights).map(([profile,weight])=>{
  const ordered=available.map(d=>({driver:d,score:Object.entries(weight).reduce((total,[k,v])=>total+(Number(d[k])||0)*v,0)})).sort((a,b)=>b.score-a.score||String(a.driver.name).localeCompare(String(b.driver.name),'pt-BR'));
  const picks=[];for(const item of ordered){if(picks.every(prev=>normName(prev.driver.name)!==normName(item.driver.name)))picks.push(item);if(picks.length===2)break}
  return {profile,drivers:picks.map(x=>({id:x.driver.id,name:x.driver.name,rarity:x.driver.rarity,level:x.driver.level,score:Math.round(x.score*10)/10})),complete:picks.length===2};
 });
 return {eligible:pairs.every(p=>p.complete),pairs,reason:'Ranking exploratório de atributos de pilotos próprios. Use as peças e bônus do Engenheiro de GP; não é simulação de tempos nem garantia de pódio.'};
}

// ---- Opções de cálculo (16/12/2026): níveis, filtro de Lendários/Especiais e destaques do evento ----
// Funções puras; só leem a garagem e as referências do catálogo. Nada aqui grava na garagem.
const PREFS_KEY='gbr-reco-prefs-v1';
const PART_STATS=Object.freeze(['speed','corner','power','qualifying','pit']);
const DRIVER_STATS=Object.freeze(['overtaking','defending','qualifying','raceStart','tyreUse']);
// Mesmas chaves que events-gp.js (withBonus): o bônus não incide sobre o tempo de pit.
const FEATURED_PART_KEYS=Object.freeze(['speed','corner','power','qualifying']);
const PART_CATEGORIES=Object.freeze(['Suspensão','Motor','Asa traseira','Asa dianteira','Freios','Câmbio','Bateria']);
// Padrão = comportamento anterior: níveis da garagem e sem filtro. O destaque só age com evento em andamento.
const DEFAULT_PREFS=Object.freeze({levelMode:'garage',excludeSpecial:false,featured:true});
function sanitizePrefs(p){return {levelMode:p?.levelMode==='max'?'max':'garage',excludeSpecial:p?.excludeSpecial===true,featured:p?.featured!==false}}
function storageOf(storage){try{return storage!==undefined?storage:globalThis.localStorage}catch{return null}}
function loadPrefs(storage){try{const raw=storageOf(storage)?.getItem?.(PREFS_KEY);return sanitizePrefs(raw?JSON.parse(raw):DEFAULT_PREFS)}catch{return sanitizePrefs(DEFAULT_PREFS)}}
function savePrefs(prefs,storage){const clean=sanitizePrefs(prefs);try{storageOf(storage)?.setItem?.(PREFS_KEY,JSON.stringify(clean))}catch{}return clean}
const localToday=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function referenceFor(item,kind,reference){
 if(!item)return null;
 const entries=Object.entries((kind==='parts'?reference?.parts:reference?.drivers)||{});
 for(const [key,ref] of entries){
  if(!ref||ref.rarity!==item.rarity||normalize(kind==='parts'?key:ref.name)!==normalize(item.name))continue;
  if(kind==='drivers'){
   const same=normalize(ref.editionLabel)===normalize(item.editionLabel)||
    (item.rarity==='Special'&&Boolean(globalThis.window?.GBRSpecialEditions?.equivalentEdition?.(item.editionLabel,ref.editionLabel)));
   if(!same)continue;
  }
  return ref;
 }
 return null;
}
// Maior nível com os cinco valores verificados. Nunca extrapola níveis ausentes.
function maxReferenceLevel(ref){
 let best=null;
 for(const [lvl,values] of Object.entries(ref?.levels||{})){
  const level=Number(lvl);
  if(!Number.isInteger(level)||level<1||!Array.isArray(values)||values.length!==5||values.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0))continue;
  if(!best||level>best.level)best={level,values};
 }
 return best;
}
const isLegendaryOrSpecial=d=>d?.rarity==='Legendary'||d?.rarity==='Special';
// Candidatos do cálculo. Modo "garage": exatamente o filtro anterior (posse, nível > 0, série).
// Modo "max": cada carta liberada até a série no maior nível de referência verificado;
// sem referência, usa a carta própria (se houver). Se a carta própria estiver acima da referência, prevalece.
function pool(garage,kind,{series=12,levelMode='garage',reference}={}){
 const S=Number(series)||12,stats=kind==='parts'?PART_STATS:DRIVER_STATS,out=[];
 for(const item of (Array.isArray(garage?.[kind])?garage[kind]:[])){
  if(!item)continue;
  const ownedOk=Boolean(item.owned)&&n(item.level)>0;
  if(levelMode!=='max'){if(ownedOk&&n(item.series)<=S)out.push(item);continue}
  const ref=referenceFor(item,kind,reference),top=maxReferenceLevel(ref);
  if(top&&(!ownedOk||top.level>n(item.level))){
   const unlock=n(ref.series)>0?n(ref.series):n(item.series);
   if(unlock<1||unlock>S)continue;
   const clone={...item,level:top.level,series:unlock,levelSource:'reference-max',garageLevel:n(item.level)};
   stats.forEach((k,i)=>clone[k]=top.values[i]);
   out.push(clone);
  }else if(ownedOk&&n(item.series)<=S)out.push({...item,levelSource:'garage'});
 }
 return out;
}
function filterDrivers(drivers,{excludeSpecial=false}={}){return (drivers||[]).filter(d=>d&&!(excludeSpecial&&isLegendaryOrSpecial(d)))}
// Evento vigente com destaques: mesma seleção de app.js garageFeaturedEvent, mas SÓ em andamento
// (o bônus do jogo só vale durante o evento) e só com featuredPercent numérico explícito.
function currentFeaturedEvent(events,today=localToday()){
 const ev=(Array.isArray(events)?events:[]).find(e=>e&&e.rulesConfirmed&&e.starts<=today&&today<=e.ends&&((e.partBoosts||[]).length||(e.driverBoosts||[]).length));
 if(!ev||ev.featuredPercent===null||ev.featuredPercent===undefined||ev.featuredPercent==='')return null;
 const percent=Number(ev.featuredPercent);
 if(!Number.isFinite(percent)||percent<=0||percent>100)return null;
 return {event:ev,percent,label:String(ev.label||ev.name||'Evento')};
}
// Aplica o percentual uma única vez: itens já marcados por GBREvents.boostedPart/Driver
// (eventFeatured/eventBoostPercentage) ou por esta função (featuredBonus) não recebem de novo.
function applyFeatured(item,kind,featured,matchers){
 if(!item||!featured)return item;
 if(item.featuredBonus>0||item.eventFeatured===true||n(item.eventBoostPercentage)>0)return item;
 const match=kind==='parts'?matchers?.isFeaturedPart:matchers?.isFeaturedDriver;
 let ok=false;try{ok=typeof match==='function'&&Boolean(match(item,featured.event))}catch{ok=false}
 if(!ok)return item;
 const clone={...item,featuredBonus:featured.percent,featuredEvent:featured.label};
 for(const k of (kind==='parts'?FEATURED_PART_KEYS:DRIVER_STATS))clone[k]=n(item[k])*(1+featured.percent/100);
 return clone;
}
function scorePart(p,w,pit){const sum=Object.values(w||{}).reduce((a,b)=>a+n(b),0)||1;return ((n(p.speed)*n(w.speed)+n(p.corner)*n(w.corner)+n(p.power)*n(w.power)+n(p.qualifying)*n(w.qualifying))/sum)-(pit==='strong'?30:pit==='soft'?10:0)*n(p.pit)}
// Mesmo critério de app.js optimize(), porém sobre a lista de candidatos recebida.
function optimizeParts(parts,weights,series=12,pit='none',scoreFn){
 const S=Number(series)||12,score=typeof scoreFn==='function'?scoreFn:scorePart;
 const required=S<=3?PART_CATEGORIES.filter(c=>c!=='Bateria'):[...PART_CATEGORIES];
 const chosen=required.map(category=>(parts||[]).filter(p=>p&&p.category===category&&n(p.level)>0&&n(p.series)<=S).sort((a,b)=>score(b,weights,pit)-score(a,weights,pit))[0]).filter(Boolean);
 const totals={speed:0,corner:0,power:0,qualifying:0,pit:0};
 chosen.forEach(p=>Object.keys(totals).forEach(k=>totals[k]+=n(p[k])));
 return {chosen,totals,required};
}
// Uma pessoa não entra duas vezes na dupla (ex.: Hamilton Raro e Épico no modo nível máximo).
function driverIdentity(d){return normalize(d?.name).replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).pop()||''}
function distinctTop(sorted,count=2){const out=[],seen=new Set();for(const d of sorted){const id=driverIdentity(d);if(!id||seen.has(id))continue;seen.add(id);out.push(d);if(out.length===count)break}return out}
// Monta tudo para a tela: candidatos, evento em destaque e se o cálculo difere do padrão anterior.
function prepare(garage,{series=12,prefs,reference,events,matchers,today}={}){
 const p=sanitizePrefs(prefs);
 const featured=p.featured?currentFeaturedEvent(events,today):null;
 const availableFeatured=currentFeaturedEvent(events,today);
 const parts=pool(garage,'parts',{series,levelMode:p.levelMode,reference}).map(x=>applyFeatured(x,'parts',featured,matchers));
 const drivers=filterDrivers(pool(garage,'drivers',{series,levelMode:p.levelMode,reference}),p).map(x=>applyFeatured(x,'drivers',featured,matchers));
 const boostedParts=parts.filter(x=>x.featuredBonus>0).length,boostedDrivers=drivers.filter(x=>x.featuredBonus>0).length;
 return {prefs:p,parts,drivers,featured,availableFeatured,boostedParts,boostedDrivers,
  customParts:p.levelMode==='max'||boostedParts>0,
  customDrivers:p.levelMode==='max'||p.excludeSpecial||boostedDrivers>0};
}
const options=Object.freeze({PREFS_KEY,DEFAULT_PREFS,sanitizePrefs,loadPrefs,savePrefs,referenceFor,maxReferenceLevel,pool,filterDrivers,isLegendaryOrSpecial,currentFeaturedEvent,applyFeatured,scorePart,optimizeParts,driverIdentity,distinctTop,prepare});

window.GBRRecommendations=Object.freeze({CAR,LABEL,evidence,candidates,eligibleFavorite,normalizedWeights,sameSnapshot,podiumPairs,options});
})();
