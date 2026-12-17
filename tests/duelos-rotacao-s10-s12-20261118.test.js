// Rotação oficial S10–S12 (capturas do jogo de 18/11/2026, ADR 0019).
// Confere pista, voltas e focos contra a tabela do dossiê, clima sempre nulo e a janela 18/11–01/12.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const ctx={window:{},document:{readyState:'loading',addEventListener(){},getElementById(){return null}},console,Date,URL};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'gbr-intelligence.js'),'utf8'),ctx,{filename:'gbr-intelligence.js'});
const api=ctx.window.GBRIntelligence;assert(api,'window.GBRIntelligence ausente');

const esperado={
 10:[['Miami',6,'overtaking','speed'],['Las Vegas',6,'overtaking','speed'],['Singapura',6,'raceStart','speed'],['Barcelona',10,'tyreUse','speed'],['Lusail',5,'raceStart','speed']],
 11:[['Spielberg',7,'raceStart','corner'],['Melbourne',9,'raceStart','corner'],['Madrid',6,'overtaking','corner'],['Suzuka',5,'tyreUse','corner']],
 12:[['Shanghai',7,'defending','power'],['Sakhir',8,'tyreUse','power'],['Baku',7,'tyreUse','power'],['Cidade do México',9,'tyreUse','power']]
};
const rot=api.rotations;
for(const [serie,pistas] of Object.entries(esperado)){
 const r=rot[serie].rotation;
 assert.equal(r.length,pistas.length,`S${serie}: quantidade de pistas`);
 pistas.forEach(([nome,voltas,piloto,carro],i)=>{
  assert.equal(r[i].name,nome,`S${serie} posição ${i+1}`);
  assert.equal(r[i].laps,voltas,`${nome}: voltas`);
  assert.equal(r[i].driver,piloto,`${nome}: foco do piloto`);
  assert.equal(r[i].car,carro,`${nome}: foco do carro`);
  assert.equal(r[i].weather,null,`${nome}: clima não pode ser inventado`);
 });
}
const src=fs.readFileSync(path.join(root,'gbr-intelligence.js'),'utf8');
assert.match(src,/const ROTATION_START='2026-11-18'/);
assert.match(src,/const ROTATION_END='2026-12-01'/);

// Janela: dentro dela a fase é "vigente" com S10–S12; depois dela, nada de S10–S12 como vigente.
const dentro=api.rotationAt('2026-11-25');
assert.equal(dentro.phase,'vigente');
assert.deepEqual(Object.keys(dentro.rotations).sort(),['10','11','12']);
const depois=api.rotationAt('2026-12-02');
assert(!depois||depois.start!=='2026-11-18','após 01/12 a rotação de 18/11 não pode continuar vigente (02/12 em diante é a rotação de dezembro)');
console.log('PASS rotação S10–S12: 13 pistas conferidas, clima nulo e janela 18/11–01/12.');
