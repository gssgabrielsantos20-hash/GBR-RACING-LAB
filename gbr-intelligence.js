/* GBR Racing Lab — Inteligência de duelos 2026, modo de leitura; nenhuma alteração no Supabase ou nas garagens. */
(()=>{
'use strict';
// Capturas do jogo enviadas em 18/11/2026: confirmam circuito, voltas e focos das Séries 10–12.
// O vídeo NÃO exibe clima: usar null, nunca converter para seco ou misto por inferência.
// Mantida como histórico da janela 18/11–01/12 (testes e auditoria); nunca exibida fora da janela.
const SERIES_ROTATIONS={
 10:{
  guide:'https://www.allclash.com/BEAT-SERIES-10-IN-F1-CLASH-BEST-CAR-SETUP-DRIVERS-PIT-STOP-STRATEGY-REC-BOOSTERS/',
  updated:'2026-11-18',checked:'18/11/2026',label:'Duelos — Série 10',
  notice:'Rotação registrada a partir das capturas do jogo enviadas em 18/11/2026. Janela de aproximadamente 14 dias indicada pelo contador. Clima não informado; não inferir.',
  rotation:[
   {id:'miami',name:'Miami',driver:'overtaking',car:'speed',weather:null,laps:6},
   {id:'las-vegas',name:'Las Vegas',driver:'overtaking',car:'speed',weather:null,laps:6},
   {id:'singapore',name:'Singapura',driver:'raceStart',car:'speed',weather:null,laps:6},
   {id:'barcelona',name:'Barcelona',driver:'tyreUse',car:'speed',weather:null,laps:10},
   {id:'lusail',name:'Lusail',driver:'raceStart',car:'speed',weather:null,laps:5}
  ]
 },
 11:{
  guide:'https://www.allclash.com/beat-series-11-in-f1-clash-best-car-setup-drivers-pit-stop-strategy-rec-boosters/',
  updated:'2026-11-18',checked:'18/11/2026',label:'Duelos — Série 11',
  notice:'Rotação registrada a partir das capturas do jogo enviadas em 18/11/2026. Janela de aproximadamente 14 dias indicada pelo contador. Clima não informado; não inferir.',
  rotation:[
   {id:'spielberg',name:'Spielberg',driver:'raceStart',car:'corner',weather:null,laps:7},
   {id:'melbourne',name:'Melbourne',driver:'raceStart',car:'corner',weather:null,laps:9},
   {id:'madrid',name:'Madrid',driver:'overtaking',car:'corner',weather:null,laps:6},
   {id:'suzuka',name:'Suzuka',driver:'tyreUse',car:'corner',weather:null,laps:5}
  ]
 },
 12:{
  guide:'https://www.allclash.com/beat-series-12-in-f1-clash-best-car-setup-drivers-pit-stop-strategy-rec-boosters/',
  updated:'2026-11-18',checked:'18/11/2026',label:'Duelos — Série 12',
  notice:'Rotação registrada a partir das capturas do jogo enviadas em 18/11/2026. Janela de aproximadamente 14 dias indicada pelo contador. Clima não informado; não inferir.',
  rotation:[
   {id:'shanghai',name:'Shanghai',driver:'defending',car:'power',weather:null,laps:7},
   {id:'sakhir',name:'Sakhir',driver:'tyreUse',car:'power',weather:null,laps:8},
   {id:'baku',name:'Baku',driver:'tyreUse',car:'power',weather:null,laps:7},
   {id:'mexico',name:'Cidade do México',driver:'tyreUse',car:'power',weather:null,laps:9}
  ]
 }
};
// Rotação 02/12–15/12/2026: pistas e atributos de guia em vídeo da comunidade (02/12/2026),
// coerentes com o anúncio oficial (S10 Ultrapassagem, S11 Largada, S12 Defesa). Voltas só quando ditas no vídeo;
// as hesitantes ficam marcadas e as ausentes ficam nulas. Clima não informado.
const DEC_SERIES_ROTATIONS={
 10:{guide:'',updated:'2026-12-02',checked:'02/12/2026',communityGuide:{drivers:'Filtrar por Ultrapassagem: Lawson e Russell (Série 9) e Bortoleto (boa largada).',setup:'Quem está chegando: base mista de unidade de potência, velocidade e curvas. Quem já está na série: priorizar velocidade e curvas; DriveOS (10% no início) para mais qualificação, ou Hotfix/Axis 3000 no motor.',boosts:'Livewire Plus, Tango, Cranberry, Unstoppable, Ghoulfuel, Dragon, Rooster e Hex.'},label:'Duelos — Série 10',
  notice:'Rotação de 02/12 a 15/12/2026 a partir de guia em vídeo da comunidade e do anúncio oficial da Hutch (atributo do piloto: Ultrapassagem). Voltas de Abu Dhabi não informadas; São Paulo com 5 voltas a confirmar no jogo. Clima não informado.',
  rotation:[
   {id:'hungaroring',name:'Hungaroring',driver:'overtaking',car:'corner',weather:null,laps:8,tips:{dry:'4 médios / 4 médios nas Séries 10–11 (macios na Série 12).',wet:'4 chuva / 4 chuva; com bons pilotos, 5 chuva ou undercut de 3 chuva.',plan:'Conservar nas duas áreas azuis, atacar nas curvas; Overtake Mode na reta dos boxes ou entre as curvas 4 e 5.'}},
   {id:'spa',name:'Spa',driver:'overtaking',car:'power',weather:null,laps:6,tips:{dry:'3 médios / 3 médios abaixo de 75 de gerenciamento de pneus; 3 macios / 3 macios a partir de 75.',wet:'3 chuva / 3 chuva.',plan:'Conservar nas retas, atacar nas curvas e no setor do meio; Overtake Mode do topo da Eau Rouge até a subida.'}},
   {id:'abu-dhabi',name:'Abu Dhabi',driver:'overtaking',car:'speed',weather:null,laps:null,tips:{dry:'4 duros / 4 duros a partir de ~65–70 de gerenciamento de pneus; abaixo disso, 2 paradas.',wet:'Sem chuva prevista no guia.',plan:'Três zonas de conservação; atacar com unidade de potência e usar Overtake Mode nas retas.'}},
   {id:'sao-paulo',name:'São Paulo',driver:'overtaking',car:'power',weather:null,laps:5,lapsUncertain:true,tips:{dry:'Stints curtos 3–2.',wet:'3–2 também na chuva.',plan:'Conservar nas retas, atacar nas curvas; Overtake Mode na reta principal ou entre as curvas 3 e 4.'}}
  ]},
 11:{guide:'',updated:'2026-12-02',checked:'02/12/2026',communityGuide:{drivers:'Filtrar por Largada: Pérez e Ocon para quem está chegando; Bearman e Antonelli (boa qualificação), Alonso e Bortoleto.',setup:'Base puxada para curvas (funciona bem também nas pistas de unidade de potência): Spare Pack, Bounce e Overdrive; DriveOS para mais qualificação ou Flashpoint no lugar de Leading Edge para equilibrar velocidade e curvas.',boosts:'Herald, Hook, Prince, Nazar, Timeless, Overcharge, Street Shark, Heartbreaker, Firework, Surf, Launch Pad e Rooster.'},label:'Duelos — Série 11',
  notice:'Rotação de 02/12 a 15/12/2026 a partir de guia em vídeo da comunidade e do anúncio oficial da Hutch (atributo do piloto: Largada). Clima não informado.',
  rotation:[
   {id:'austin',name:'Austin',driver:'raceStart',car:'corner',weather:null,laps:6,tips:{dry:'3 macios / 3 macios com ~65 de gerenciamento de pneus; senão, médios.',wet:'3 chuva / 3 chuva.',plan:'Overtake Mode na reta de trás ou do último setor à reta principal; fora disso, conservar e atacar nos trechos vermelhos.'}},
   {id:'melbourne',name:'Melbourne',driver:'raceStart',car:'corner',weather:null,laps:9,tips:{dry:'3 macios / 3 macios / 3 macios.',wet:'5 chuva é difícil; preferir 3–3–3 ou 4–3–2.',plan:'Conservar em dois pontos, atacar nos trechos vermelhos; Overtake Mode no setor do meio ou na reta principal.'}},
   {id:'singapore',name:'Singapura',driver:'raceStart',car:'speed',weather:null,laps:6,tips:{dry:'3 duros / 3 duros ou 2 médios / 2 médios / 2 médios (médios em 2 stints só com ~85 de pneus).',wet:'3 chuva / 3 chuva a partir de 85; senão, 2 paradas.',plan:'Conservar nas retas e atacar nas curvas.'}},
   {id:'montreal',name:'Montreal',driver:'raceStart',car:'power',weather:null,laps:8,tips:{dry:'4 médios / 4 médios ou 3 macios / 3 macios / 2 macios.',wet:'4 / 4; tentar overcut ou undercut se estiver atrás.',plan:'Overtake Mode na reta de trás; fora disso, conservar e atacar nos trechos vermelhos.'}}
  ]},
 12:{guide:'',updated:'2026-12-02',checked:'02/12/2026',communityGuide:{drivers:'Filtrar por Defesa: Hadjar e Sainz para quem está chegando; Piastri, Hadjar, Stroll e Leclerc (pior em pneus); edições especiais com boa defesa, se houver.',setup:'Equilibrar velocidade e curvas: Adrenaline (10% no início), Stabilix, Loose Fit, Pressure Point; DriveOS para trocar velocidade por qualificação; Downforce no lugar de Fracture para mais velocidade.',boosts:'Rainbow, Vice, Genesis, Tulip, Warrior, Gladiator, Palm, Handlebar, Prince e Downforce.'},label:'Duelos — Série 12',
  notice:'Rotação de 02/12 a 15/12/2026 a partir de guia em vídeo da comunidade e do anúncio oficial da Hutch (atributo do piloto: Defesa). Monza com 6 voltas a confirmar no jogo. Clima não informado.',
  rotation:[
   {id:'monza',name:'Monza',driver:'defending',car:'speed',weather:null,laps:6,lapsUncertain:true,tips:{dry:'3 macios / 3 macios ou 2 macios / 4 médios.',wet:'3 chuva / 3 chuva, 4–2 ou 2–4.',plan:'Conservar na reta principal e nas retas, atacar nas curvas; atacar com unidade de potência ao usar Overtake Mode.'}},
   {id:'monaco',name:'Mônaco',driver:'defending',car:'corner',weather:null,laps:5,tips:{dry:'5 duros sem parada com ~85+ de gerenciamento de pneus; abaixo disso, 2 paradas.',wet:'5 chuva é difícil; avaliar antes.',plan:'Conservar nas retas e atacar no último setor; Overtake Mode também na saída da chicane.'}},
   {id:'jeddah',name:'Jeddah',driver:'defending',car:'speed',weather:null,laps:4,tips:{dry:'4 duros sem parada (precisa de ~95 de gerenciamento de pneus); senão, estratégia com undercut.',wet:'Não detalhado no guia.',plan:'Atacar na primeira metade da volta e conservar na segunda; Overtake Mode na reta principal ou na curva longa de trás.'}},
   {id:'zandvoort',name:'Zandvoort',driver:'defending',car:'corner',weather:null,laps:8,tips:{dry:'4 médios / 4 médios (mín. ~65 de pneus) ou 4 macios / 4 macios (mín. ~95).',wet:'4 chuva / 4 chuva, com espaço para overcut ou undercut.',plan:'Conservar nas retas, atacar nas curvas; Overtake Mode na reta principal ou na mini-reta de trás.'}}
  ]}
};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function same(a,b){return norm(a)===norm(b)}
function garage(){return window.F1App?.getGarage?.()||{parts:[],drivers:[]}}
function formatDate(iso){const [y,m,d]=String(iso||'').split('-');return d&&m&&y?`${d}/${m}/${y}`:String(iso||'')}
const ROTATION_START='2026-11-18';
const ROTATION_END='2026-12-01';
const DEC_ROTATION_START='2026-12-02';
const DEC_ROTATION_END='2026-12-15';
// Fonte única das rotações: para cadastrar uma nova, acrescente um período aqui.
// Fora de qualquer período, o app mostra "sem rotação cadastrada" e não reaproveita pistas vencidas.
// Rotação 16/12–29/12/2026 — capturas do jogo enviadas em 16/12/2026 (contador 13d 23h). Clima não aparece nas capturas: nulo.
const DEC2_ROTATION_START='2026-12-16';
const DEC2_ROTATION_END='2026-12-29';
const DEC2_SERIES_ROTATIONS={
 10:{guide:'',updated:'2026-12-16',checked:'16/12/2026',label:'Duelos — Série 10',
  notice:'Grand Slam de Bronze · rotação de 16/12 a 29/12/2026 conforme capturas do jogo. Foco do carro: Curvas. Clima não informado.',
  rotation:[
   {id:'madrid',name:'Madrid',driver:'overtaking',car:'corner',weather:null,laps:6},
   {id:'zandvoort',name:'Zandvoort',driver:'defending',car:'corner',weather:null,laps:8},
   {id:'austin',name:'Austin',driver:'raceStart',car:'corner',weather:null,laps:6},
   {id:'suzuka',name:'Suzuka',driver:'tyreUse',car:'corner',weather:null,laps:5}
  ]},
 11:{guide:'',updated:'2026-12-16',checked:'16/12/2026',label:'Duelos — Série 11',
  notice:'Grand Slam de Prata · rotação de 16/12 a 29/12/2026 conforme capturas do jogo. Foco do carro: Unidade de potência. Clima não informado.',
  rotation:[
   {id:'sao-paulo',name:'São Paulo',driver:'overtaking',car:'power',weather:null,laps:5},
   {id:'baku',name:'Baku',driver:'tyreUse',car:'power',weather:null,laps:7},
   {id:'spa',name:'Spa',driver:'overtaking',car:'power',weather:null,laps:6},
   {id:'mexico',name:'Cidade do México',driver:'tyreUse',car:'power',weather:null,laps:9}
  ]},
 12:{guide:'',updated:'2026-12-16',checked:'16/12/2026',label:'Duelos — Série 12',
  notice:'Grand Slam de Ouro · rotação de 16/12 a 29/12/2026 conforme capturas do jogo. Sakhir com 8 voltas (captura recebida às 07:57 de 16/12). Clima não informado.',
  rotation:[
   {id:'suzuka',name:'Suzuka',driver:'tyreUse',car:'corner',weather:null,laps:5},
   {id:'silverstone',name:'Silverstone',driver:'tyreUse',car:'speed',weather:null,laps:7},
   {id:'barcelona',name:'Barcelona',driver:'tyreUse',car:'speed',weather:null,laps:10},
   {id:'sakhir',name:'Sakhir',driver:'tyreUse',car:'power',weather:null,laps:8}
  ]}
};
// Rotação 30/12/2026–12/01/2027 — capturas do jogo enviadas em 30/12/2026 (contador 13d 23h às 06:39). Clima não aparece nas capturas: nulo.
const DEC3_ROTATION_START='2026-12-30';
const DEC3_ROTATION_END='2027-01-12';
const DEC3_SERIES_ROTATIONS={
 10:{guide:'',updated:'2026-12-30',checked:'30/12/2026',label:'Duelos — Série 10',
  notice:'Grand Slam de Bronze · rotação de 30/12/2026 a 12/01/2027 conforme capturas do jogo. Foco do piloto: Início de corrida. Clima não informado.',
  rotation:[
   {id:'montreal',name:'Montreal',driver:'raceStart',car:'power',weather:null,laps:8},
   {id:'melbourne',name:'Melbourne',driver:'raceStart',car:'corner',weather:null,laps:9},
   {id:'spielberg',name:'Spielberg',driver:'raceStart',car:'corner',weather:null,laps:7},
   {id:'singapore',name:'Singapura',driver:'raceStart',car:'speed',weather:null,laps:6}
  ]},
 11:{guide:'',updated:'2026-12-30',checked:'30/12/2026',label:'Duelos — Série 11',
  notice:'Grand Slam de Prata · rotação de 30/12/2026 a 12/01/2027 conforme capturas do jogo. Foco do piloto: Defesa. Clima não informado.',
  rotation:[
   {id:'shanghai',name:'Shanghai',driver:'defending',car:'power',weather:null,laps:7},
   {id:'monza',name:'Monza',driver:'defending',car:'speed',weather:null,laps:6},
   {id:'monaco',name:'Mônaco',driver:'defending',car:'corner',weather:null,laps:5},
   {id:'zandvoort',name:'Zandvoort',driver:'defending',car:'corner',weather:null,laps:8}
  ]},
 12:{guide:'',updated:'2026-12-30',checked:'30/12/2026',label:'Duelos — Série 12',
  notice:'Grand Slam de Ouro · rotação de 30/12/2026 a 12/01/2027 conforme capturas do jogo. Foco do carro: Velocidade. Clima não informado.',
  rotation:[
   {id:'monza',name:'Monza',driver:'defending',car:'speed',weather:null,laps:6},
   {id:'jeddah',name:'Jeddah',driver:'defending',car:'speed',weather:null,laps:4},
   {id:'singapore',name:'Singapura',driver:'raceStart',car:'speed',weather:null,laps:6},
   {id:'abu-dhabi',name:'Abu Dhabi',driver:'overtaking',car:'speed',weather:null,laps:8},
   {id:'lusail',name:'Lusail',driver:'raceStart',car:'speed',weather:null,laps:5}
  ]}
};
const ROTATION_PERIODS=Object.freeze([
 {start:ROTATION_START,end:ROTATION_END,rotations:SERIES_ROTATIONS,phase:'vigente',origin:'game',source:'Capturas do F1 Clash enviadas em 18/11/2026; pista, voltas e atributos visíveis'},
 {start:DEC_ROTATION_START,end:DEC_ROTATION_END,rotations:DEC_SERIES_ROTATIONS,phase:'vigente',origin:'community',source:'Guia em vídeo da comunidade (02/12/2026) e anúncio oficial da Hutch; voltas incertas marcadas, ausentes nulas; clima não informado'},
 {start:DEC2_ROTATION_START,end:DEC2_ROTATION_END,rotations:DEC2_SERIES_ROTATIONS,phase:'vigente',origin:'game',source:'Capturas do F1 Clash enviadas em 16/12/2026; pista, voltas e atributos visíveis '},
 {start:DEC3_ROTATION_START,end:DEC3_ROTATION_END,rotations:DEC3_SERIES_ROTATIONS,phase:'vigente',origin:'game',source:'Capturas do F1 Clash enviadas em 30/12/2026; pista, voltas e atributos visíveis'}
]);
const STAT_DRIVER=Object.freeze({defending:'Defesa',raceStart:'Largada',tyreUse:'Gerenciamento de pneus',overtaking:'Ultrapassagem'});
const STAT_CAR=Object.freeze({power:'Unidade de potência',speed:'Velocidade',corner:'Curvas'});
const STAT_WEATHER=Object.freeze({mixed:'Misto',dry:'Seco'});
function localDay(now=new Date()){
 return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}
// Nenhuma pista fora da sua janela própria entra nas recomendações do Montador/Engenheiro.
function rotationAt(today=localDay()){
 const p=ROTATION_PERIODS.find(x=>today>=x.start&&today<=x.end);
 return p?{rotations:p.rotations,start:p.start,end:p.end,source:p.source,phase:p.phase,origin:p.origin}:null;
}
function lastPeriodBefore(today){return ROTATION_PERIODS.filter(p=>p.end<today).sort((a,b)=>a.end<b.end?1:-1)[0]||null}
function rotationPeriodStatus(today=localDay(),series=12){
 const chosen=Number(series),active=rotationAt(today);
 if(active&&active.rotations[chosen]){
  const current=`${formatDate(active.start)} a ${formatDate(active.end)}`;
  const upcoming=active.origin==='community'?'Pistas e atributos de guia da comunidade e do anúncio oficial; algumas voltas a confirmar. Clima não informado; verifique no duelo.':'Pistas, voltas e atributos observados no jogo. Clima não informado; verifique no duelo.';
  return {status:`Rotação vigente: ${current}`,upcoming,period:active};
 }
 const last=lastPeriodBefore(today);
 const ended=last?` A última rotação cadastrada terminou em ${formatDate(last.end)}.`:'';
 return {status:`Sem rotação cadastrada para a Série ${chosen}`,upcoming:`Confira as pistas da semana no jogo antes de usar as recomendações.${ended}`,missing:true};
}
function rotationEntry(series,trackId,asOf=localDay()){
 return rotationAt(asOf)?.rotations[Number(series)]?.rotation.find(row=>row.id===trackId)||null;
}
function duelContext(series,trackId,asOf=localDay()){
 const active=rotationAt(asOf),chosen=Number(series),row=active?.rotations[chosen]?.rotation.find(r=>r.id===trackId);
 // Pista sem foco capturado (pendingCapture) não gera plano: nada de foco presumido.
 if(!row||!row.driver||!row.car)return null;
 return {...row,series:chosen,mode:'duel',phase:active.phase,periodStart:active.start,periodEnd:active.end,source:active.source};
}
function priorityFor(series,trackId,asOf=localDay()){
 const row=rotationEntry(series,trackId,asOf);
 return row&&row.driver&&row.car?[row.driver,row.car]:null;
}
function listNewSeries(asOf=localDay()){
 const active=rotationAt(asOf);
 if(!active)return [];
 return Object.entries(active.rotations).flatMap(([series,v])=>v.rotation.map(r=>({series:Number(series),trackId:r.id,laps:r.laps,weather:r.weather,driver:r.driver,car:r.car,source:active.source})));
}
// O seletor mantém todas as pistas da biblioteca, mas prioriza as quatro da
// rotação confirmada da série escolhida. Não classifica como vigente uma S9 vencida.
let previousDuelSeries=null;
let previousDuelDay=null;
function syncDuelTrackOptions(series){
 const select=$('duelTrack'),tracks=window.F1Tracks?.all;
 if(!select||!Array.isArray(tracks)||!tracks.length)return;
 const today=localDay();
 if(previousDuelSeries===series&&previousDuelDay===today)return;
 const changed=previousDuelSeries!==null&&previousDuelSeries!==series;
 const chosen=select.value;
 const rotation=rotationAt(today)?.rotations[series]?.rotation||[];
 const inRotation=new Set(rotation.map(row=>row.id));
 const options=rows=>rows.map(row=>`<option value="${esc(row.id)}">${esc(row.name)}</option>`).join('');
 const current=rotation.length?`<optgroup label="Rotação vigente · Série ${series}">${options(rotation)}</optgroup>`:'';
 const other=tracks.filter(row=>!inRotation.has(row.id));
 select.innerHTML='<option value="">Todas as pistas</option>'+current+`<optgroup label="Outras pistas da biblioteca">${options(other)}</optgroup>`;
 select.value=!changed&&tracks.some(row=>row.id===chosen)?chosen:'';
 previousDuelSeries=series;previousDuelDay=today;
}
function rotationRowsHTML(info,series,preview=false){
 if(!info)return '';
 return info.rotation.map((r,i)=>{
  // Etiquetas por dado: foco do piloto, foco do carro, voltas e clima. Clima ausente continua explícito ("não informado"), só que discreto.
  const weather=STAT_WEATHER[r.weather];
  const details=r.pendingCapture?`<small class="gbr-intel-track-stats"><span class="gbr-intel-chip is-laps is-unknown">Voltas e focos a confirmar</span><span class="gbr-intel-chip is-weather is-unknown">Clima não informado</span></small>`:r.driver?`<small class="gbr-intel-track-stats"><span class="gbr-intel-chip is-driver">${esc(STAT_DRIVER[r.driver])}</span><span class="gbr-intel-chip is-car">${esc(STAT_CAR[r.car])}</span><span class="gbr-intel-chip is-laps${r.laps?'':' is-unknown'}">${r.laps?r.laps+' voltas':'Voltas a confirmar'}</span><span class="gbr-intel-chip is-weather${weather?'':' is-unknown'}">${esc(weather||'Clima não informado')}</span></small>`:'';
  const body=`<span class="gbr-intel-track-body"><b>${i+1}. ${esc(r.name)}</b>${details}</span>`;
  return preview?`<div class="gbr-intel-track-link" aria-label="Rotação não vigente: ${esc(r.name)}">${body}<small>Não vigente</small></div>`:
   `<button type="button" class="gbr-intel-track-link" data-gbr-duel-track="${esc(r.id)}" data-gbr-duel-series="${series}" aria-label="Abrir ${esc(r.name)} na Biblioteca de Pistas, Série ${series}" title="Abrir análise de ${esc(r.name)}">${body}<span class="gbr-intel-track-arrow" aria-hidden="true">↗</span></button>`;
 }).join('');
}
// Referência de guia da comunidade: texto orientativo, separado do cálculo do site (não substitui o Engenheiro).
function communityGuideHTML(info){
 if(!info?.communityGuide&&!info?.rotation?.some(r=>r.tips))return '';
 const g=info.communityGuide||{};
 const tracks=info.rotation.filter(r=>r.tips).map(r=>`<li><b>${esc(r.name)}</b><span><em>Seco:</em> ${esc(r.tips.dry)}</span><span><em>Chuva:</em> ${esc(r.tips.wet)}</span><span><em>Pilotagem:</em> ${esc(r.tips.plan)}</span></li>`).join('');
 return `<details class="gbr-intel-guide"><summary>Referência de guia da comunidade</summary><p class="muted">Orientação externa, separada do cálculo do site. Ajuste aos níveis da sua garagem.</p>${g.drivers?`<p><b>Pilotos:</b> ${esc(g.drivers)}</p>`:''}${g.setup?`<p><b>Setup:</b> ${esc(g.setup)}</p>`:''}${g.boosts?`<p><b>Boosts citados:</b> ${esc(g.boosts)}</p>`:''}${tracks?`<ul class="gbr-intel-guide-tracks">${tracks}</ul>`:''}</details>`;
}
function rotationHTML(series,asOf=localDay()){
 const period=rotationPeriodStatus(asOf,series);
 const info=period.period?.rotations[series];
 if(!info)return `<p class="gbr-intel-series-heading"><strong>Série ${series}</strong></p><div class="gbr-intel-status"><strong>${esc(period.status)}</strong><small>${esc(period.upcoming)}</small></div>`;
 return `<p class="gbr-intel-series-heading"><strong>Série ${series} · ${info.rotation.length} pistas</strong></p><div class="gbr-intel-status"><strong>${esc(period.status)}</strong><small>${esc(period.upcoming)}</small></div><div class="gbr-intel-rotation">${rotationRowsHTML(info,series)}</div>${communityGuideHTML(info)}<p class="muted mini">Lista de duelos da ${esc(info.label.replace(/^Duelos — /,''))}; não é a lista completa de pistas nem o calendário dos GPs. ${esc(info.notice)} As voltas são referências observadas, não estratégia de pit-stop.</p>`;
}
function mount(){const duel=$('duel'),garageEl=$('garage');if(!duel||!garageEl)return;
 if(!$('gbrDuelRotation')){
  const section=document.createElement('section');section.id='gbrDuelRotation';section.className='panel gbr-intel-card';section.innerHTML='<div class="kicker">ROTATIVIDADE / 2026</div><h2>Pistas dos duelos por série</h2><p class="muted mini">Pistas, voltas e atributos de cada série no período vigente.</p><div id="gbrDuelRotationBody" aria-live="polite"></div>';
  duel.prepend(section);
 }
 if(!$('gbrGarageFavoritesSpotlight')){
  const section=document.createElement('section');section.id='gbrGarageFavoritesSpotlight';section.className='panel gbr-intel-card';section.innerHTML='<div id="gbrGarageFavoritesBody"></div>';
  garageEl.appendChild(section);
 }
 $('gbrGarageComparison')?.remove();
 $('gbrDuelRotationBody')?.addEventListener('click',event=>{
  const button=event.target.closest?.('button[data-gbr-duel-track]');
  if(!button||!event.currentTarget.contains(button))return;
  window.F1Tracks?.openTrack?.(button.dataset.gbrDuelTrack,Number(button.dataset.gbrDuelSeries));
 });
 $('duelSeries')?.addEventListener('change',refresh);
 document.addEventListener('gbr-card-art-updated',refresh);
 $('garageTable')?.addEventListener('change',()=>queueMicrotask(refresh));
 $('addCard')?.addEventListener('click',()=>setTimeout(refresh,900));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()});
 refresh();
 // O app base carrega antes deste módulo; sincroniza a ficha inicial de Pistas
 // assim que a rotação vigente fica disponível, sem alterar dados da garagem.
 window.F1Tracks?.render?.();
}
function refresh(){const s=Number($('duelSeries')?.value||12),r=$('gbrDuelRotationBody');syncDuelTrackOptions(s);if(r)r.innerHTML=rotationHTML(s);window.GBRFavorites?.renderGarageSpotlight?.('gbrGarageFavoritesBody')}
window.GBRIntelligence=Object.freeze({refresh,rotations:SERIES_ROTATIONS,decemberRotations:DEC_SERIES_ROTATIONS,lateDecemberRotations:DEC2_SERIES_ROTATIONS,thirtyDecemberRotations:DEC3_SERIES_ROTATIONS,periods:ROTATION_PERIODS,rotationAt,rotationEntry,duelContext,priorityFor,listNewSeries,rotationPeriodStatus,source:'Períodos de rotação cadastrados em ROTATION_PERIODS',updated:DEC3_SERIES_ROTATIONS[12].updated});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
