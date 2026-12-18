/* GBR Racing Lab — Simulador de chuva por trechos (16/12/2026).
   Entrada como o jogo mostra: trechos de chuva por volta (ex.: voltas 3 a 5), não soma de tempos.
   Regras usadas (somente as existentes no repositório):
   - compostos soft/medium/hard/wet = Macio/Médio/Duro/Chuva (gbr-learning-model.js COMPOUNDS; app.js TRACK_TYRE);
   - trecho com chuva → pneu de Chuva; trecho seco → pneu seco (events-gp.js strategyHtml; app.js renderTrackStrategies);
   - parada "ao final da volta X" e stints de tyreStints (gbr-learning-model.js);
   - durabilidade por composto informada pelo usuário e divisão em stints (gbr-pre-gp-engine.js buildPlan; app.js trackPlans);
   - evitar pit simultâneo dos dois pilotos (gbr-pre-gp-engine.js pitAdvice) → GBRPitEstimate.doublePit.
   NÃO modelado: secagem da pista, intensidade da chuva, pneu intermediário (não existe no catálogo do app),
   tempo de pit, desgaste por volta e probabilidade de chuva. Nada é salvo; sem rede. */
(()=>{'use strict';
const TYRE={soft:'Macio',medium:'Médio',hard:'Duro',wet:'Chuva',dry:'Seco (Macio/Médio/Duro)'};
const badge=k=>({soft:1,medium:1,hard:1,wet:1})[k]?`<span class="tyre-badge tyre-badge--${k}" aria-hidden="true">${({soft:'S',medium:'M',hard:'H',wet:'W'})[k]}</span>`:'';
const DRY=['soft','medium','hard'];
const MAX_LAPS=100;
const NOT_MODELED=Object.freeze([
 'Secagem da pista não é modelada: a condição muda exatamente nas voltas informadas.',
 'Intensidade da chuva não é modelada (o app não tem esse dado).',
 'Pneu intermediário não está no catálogo de compostos do app (Macio, Médio, Duro, Chuva).',
 'Tempo de pit, fila no box e desgaste por volta não são modelados.'
]);
const int=v=>{if(v===''||v===null||v===undefined)return NaN;const n=Number(v);return Number.isInteger(n)?n:NaN};
// Valida os trechos de chuva contra o total de voltas da pista.
function validateSegments(segments,totalLaps){
 const total=int(totalLaps),errors=[];
 if(!Number.isInteger(total)||total<1||total>MAX_LAPS)return {valid:false,errors:[`Informe o total de voltas da corrida (1 a ${MAX_LAPS}).`],segments:[]};
 const list=Array.isArray(segments)?segments:[];
 if(!list.length)return {valid:false,errors:['Nenhum trecho de chuva informado. Adicione ao menos um trecho (ex.: voltas 3 a 5).'],segments:[]};
 const clean=[];
 list.forEach((s,i)=>{
  const from=int(s?.from),to=int(s?.to),n=i+1;
  if(Number.isNaN(from)||Number.isNaN(to)){errors.push(`Trecho ${n}: preencha a volta inicial e a final com números inteiros.`);return;}
  if(from<1||to<1)errors.push(`Trecho ${n}: as voltas começam em 1.`);
  else if(from>total||to>total)errors.push(`Trecho ${n}: a corrida tem ${total} voltas; o trecho ${from}–${to} passa do total.`);
  else if(from>to)errors.push(`Trecho ${n}: a volta inicial (${from}) é maior que a final (${to}).`);
  else clean.push({from,to,index:n});
 });
 clean.sort((a,b)=>a.from-b.from||a.to-b.to);
 for(let i=1;i<clean.length;i++){
  const p=clean[i-1],c=clean[i];
  if(c.from<=p.to)errors.push(`Trechos ${p.index} (${p.from}–${p.to}) e ${c.index} (${c.from}–${c.to}) se sobrepõem.`);
 }
 return errors.length?{valid:false,errors,segments:[]}:{valid:true,errors:[],segments:clean.map(({from,to})=>({from,to}))};
}
function lifeOf(life,k){const v=Number(life?.[k]);return Number.isInteger(v)&&v>=1&&v<=MAX_LAPS?v:null}
// Divide uma fase em stints pela durabilidade informada (mesma lógica do pneu de chuva em gbr-pre-gp-engine.js).
function splitPhase(phase,life){
 if(phase.condition==='wet'){
  const l=lifeOf(life,'wet');
  if(!l)return {stints:[{compound:'wet',laps:phase.laps}],known:false,alternatives:[]};
  const st=[];let r=phase.laps;while(r>0){const n=Math.min(r,l);st.push({compound:'wet',laps:n});r-=n;}
  return {stints:st,known:true,alternatives:[]};
 }
 const opts=DRY.map(k=>({k,l:lifeOf(life,k)})).filter(x=>x.l);
 if(!opts.length)return {stints:[{compound:'dry',laps:phase.laps}],known:false,alternatives:[]};
 // Menos paradas: o composto seco de maior durabilidade informada. Empates ficam como alternativas (sem presumir ritmo).
 const count=x=>Math.ceil(phase.laps/x.l),best=Math.min(...opts.map(count));
 const tied=opts.filter(x=>count(x)===best),pick=tied.sort((a,b)=>b.l-a.l)[0];
 const st=[];let r=phase.laps;while(r>0){const n=Math.min(r,pick.l);st.push({compound:pick.k,laps:n});r-=n;}
 return {stints:st,known:true,alternatives:tied.filter(x=>x.k!==pick.k).map(x=>x.k)};
}
/**
 * simulate({totalLaps, segments, life, drying})
 * drying: parâmetro reservado {enabled:false, lapsToDry:null}. Desligado por padrão e sem regra
 * no repositório; quando um caller ativar com lapsToDry inteiro, as voltas seguintes ao trecho de chuva
 * continuam molhadas (conservador). A UI não ativa.
 */
function simulate({totalLaps,segments,life=null,drying={enabled:false,lapsToDry:null}}={}){
 const v=validateSegments(segments,totalLaps);
 if(!v.valid)return {valid:false,errors:v.errors,notModeled:NOT_MODELED.slice()};
 const total=int(totalLaps),wet=Array(total).fill(false);
 for(const s of v.segments)for(let l=s.from;l<=s.to;l++)wet[l-1]=true;
 const notes=[];
 const dryLaps=drying?.enabled===true?int(drying.lapsToDry):NaN;
 if(Number.isInteger(dryLaps)&&dryLaps>0){
  for(const s of v.segments)for(let l=s.to+1;l<=Math.min(total,s.to+dryLaps);l++)wet[l-1]=true;
  notes.push(`Secagem experimental: ${dryLaps} volta(s) extra(s) molhada(s) após cada trecho (valor informado pelo chamador, não regra do jogo).`);
 }
 const phases=[];
 for(let l=1;l<=total;l++){const c=wet[l-1]?'wet':'dry',last=phases[phases.length-1];
  if(last&&last.condition===c){last.to=l;last.laps++;}else phases.push({from:l,to:l,laps:1,condition:c});}
 // Plano único derivado das fases; stints e paradas seguem a convenção "parada ao final da volta X".
 const stints=[],alternatives=[];let durabilityKnown=true;
 for(const ph of phases){const r=splitPhase(ph,life);if(!r.known)durabilityKnown=false;
  let from=ph.from;for(const s of r.stints){stints.push({from,to:from+s.laps-1,laps:s.laps,compound:s.compound,condition:ph.condition});from+=s.laps;}
  if(r.alternatives.length)alternatives.push({from:ph.from,to:ph.to,compounds:r.alternatives});}
 const stops=stints.slice(1).map((s,i)=>({lap:stints[i].to,compound:s.compound,reason:stints[i].condition!==s.condition?(s.condition==='wet'?'chuva começa':'pista seca'):'durabilidade'}));
 const plan={startCompound:stints[0].compound,stops:stops.map(({lap,compound})=>({lap,compound}))};
 const changes=stops.filter(s=>s.reason!=='durabilidade');
 if(!durabilityKnown)notes.push('Durabilidade dos pneus não informada para todas as fases: paradas extras por desgaste não foram calculadas (só as trocas de condição).');
 for(const ph of phases)if(ph.laps===1&&phases.length>1)notes.push(`Fase ${ph.condition==='wet'?'com chuva':'seca'} de 1 volta (volta ${ph.from}): trocar e destrocar pode não compensar; o custo da parada não é modelado.`);
 return {valid:true,errors:[],totalLaps:total,wetLaps:wet,phases,stints,stops,plan,changes,alternatives,durabilityKnown,notes,notModeled:NOT_MODELED.slice(),
  confidence:durabilityKnown?'condicional às durabilidades informadas e aos trechos de chuva informados':'estimativa: só trocas de condição'};
}
// Dois pilotos com o mesmo plano = pit duplo garantido; usa o módulo de pit para avaliar defasagem.
function teamPlan(result,life){
 if(!result?.valid)return null;
 const dp=window.GBRPitEstimate?.doublePit?.(result.plan,result.plan,{totalLaps:result.totalLaps,life,wetLaps:result.wetLaps})||null;
 return {pilot1:result.plan,pilot2:result.plan,doublePit:dp};
}

/* ---------- UI (monta-se sozinha dentro do Pit Wall) ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={total:'',segments:[{from:'',to:''}],life:{soft:'',medium:'',hard:'',wet:''}};
function ensureCss(){
 if(typeof document==='undefined'||document.querySelector('link[href^="gbr-rain-sim.css"]'))return;
 const l=document.createElement('link');l.rel='stylesheet';l.href='gbr-rain-sim.css';document.head.appendChild(l);
}
function segRows(){return state.segments.map((s,i)=>`<div class="gbrrs-seg" data-seg="${i}"><label>Da volta<input type="number" inputmode="numeric" min="1" step="1" data-seg-from="${i}" value="${esc(s.from)}"></label><label>Até a volta<input type="number" inputmode="numeric" min="1" step="1" data-seg-to="${i}" value="${esc(s.to)}"></label><button type="button" class="btn outline gbrrs-del" data-seg-del="${i}" aria-label="Remover trecho ${i+1}">Remover</button></div>`).join('')}
function lifeNum(){return Object.fromEntries(Object.entries(state.life).map(([k,v])=>[k,v===''?null:Number(v)]))}
const span=(a,b)=>a===b?`volta ${a}`:`voltas ${a}–${b}`;
function planText(plan,total){
 let from=1,c=plan.startCompound;
 return [...plan.stops,{lap:total}].map(s=>{const t=`${TYRE[c]||c} (${span(from,s.lap)})`;from=s.lap+1;c=s.compound;return t}).join(' → ');
}
function renderResult(){
 const out=document.getElementById('gbrrs-result');if(!out)return;
 if(state.total===''){out.innerHTML='<p class="gbrpw-muted">Informe o total de voltas e os trechos de chuva para ver as trocas de pneu.</p>';return;}
 const r=simulate({totalLaps:state.total,segments:state.segments,life:lifeNum()});
 if(!r.valid){out.innerHTML=`<div class="gbrpw-warning" role="alert">${r.errors.map(e=>`<p>${esc(e)}</p>`).join('')}</div>`;return;}
 const team=teamPlan(r,lifeNum()),dp=team?.doublePit;
 const strip=`<div class="gbrrs-strip" role="img" aria-label="Condição por volta">${r.wetLaps.map((w,i)=>`<span class="gbrrs-lap ${w?'wet':'dry'}" title="Volta ${i+1}: ${w?'chuva':'seca'}">${i+1}</span>`).join('')}</div>`;
 const stints=r.stints.map(s=>`<li>${badge(s.compound)}<b>${esc(TYRE[s.compound]||s.compound)}</b> · ${span(s.from,s.to)} · ${s.condition==='wet'?'chuva':'seco'}</li>`).join('');
 const stops=r.stops.length?r.stops.map(s=>`<li>Parar ao final da volta <b>${s.lap}</b> → ${badge(s.compound)}${esc(TYRE[s.compound]||s.compound)} <small>(${esc(s.reason)})</small></li>`).join(''):'<li>Sem paradas necessárias pelas condições informadas.</li>';
 const alt=r.alternatives.map(a=>`<p class="gbrpw-muted">Voltas ${a.from}–${a.to}: ${esc(a.compounds.map(k=>TYRE[k]).join(', '))} dá o mesmo número de paradas; ritmo de cada composto não é modelado.</p>`).join('');
 let pit='';
 if(dp?.risk){pit=`<div class="gbrpw-warning gbrrs-pit"><b>Pit duplo:</b> ${esc(dp.message)}${dp.suggestion?'':'<br><small>Defasagem não sugerida: '+esc((dp.options.find(o=>o.status==='nao-avaliavel')?.reasons||['o modelo não consegue avaliar a troca com segurança.'])[0])+'</small>'}</div>`;}
 out.innerHTML=`${strip}<div class="gbrpw-two"><div><h4>Stints recomendados</h4><ul class="gbrpw-list">${stints}</ul></div><div><h4>Trocas de pneu</h4><ul class="gbrpw-list">${stops}</ul></div></div>${alt}
 <p class="gbrpw-muted"><b>Piloto 1 e 2 (mesmo plano):</b> ${esc(planText(r.plan,r.totalLaps))}</p>${pit}
 <p class="gbrpw-muted">Confiança: ${esc(r.confidence)}.</p>${r.notes.map(n=>`<p class="gbrpw-muted">${esc(n)}</p>`).join('')}
 <details><summary>Não modelado</summary><ul class="gbrpw-list">${r.notModeled.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></details>`;
}
function renderForm(root){
 root.querySelector('#gbrrs-segs').innerHTML=segRows();renderResult();
}
function mount(){
 if(typeof document==='undefined')return false;
 const host=document.getElementById('gbr-pit-wall');if(!host||document.getElementById('gbrrs'))return false;
 ensureCss();
 const grid=host.querySelector('.gbrpw-grid')||host;
 const sec=document.createElement('section');sec.id='gbrrs';sec.className='gbrpw-module gbrpw-wide gbrrs';sec.setAttribute('aria-labelledby','gbrrs-head');
 sec.innerHTML=`<div class="gbrpw-section-kicker">06 / ESTRATÉGIA</div><h2 id="gbrrs-head">Simulador de chuva por trechos</h2>
 <p class="gbrpw-sub">Informe os trechos de chuva por volta, como o jogo mostra (ex.: chuva das voltas 3 a 5). O app indica quando trocar entre pneu seco e de Chuva. <b>Secagem da pista não é modelada.</b></p>
 <div class="gbrpw-fields"><label>Total de voltas da corrida<input id="gbrrs-total" type="number" inputmode="numeric" min="1" max="100" step="1" placeholder="Ex.: 8"></label></div>
 <div id="gbrrs-segs"></div>
 <div class="gbrpw-actions"><button type="button" class="btn outline" id="gbrrs-add">Adicionar trecho de chuva</button></div>
 <details class="gbrpw-more"><summary>Durabilidade dos pneus (opcional, em voltas)</summary><p class="gbrpw-muted">Valores informados por você, como no perfil de pista. Sem eles, só as trocas de condição são calculadas.</p>
 <div class="gbrpw-fields gbrrs-life">${['soft','medium','hard','wet'].map(k=>`<label>${TYRE[k]}<input type="number" inputmode="numeric" min="1" max="100" step="1" data-life="${k}" placeholder="voltas"></label>`).join('')}</div></details>
 <div id="gbrrs-result" aria-live="polite"></div>`;
 grid.appendChild(sec);
 sec.addEventListener('input',e=>{const t=e.target;
  if(t.id==='gbrrs-total')state.total=t.value;
  else if(t.dataset.segFrom!==undefined)state.segments[+t.dataset.segFrom].from=t.value;
  else if(t.dataset.segTo!==undefined)state.segments[+t.dataset.segTo].to=t.value;
  else if(t.dataset.life)state.life[t.dataset.life]=t.value;
  renderResult();});
 sec.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='gbrrs-add'){if(state.segments.length<20)state.segments.push({from:'',to:''});renderForm(sec);}
  else if(t.dataset.segDel!==undefined){state.segments.splice(+t.dataset.segDel,1);if(!state.segments.length)state.segments.push({from:'',to:''});renderForm(sec);}});
 renderForm(sec);
 return true;
}
window.GBRRainSim=Object.freeze({validateSegments,simulate,teamPlan,mount,NOT_MODELED});
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}
})();
