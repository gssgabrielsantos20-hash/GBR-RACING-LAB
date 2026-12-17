/* GBR Racing Lab — Otimizador pelo inventário (16/12/2026).
   Calcula, só com as cartas que o usuário marcou como suas, a melhor montagem para cada foco de
   carro (Velocidade, Curvas, Unidade de potência), pura e combinada com Qualificação, e a melhor
   dupla de pilotos para o foco de piloto escolhido.
   - Somente leitura: não grava nada na garagem; salvar passa pelo fluxo existente de Favoritos.
   - Pontuação: reaproveita GBRCore.scorePart / GBRCore.trackWeights / GBRCore.profiles (app.js) e
     GBRDuelEngineer.distinctDrivers. Os valores abaixo são apenas fallback idêntico para testes em Node.
   - Busca exata: a pontuação do Montador é aditiva por peça e a regra é uma peça por categoria, sem
     restrição cruzada; logo o máximo por categoria é o ótimo global (equivale à busca exaustiva). */
(()=>{'use strict';
const root=typeof window!=='undefined'?window:globalThis;
const n=v=>Number.isFinite(Number(v))?Number(v):0;
const CATEGORIES=Object.freeze(['Suspensão','Motor','Asa traseira','Asa dianteira','Freios','Câmbio','Bateria']);
const CAR_FOCUS=Object.freeze([['speed','Velocidade'],['corner','Curvas'],['power','Unidade de potência']]);
const DRIVER_FOCUS=Object.freeze([['overtaking','Ultrapassagem'],['defending','Defesa'],['raceStart','Início de corrida'],['tyreUse','Gerenciamento de pneus']]);
const DRIVER_FIELDS=Object.freeze(['overtaking','defending','qualifying','raceStart','tyreUse']);
// Fallback = cópia literal de app.js (trackWeights e profiles.qualifying). Teste garante paridade.
const FALLBACK_TRACK=car=>({speed:car==='speed'?65:12,corner:car==='corner'?65:12,power:car==='power'?65:12,qualifying:11});
const FALLBACK_QUALIFYING=Object.freeze({speed:20,corner:20,power:15,qualifying:45});
const core=()=>root.GBRCore||null;
function focusWeights(car){const fn=core()?.trackWeights;return typeof fn==='function'?{...fn(car)}:FALLBACK_TRACK(car);}
function qualifyingProfile(){const p=core()?.profiles?.qualifying;return p?{...p}:{...FALLBACK_QUALIFYING};}
/** Pesos do cenário. "Foco + Qualificação" = média simples dos dois perfis já existentes no Montador
    (prioridade de pista do foco e perfil "Classificação"); nenhuma constante nova de jogo. */
function carWeights(car,withQualifying){
 const base=focusWeights(car);if(!withQualifying)return base;
 const q=qualifyingProfile(),out={};
 for(const k of ['speed','corner','power','qualifying'])out[k]=(n(base[k])+n(q[k]))/2;
 return out;
}
function scorePart(p,w){
 const fn=core()?.scorePart;
 if(typeof fn==='function')return fn(p,w,'none');
 const sum=n(w.speed)+n(w.corner)+n(w.power)+n(w.qualifying)||1;
 return (n(p.speed)*n(w.speed)+n(p.corner)*n(w.corner)+n(p.power)*n(w.power)+n(p.qualifying)*n(w.qualifying))/sum;
}
function requiredFor(series){return Number(series)<=3?CATEGORIES.filter(c=>c!=='Bateria'):CATEGORIES.slice();}
function eligibleParts(garage,series){
 return (Array.isArray(garage?.parts)?garage.parts:[]).filter(p=>p&&p.owned===true&&n(p.level)>0&&n(p.series)<=Number(series)&&typeof p.category==='string');
}
// Desempate determinístico: maior pontuação, maior Qualificação, menor tempo de pit, nome.
function better(a,b,w){
 const d=scorePart(b,w)-scorePart(a,w);if(Math.abs(d)>1e-9)return d;
 return n(b.qualifying)-n(a.qualifying)||n(a.pit)-n(b.pit)||String(a.name).localeCompare(String(b.name),'pt-BR')||String(a.id).localeCompare(String(b.id));
}
function buildFor(garage,{series=12,weights}={}){
 const required=requiredFor(series),pool=eligibleParts(garage,series);
 const chosen=[],missing=[];
 for(const category of required){
  const best=pool.filter(p=>p.category===category).sort((a,b)=>better(a,b,weights))[0];
  if(best)chosen.push(best);else missing.push(category);
 }
 const totals={speed:0,corner:0,power:0,qualifying:0,pit:0};
 for(const p of chosen)for(const k of Object.keys(totals))totals[k]+=n(p[k]);
 totals.pit=Math.round(totals.pit*100)/100;
 const score=Math.round(chosen.reduce((s,p)=>s+scorePart(p,weights),0)*10)/10;
 return {chosen,required,missing,totals,score,complete:missing.length===0};
}
function driverScore(d,focus){return .65*n(d[focus])+DRIVER_FIELDS.reduce((s,k)=>s+.07*n(d[k]),0);}
function bestPair(garage,focus,series=12){
 const eng=root.GBRDuelEngineer?.distinctDrivers;
 let picks;
 if(typeof eng==='function')picks=eng(garage,focus,Number(series));
 else{
  const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const rows=(garage?.drivers||[]).filter(d=>d&&d.owned&&n(d.level)>0&&n(d.series)<=Number(series)).map(d=>({d,s:driverScore(d,focus)})).sort((a,b)=>b.s-a.s);
  picks=[];const seen=new Set();
  for(const r of rows){const id=norm(r.d.name).split(' ').pop();if(!id||seen.has(id))continue;picks.push(r.d);seen.add(id);if(picks.length===2)break;}
 }
 picks=(picks||[]).slice(0,2);
 const focusTotal=picks.reduce((s,d)=>s+n(d[focus]),0);
 const score=Math.round(picks.reduce((s,d)=>s+driverScore(d,focus),0)*10)/10;
 return {focus,drivers:picks,focusTotal,score,complete:picks.length===2};
}
function run(garage,{series=12,driverFocus='overtaking'}={}){
 const s=Math.min(12,Math.max(1,Math.trunc(n(series))||12));
 const focus=DRIVER_FOCUS.some(([k])=>k===driverFocus)?driverFocus:'overtaking';
 const builds=[];
 for(const [car,label] of CAR_FOCUS)for(const q of [false,true]){
  const weights=carWeights(car,q);
  builds.push({id:car+(q?'+q':''),car,withQualifying:q,label:q?label+' + Qualificação':label,weights,...buildFor(garage,{series:s,weights})});
 }
 return {series:s,builds,pair:bestPair(garage,focus,s)};
}

/* ---------------- Interface (montada sozinha na aba Garagem) ---------------- */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RAR={Common:'Comum',Rare:'Rara',Epic:'Épica',Legendary:'Lendário',Special:'Edição especial'};
let last=null;
function toast(msg){const el=document.getElementById('toast');if(!el)return;el.textContent=msg;el.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.add('hide'),3300);}
function buildCard(b,i){
 const stat=(k,l)=>`<span><small>${l}</small><b>${Math.round(n(b.totals[k]))}</b></span>`;
 const parts=b.chosen.map(p=>`<li><small>${esc(p.category)}</small><b>${esc(p.name)}</b><em>${esc(RAR[p.rarity]||p.rarity||'')} · Nv. ${esc(p.level)}</em></li>`).join('');
 const canSave=typeof root.GBRFavorites?.openFromBuilder==='function';
 const canOpen=typeof core()?.applyWeights==='function';
 return `<article class="gbr-opt-card${b.withQualifying?' is-q':''}"><header><span class="gbr-opt-tag">${b.withQualifying?'FOCO + QUALIF.':'FOCO'}</span><h4>${esc(b.label)}</h4><span class="gbr-opt-score" title="Soma das pontuações do Montador">${b.complete?esc(b.score.toFixed(1)):'—'}</span></header>
 <div class="gbr-opt-stats">${stat('speed','Vel.')}${stat('corner','Curvas')}${stat('power','U. pot.')}${stat('qualifying','Qualif.')}<span><small>Pit (s)</small><b>${esc(b.totals.pit.toFixed(2))}</b></span></div>
 ${b.missing.length?`<p class="gbr-opt-warn">Faltam peças possuídas para: ${esc(b.missing.join(', '))}.</p>`:''}
 <ol class="gbr-opt-parts">${parts}</ol>
 <div class="gbr-opt-actions">${canSave&&b.chosen.length?`<button type="button" class="btn outline" data-opt-save="${i}">★ Salvar em Meus setups</button>`:''}${canOpen?`<button type="button" class="btn outline" data-opt-open="${i}">Abrir no Montador</button>`:''}</div></article>`;
}
function pairCard(p){
 const label=DRIVER_FOCUS.find(([k])=>k===p.focus)?.[1]||p.focus;
 const rows=p.drivers.map((d,i)=>`<li><span class="gbr-opt-num">${i+1}</span><div><b>${esc(d.name)}</b><em>${esc(RAR[d.rarity]||d.rarity||'')}${d.editionLabel?' · '+esc(d.editionLabel):''} · Nv. ${esc(d.level)}</em><small>${esc(label)} <b>${esc(n(d[p.focus]))}</b> · Qualif. ${esc(n(d.qualifying))}</small></div></li>`).join('');
 return `<article class="gbr-opt-card gbr-opt-pair"><header><span class="gbr-opt-tag">PILOTOS</span><h4>Melhor dupla · ${esc(label)}</h4><span class="gbr-opt-score">${p.complete?esc(p.focusTotal):'—'}</span></header>
 ${p.complete?'':'<p class="gbr-opt-warn">São necessários dois pilotos possuídos (nível ≥ 1 e série compatível) com nomes diferentes.</p>'}<ol class="gbr-opt-drivers">${rows}</ol>
 <p class="gbr-opt-note">Critério do Engenheiro de Duelos: 65% do foco + 7% de cada atributo; não repete o mesmo piloto.</p></article>`;
}
function render(){
 const host=document.getElementById('gbrOptResult');if(!host)return;
 const garage=root.F1App?.getGarage?.();
 if(!garage){host.innerHTML='<p class="gbr-opt-warn">Garagem indisponível. Entre na sua conta ou abra a demonstração.</p>';return;}
 const series=document.getElementById('gbrOptSeries')?.value||12,driverFocus=document.getElementById('gbrOptDriver')?.value||'overtaking';
 last=run(garage,{series,driverFocus});
 const owned=eligibleParts(garage,last.series).length;
 host.innerHTML=`<p class="gbr-opt-meta">${owned} peça(s) elegível(is) até a Série ${last.series}. Pontuação = mesma escala do Montador (pit stop não penalizado). Não é simulação de corrida.</p>
 <div class="gbr-opt-grid">${pairCard(last.pair)}${last.builds.map(buildCard).join('')}</div>`;
 host.querySelectorAll('[data-opt-save]').forEach(btn=>btn.onclick=()=>{
  const b=last.builds[Number(btn.dataset.optSave)];if(!b)return;
  root.GBRFavorites.openFromBuilder({name:'Otimizador · '+b.label,trackId:'',parts:b.chosen,drivers:last.pair.drivers});
 });
 host.querySelectorAll('[data-opt-open]').forEach(btn=>btn.onclick=()=>{
  const b=last.builds[Number(btn.dataset.optOpen)];if(!b)return;
  const $=id=>document.getElementById(id);
  // Sem pista selecionada o Montador usa os pesos aplicados abaixo (não altera dados da garagem).
  if($('gbrBuildTrack'))$('gbrBuildTrack').value='';
  if($('seriesLimit'))$('seriesLimit').value=String(last.series);
  if($('pitMode'))$('pitMode').value='none';
  core().applyWeights(b.weights);
  if(typeof root.tab==='function')root.tab('builder');
  $('optimize')?.click();
  toast('Pesos de "'+b.label+'" aplicados no Montador. Escolha os pilotos no Montador se desejar.');
 });
}
function mount(){
 if(typeof document==='undefined')return false;
 const garage=document.getElementById('garage'),panel=garage?.querySelector('.panel');
 if(!panel||document.getElementById('gbrOptimizerPanel'))return !!panel;
 const box=document.createElement('details');box.id='gbrOptimizerPanel';box.className='gbr-opt';
 const seriesOpts=Array.from({length:12},(_,i)=>12-i).map(s=>`<option value="${s}">Série ${s}</option>`).join('');
 box.innerHTML=`<summary><span class="gbr-opt-chip">OTIMIZADOR</span><span><strong>Melhor montagem com o que você tem</strong><small>6 montagens (3 focos de carro, puros e + Qualificação) e a melhor dupla de pilotos</small></span></summary>
 <div class="gbr-opt-body"><div class="gbr-opt-controls"><div class="field"><label for="gbrOptSeries">Série</label><select id="gbrOptSeries">${seriesOpts}</select></div>
 <div class="field"><label for="gbrOptDriver">Foco do piloto</label><select id="gbrOptDriver">${DRIVER_FOCUS.map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
 <button type="button" class="btn primary" id="gbrOptRun">Calcular com minha garagem</button></div><div id="gbrOptResult" aria-live="polite"></div></div>`;
 const anchor=document.getElementById('garageBackup');
 anchor&&anchor.parentElement===panel?anchor.after(box):panel.prepend(box);
 document.getElementById('gbrOptRun').onclick=render;
 ['gbrOptSeries','gbrOptDriver'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{if(last)render();}));
 box.addEventListener('toggle',()=>{if(box.open&&!last)render();});
 return true;
}
const api=Object.freeze({CATEGORIES,CAR_FOCUS,DRIVER_FOCUS,carWeights,scorePart,buildFor,bestPair,run,mount,render,_fallback:{FALLBACK_TRACK,FALLBACK_QUALIFYING}});
root.GBROptimizer=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
}
})();
