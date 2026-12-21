// 16/12/2026 — Equivalência da Final declarada como 'same-as-opening' (events-gp.js).
// Os hashes abaixo foram gerados a partir do events-gp.js ORIGINAL (antes da troca das listas
// da Final por final:'same-as-opening'), resolvendo o arquivo da mesma forma que este teste:
//  - stageRounds: SHA-256 de JSON.stringify(event.stageRounds)
//  - context: SHA-256 de knownRaceContext(event, pista, {stage, round}) para toda etapa × rodada 1–8 × pista
// Eventos ainda sem calendário (Santa's Forge, Ano-Novo) ficam fora do snapshot: receberão corridas.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const root=path.join(__dirname,'..');
const raw=fs.readFileSync(path.join(root,'events-gp.js'),'utf8');
const src=raw.replace('makeNav();\n})();','window.__eq={EVENTS,knownRaceContext,resolveStageRounds,FINAL_SAME_AS_OPENING};\n})();');
assert.notEqual(src,raw,'gancho do teste encontrado');
const warnings=[];
const window={};const document={getElementById:()=>null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
const ctx=vm.createContext({window,document,Date,console:{...console,warn:m=>warnings.push(String(m))}});
vm.runInContext(src,ctx,{filename:'events-gp.js'});
const {EVENTS,knownRaceContext,resolveStageRounds,FINAL_SAME_AS_OPENING}=ctx.window.__eq;
const h=s=>crypto.createHash('sha256').update(s).digest('hex');

const SNAPSHOT={
 'sao-paulo-spectacular-2026':['9d85a234d56b5f15fc1cab544550bd129eedb60a3235cda8eb54bbf40ac0701c','919387a680cdcdafdfc94f831b108ece4ac981017e8639602acbebfc6333a95b'],
 'moustache-madness-2026':['3d7abe7b1ff60bc38e007136d271ff74a125031067efedd7ba508f2db32034c6','704ba1443fae5f67f706219e65c758cd560ef01586724b316cd517e70e333cad'],
 'las-vegas-grand-prix-2026':['2716ae713819840b173c8e4ff1b7da279168438938fbbb1b3e65a48693188025','20f331eb32a823aa9fcab15f4aa67b5ad7faa65a35169cf2a290bbc73bc1748e'],
 'abu-dhabi-grand-prix-2026':['7db42bf200e659ee43996ff90ae3448fe5f9833d897fa3dfe392df104d8f3fd3','c3dc41fd74c0f9cc10a6a92c4522465affcb9db867670a68ae7fc580bcb329ae'],
 'festival-of-legends-2026':['b9b1a631719379bfc4749524103ed60df485d8992ebdcd8ec857c794e4c8ebe1','5265b6b007175a06a1de54e4e5f93b888f196bc36c23d99328ed6490c46740d1'],
 'the-duelists-2-2026':['6daca18d7d0e58e1fbc87f078540445af62b5d863d11d0ba26656dd9fc0d47c0','c56bbe712527748f08322e05d7bbdbf857a792bc618a799702286d117834cac2'],
 'qatar-legendary-event-2026':['263466b524584a486e9498f955ced2bf832b5d6f094d9fcabfa0461bd6076a86','cf0b5db9fedd3dd21615370a2571c8e6126a2de67a6b8baef654f2dbce0f3cb9'],
 'mexico-grand-prix-2026':['74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b','940ad6f3a7bca04596e1358d1af6b748868f97bb2bdc901a598dc4cd85da1425'],
 'us-grand-prix-2026':['74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b','9301e6c23b56b13f107c140f594ca66edba9d227563b8814642cf3289f60a9f2']
};
const MIRRORED=['sao-paulo-spectacular-2026','moustache-madness-2026','las-vegas-grand-prix-2026','abu-dhabi-grand-prix-2026','festival-of-legends-2026','the-duelists-2-2026','qatar-legendary-event-2026'];

// 1. Saída resolvida idêntica ao arquivo original, evento por evento.
for(const [id,[roundsHash,contextHash]] of Object.entries(SNAPSHOT)){
 const e=EVENTS.find(x=>x.id===id);assert(e,`evento ${id} presente`);
 assert.equal(h(JSON.stringify(e.stageRounds??null)),roundsHash,`${id}: stageRounds resolvido igual ao original`);
 const all=[];for(const stage of ['qualifying','opening','final'])for(let round=1;round<=8;round++)for(const t of e.tracks)all.push(knownRaceContext(e,t,{stage,round}));
 assert.equal(h(JSON.stringify(all)),contextHash,`${id}: contexto de corrida igual ao original`);
}

// 2. Final resolvida = Abertura (valores), mas sem compartilhar objetos; Classificatória intocada.
for(const id of MIRRORED){
 const e=EVENTS.find(x=>x.id===id);const {qualifying,opening,final}=e.stageRounds;
 assert(Array.isArray(final),`${id}: Final é array após resolver`);
 assert.equal(JSON.stringify(final),JSON.stringify(opening),`${id}: Final = Abertura`);
 assert.notStrictEqual(final,opening,`${id}: arrays distintos`);
 final.forEach((r,i)=>assert.notStrictEqual(r,opening[i],`${id}: corrida ${i+1} não compartilhada`));
 assert.notEqual(JSON.stringify(qualifying),JSON.stringify(opening),`${id}: Classificatória não foi presumida igual à Abertura`);
}
// Duelistas 2: Classificatória (4 provas) difere da Abertura (8 provas) — regra explícita.
const du=EVENTS.find(e=>e.id==='the-duelists-2-2026');
assert.equal(du.stageRounds.qualifying.map(r=>r.track).join(','),'spa,miami,hungaroring,abu-dhabi');
assert.equal(du.stageRounds.opening.length,8);

// 3. Fonte: só a Final usa a marcação, exatamente nos 8 eventos verificados (Santa's Forge incluído em 21/12/2026).
assert.equal((raw.match(/^\s*final:'same-as-opening',?\s*\/\/ mesma pista/gm)||[]).length,8,'8 Finais declaradas como iguais à Abertura');
assert(!/(qualifying|opening):'same-as-opening'/.test(raw),'marcação nunca usada na Classificatória/Abertura');

// 4. Semântica do resolvedor para cadastros futuros.
assert.equal(FINAL_SAME_AS_OPENING,'same-as-opening');
const novo={id:'futuro',stageRounds:{qualifying:[{track:'a',laps:5,rain:0}],opening:[{track:'b',laps:6,rain:100,tempMin:20,tempMax:22}],final:'same-as-opening'}};
resolveStageRounds(novo);
assert.equal(JSON.stringify(novo.stageRounds.final),JSON.stringify(novo.stageRounds.opening));
assert.notStrictEqual(novo.stageRounds.final[0],novo.stageRounds.opening[0]);
const antes=JSON.stringify(novo);resolveStageRounds(novo);assert.equal(JSON.stringify(novo),antes,'idempotente');
const explicito={id:'explicito',stageRounds:{opening:[{track:'b',laps:6}],final:[{track:'c',laps:7}]}};
resolveStageRounds(explicito);assert.equal(explicito.stageRounds.final[0].track,'c','Final explícita preservada');
const semAbertura={id:'sem-abertura',stageRounds:{qualifying:[{track:'a'}],final:'same-as-opening'}};
resolveStageRounds(semAbertura);
assert(!('final' in semAbertura.stageRounds),'sem Abertura a Final não é inventada');
assert(warnings.some(w=>w.includes('sem-abertura')),'cadastro inconsistente gera aviso');
assert.equal(resolveStageRounds(null),null);

console.log(`PASS equivalência: ${Object.keys(SNAPSHOT).length} eventos idênticos ao original; ${MIRRORED.length} Finais resolvidas a partir da Abertura; Classificatória nunca espelhada.`);
