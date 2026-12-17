/* GBR Racing Lab 5 — cadastro rápido por print. Não muda a apresentação da garagem padrão. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const fields={drivers:[['overtaking','Ultrapassagem'],['defending','Defesa'],['qualifying','Qualificação'],['raceStart','Início de corrida'],['tyreUse','Gerenciamento de pneus']],parts:[['speed','Velocidade'],['corner','Curvas'],['power','Unidade de potência'],['qualifying','Classificação'],['pit','Pit stop (segundos)']]};
const rarities=[['Common','Comum'],['Rare','Rara'],['Epic','Épica'],['Legendary','Lendário'],['Special','Edição especial']];
const categories=['Suspensão','Motor','Asa traseira','Asa dianteira','Freios','Câmbio','Bateria'];
let view=null,selectedFile=null,filePreviewUrl=null,ocrText='',busy=false;
// Identidade da carta: a variante/edição é parte da chave. Cartas do mesmo piloto
// com títulos de edição diferentes devem coexistir, sem sobrescrita.
const editionKey = value=>norm(value).replace(/[^a-z0-9]+/g,' ').trim();
const sameCard=(existing,next,kind)=>norm(existing.name)===norm(next.name)&&existing.rarity===next.rarity&&(kind!=='drivers'||window.GBRSpecialEditions?.equivalentEdition?.(existing.editionLabel,next.editionLabel));
function extractEdition(text){
 const raw=String(text||'');
 // Collection labels (Paddock/Turbo/green) are not interchangeable.
 if(/ESCOLHAS\s+DO\s+PADDOCK|PADDOCK\s+PICKS/i.test(raw))
  return /(?:ESCOLHAS\s+DO\s+PADDOCK|PADDOCK\s+PICKS)\s*(?::|[-–—])?\s*(?:TURBO(?:\s+CHARGED)?)/i.test(raw)?'Escolhas do Paddock: Turbo':'Escolhas do Paddock';
 if(/SIGNATURE\s+COLLECTION|COLE[CÇ][AÃ]O\s+SIGNATURE|EDI[CÇ][OÕ]ES\s+ESPECIAIS/i.test(raw))return 'Edições Especiais';
 return '';
}
function alertMsg(message){let el=$('toast');if(!el)return;el.textContent=message;el.classList.remove('hide');clearTimeout(alertMsg.timer);alertMsg.timer=setTimeout(()=>el.classList.add('hide'),3300)}
function empty(kind){let obj={name:'',rarity:'Common',owned:true,level:1,series:1,progressCurrent:0,progressMax:0,importedByPrint:false};(fields[kind]||[]).forEach(([k])=>obj[k]=0);if(kind==='parts')obj.category='Motor';else obj.editionLabel='';return obj;}
function cleanNumber(v){const x=Number(String(v).replace(',','.'));return Number.isFinite(x)?Math.max(0,x):0}
function parseOCR(text,forced){
 const lines=String(text||'').split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
 const joined=lines.join(' '),normal=norm(joined);
 const driverSignal=['ultrapass','defesa','inicio de corrida','gerenciamento de pneus'].filter(t=>normal.includes(t)).length;
 const partSignal=['velocidade','curvas','unidade de potencia','pit stop'].filter(t=>normal.includes(t)).length;
 const kind=forced==='drivers'||forced==='parts'?forced:(driverSignal>=partSignal?'drivers':'parts');
 const data=empty(kind);data.importedByPrint=true;
 // Nome é sugestão: usa catálogo quando possível, mas aceita cartas inéditas.
 const candidates=kind==='drivers'?Array.from(new Set([...Object.values(window.F1Reference?.drivers||{}).map(x=>x.name),'Jenson Button','James Hunt','Graham Hill','Damon Hill','Alain Prost','Ayrton Senna','Michael Schumacher','Andrea Kimi Antonelli'])):Object.keys(window.F1Reference?.parts||{});
 const matchedLegendary=kind==='drivers'?window.GBRLegendaryDrivers?.matchesOCR?.(joined):null;
 // Restringe a palavras inteiras: sobrenomes repetidos não devem virar outra pessoa.
 const normalizedWords=' '+normal.replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const includes=candidates.filter(name=>normalizedWords.includes(' '+norm(name).replace(/[^a-z0-9]+/g,' ').trim()+' '));
 const existing=includes.sort((a,b)=>b.length-a.length)[0];
 if(matchedLegendary&&(!existing||norm(matchedLegendary.name).length>=norm(existing).length))data.name=matchedLegendary.name;
 else if(existing)data.name=existing;
 else {
   const statIndex=lines.findIndex(l=>/estat.sticas|ultrapass|velocidade|power|defesa|qualifica/i.test(l));
   const segment=lines.slice(0,statIndex<0?Math.min(12,lines.length):statIndex);
   const rejected=/Disponibilidade|Contendor|Colete|Evento|Nível|Atribu|^\d+|Estat|F1 Clash|Especial|Lend|Comum|Rar|Épic|Epi[cq]|ESCOLHAS DO PADDOCK/i;
   const words=segment.filter(x=>!rejected.test(x)&&/[a-záàãéêíóôõúç]{3}/i.test(x)&&x.length<42);
   data.name=words.slice(-2).join(' ').trim().slice(0,60);
 }
 if(/edi..o especial|\bespecial\b|escolhas do paddock|signature\s+collection|cole[cç][aã]o\s+signature|edi[cç][oõ]es\s+especiais/i.test(normal))data.rarity='Special';
 else if(/lend.rio|legendary|legend.rio/i.test(normal))data.rarity='Legendary';
 else if(/\b.pic[ao]?\b|\bepic\b/i.test(normal))data.rarity='Epic';
 else if(/\brar[ao]\b|\brare\b/i.test(normal))data.rarity='Rare';
 else data.rarity='Common';
 if(kind==='drivers')data.editionLabel=extractEdition(joined);
 const progress=joined.match(/(?:\b|\s)(\d{1,3})\s*\/\s*(\d{1,4})(?:\b|\s)/);
 if(progress){data.progressCurrent=+progress[1];data.progressMax=+progress[2]}
 // OCR de nível separado da fração, ou número próximo ao progresso; incerto → usuário confirma.
 const levelHint=joined.match(/(?:n[ií]vel|level|lvl|nv\.?)[\s:#-]*(\d{1,2})/i);
 if(levelHint)data.level=+levelHint[1];
 else if(progress){const near=joined.match(/(?:^|\s)(\d{1,2})\s+(\d{1,3})\s*\/\s*(\d{1,4})(?=\s|$)/);if(near&&+near[2]===data.progressCurrent&&+near[3]===data.progressMax)data.level=+near[1];}
 const labels=kind==='drivers'?{
  overtaking:['Ultrapassando','Ultrapassagem','Overtaking'],defending:['Defesa','Defending'],
  qualifying:['Qualificação','Qualificacao','Qualifying'],raceStart:['Início de Corrida','Inicio de Corrida','Largada','Race Start'],
  tyreUse:['Gerenciamento de pneus','Gestão de pneus','Tyre Management']
 }: {speed:['Velocidade','Speed'],corner:['Curvas','Cornering'],power:['Unidade de potência','Potência','Potencia','Power Unit'],qualifying:['Classificação','Classificacao','Qualificação','Qualificacao'],pit:['Pit stop','Tempo de pit','Pit']};
 for(const [key,options] of Object.entries(labels)){
   let value=null;
   for(const label of options){
     // Aceita quebra de linha, mas evita capturar número de um campo distante.
     const exact=lines.findIndex(line=>norm(line).startsWith(norm(label)));
     if(exact>=0){
       const row=lines[exact];const rest=row.slice(label.length).match(/\b(\d{1,3}(?:[,.]\d+)?)\b/);
       if(rest){value=cleanNumber(rest[1]);break}
       const next=lines[exact+1]; if(next&&/^\d{1,3}(?:[,.]\d+)?$/.test(next)){value=cleanNumber(next);break}
     }
   }
   if(value!==null)data[key]=value;
 }
 if(kind==='parts'){
   const ref=window.F1Reference?.parts?.[data.name];
   if(ref){data.category=window.GBRPartCategories?.[data.name]||data.category;data.series=ref.series||1;}
 }
 return {kind,data,text:joined};
}
async function loadOCR(){
 if(window.Tesseract)return window.Tesseract;
 if(loadOCR.promise)return loadOCR.promise;
 loadOCR.promise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
   script.referrerPolicy='no-referrer';script.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(Error('Motor OCR indisponível'));
   script.onerror=()=>reject(Error('Não foi possível carregar a leitura automática de imagens. Verifique a conexão.'));
   document.head.appendChild(script);
 }).catch(e=>{loadOCR.promise=null;throw e});
 return loadOCR.promise;
}
function openModal(){
 if(view)return;
 const modal=document.createElement('div');modal.id='gbrQuickModal';modal.className='gbr-sheet';
 modal.innerHTML=`<div class="gbr-sheet-back" data-close></div><section class="gbr-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="gbrQuickTitle"><header class="gbr-sheet-head"><div><div class="kicker">MINHA GARAGEM / CADASTRO ASSISTIDO</div><h2 id="gbrQuickTitle">Importar por print</h2></div><button type="button" class="gbr-x" data-close aria-label="Fechar">×</button></header><div class="gbr-sheet-body"><div class="gbr-print-mode"><label class="field">Tipo de carta <select id="gbrQuickKind"><option value="auto">Detectar automaticamente</option><option value="drivers">Piloto</option><option value="parts">Peça</option></select></label><label class="gbr-drop" for="gbrQuickFile"><span class="gbr-drop-icon">▧</span><b>Escolher print do F1 Clash</b><small>PNG, JPG ou WebP • até 12 MB • sem enviar a imagem à garagem</small><input id="gbrQuickFile" type="file" accept="image/png,image/jpeg,image/webp" hidden></label></div><div class="gbr-print-preview" id="gbrPrintPreview"></div><p class="gbr-ocr-status" id="gbrOcrStatus" role="status">O reconhecimento sugere dados. Sempre confira antes de salvar.</p><div class="gbr-btnbar"><button class="btn outline" type="button" id="gbrManualDriver">Criar piloto manual</button><button class="btn outline" type="button" id="gbrManualPart">Criar peça manual</button></div></div></section>`;
 document.body.appendChild(modal);document.body.classList.add('gbr-sheet-open');view=modal;
 modal.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);
 $('gbrManualDriver').onclick=()=>showEditor('drivers',empty('drivers'));
 $('gbrManualPart').onclick=()=>showEditor('parts',empty('parts'));
 $('gbrQuickFile').onchange=async e=>{
  const file=e.target.files?.[0];if(!file)return;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024){$('gbrOcrStatus').textContent='Arquivo inválido: envie PNG, JPG ou WebP com até 12 MB.';return}
  selectedFile=file;if(filePreviewUrl)URL.revokeObjectURL(filePreviewUrl);
  filePreviewUrl=URL.createObjectURL(file);
  $('gbrPrintPreview').innerHTML=`<img src="${safe(filePreviewUrl)}" alt="Prévia do print enviado"><span>A imagem é usada apenas na revisão; não será gravada na garagem.</span>`;
  $('gbrOcrStatus').textContent='Analisando imagem no navegador. Aguarde...';
  try{
   busy=true;const lib=await loadOCR();const result=await lib.recognize(file,'por+eng',{logger:()=>{}});
   ocrText=result?.data?.text||'';if(!ocrText.trim())throw Error('Não foi possível identificar textos neste print.');
   const parsed=parseOCR(ocrText,$('gbrQuickKind').value);
   showEditor(parsed.kind,parsed.data,{sourceScreenshot:true});
  }catch(error){$('gbrOcrStatus').textContent=`Leitura automática não concluída: ${error.message}. Escolha criação manual para continuar.`;}
  finally{busy=false;e.target.value='';}
 };
}
function closeModal(){if(busy)return;if(view){view.remove();view=null}if(filePreviewUrl){URL.revokeObjectURL(filePreviewUrl);filePreviewUrl=null}selectedFile=null;ocrText='';document.body.classList.remove('gbr-sheet-open');}
function editExisting(kind,id){const target=window.F1App?.getGarage?.()?.[kind]?.find(x=>x.id===id);if(!target)return;showEditor(kind,{...target},{id});}
function showEditor(kind,initial,meta={}){
 if(!view)openModal();const box=view.querySelector('.gbr-sheet-body');const isDriver=kind==='drivers';const item={...empty(kind),...(initial||{})};const hasScreenshot=!!meta.sourceScreenshot;
 const preview=hasScreenshot&&filePreviewUrl?`<div class="gbr-original-preview"><img src="${safe(filePreviewUrl)}" alt="Print original do jogo usado na leitura"><div><b>Conferência do print</b><small>Confira o original e corrija os campos ao lado. Esta foto não será salva na garagem.</small></div></div>`:'';
 const fieldRows=fields[kind].map(([key,label])=>`<label class="field gbr-edit-stat"><span>${safe(label)}</span><input name="${safe(key)}" inputmode="decimal" type="number" min="0" max="9999" step="${key==='pit'?'0.01':'1'}" value="${Number(item[key]||0)}" required></label>`).join('');
 box.innerHTML=`${preview}<form id="gbrQuickForm" class="gbr-quick-form"><p class="gbr-review-note">${meta.id?'Editando carta existente. Os demais dados serão preservados.':'Confira as informações. A leitura por imagem pode errar números e nomes.'}</p><div class="gbr-form-grid"><label class="field gbr-span2">Nome ${isDriver?'do piloto':'da peça'}<input name="name" maxlength="80" required value="${safe(item.name)}" placeholder="Nome como aparece no jogo"></label><label class="field">Raridade<select name="rarity">${rarities.filter(([v])=>isDriver||!['Legendary','Special'].includes(v)).map(([v,t])=>`<option value="${v}" ${v===item.rarity?'selected':''}>${t}</option>`).join('')}</select></label><label class="field">Nível<input type="number" name="level" min="0" max="99" value="${Number(item.level)||0}" required></label><label class="field">Série<input type="number" name="series" min="1" max="12" value="${Number(item.series)||1}" required></label>${isDriver?`<label class="field gbr-span2">Coleção especial<select name="editionGroup" id="gbrQuickEditionGroup"><option value="">Sem seleção</option>${(window.GBRSpecialEditions?.collections||[]).map(g=>`<option value="${safe(g.id)}" ${window.GBRSpecialEditions?.groupOf?.(item)===g.id?'selected':''}>${safe(g.label)}</option>`).join('')}</select></label><label class="field gbr-span2">Edição / subtítulo<input name="editionLabel" maxlength="70" placeholder="Escolha a coleção acima ou informe o título da carta" value="${safe(item.editionLabel||'')}"></label>`:`<label class="field">Categoria<select name="category">${categories.map(c=>`<option ${item.category===c?'selected':''}>${c}</option>`).join('')}</select></label>`}<label class="field">Cartas atuais<input type="number" name="progressCurrent" min="0" value="${Number(item.progressCurrent)||0}"></label><label class="field">Próximo upgrade<input type="number" name="progressMax" min="0" value="${Number(item.progressMax)||0}"></label></div><h3>Estatísticas ${isDriver?'do piloto':'da peça'}</h3><div class="gbr-stat-grid">${fieldRows}</div><label class="gbr-own"><input name="owned" type="checkbox" ${item.owned?'checked':''}> <span>Possuo esta ${isDriver?'carta de piloto':'peça'}</span></label><div class="gbr-btnbar"><button type="button" class="btn outline" id="gbrEditBack">Voltar</button><button type="submit" class="btn primary">${meta.id?'Salvar alterações':'Adicionar à minha garagem'}</button></div></form>`;
 view.querySelector('#gbrQuickTitle').textContent=meta.id?`Editar ${isDriver?'piloto':'peça'}`:`Conferir ${isDriver?'piloto':'peça'} do print`;
 // Identificação imediata: evita tentar salvar uma raridade já existente.
 const hint=document.createElement('div');hint.className='gbr-existing-hint';hint.setAttribute('role','status');$('gbrQuickForm').querySelector('.gbr-form-grid').after(hint);
 // Valores só são preenchidos quando o catálogo confirma explicitamente o nível.
 // Preserva números manuais já informados, inclusive de screenshots e cartas antigas.
 let lastLevel=Number(item.level)||0;
 function fillFromPartCatalog(levelWasChanged=false){
  if(isDriver)return;
  const form=$('gbrQuickForm'),level=Number(form.elements.level.value);
  const auto=window.GBRPartAutoFill?.resolve?.(form.elements.name.value,form.elements.rarity.value,level);
  const names=['speed','corner','power','qualifying','pit'];
  const ref=window.F1Reference?.parts?.[form.elements.name.value.trim()];
  if(!auto){
   if(levelWasChanged&&ref?.introduced==='2026-10-22'){
    names.forEach(key=>form.elements[key].value='0');
    form.elements.series.value=String(ref.series);
    if(ref.category)form.elements.category.value=ref.category;
    alertMsg('S12: nível sem referência verificada. Confira e informe os cinco atributos deste nível.');
   }
   return;
  }
  const empty=names.every(key=>Number(form.elements[key].value)===0);
  if(!levelWasChanged&&!empty)return;
  names.forEach(key=>form.elements[key].value=String(auto[key]));
  form.elements.series.value=String(auto.series);
  if(auto.category)form.elements.category.value=auto.category;
 }
 function validateDuplicate(){const f=$('gbrQuickForm');const test={name:f.elements.name.value.trim(),rarity:f.elements.rarity.value,editionLabel:isDriver?f.elements.editionLabel.value:''};const match=window.F1App?.getGarage?.()?.[kind]?.find(x=>x.id!==meta.id&&sameCard(x,test,kind));if(match){hint.textContent=match.owned?'Esta carta já está na sua garagem nesta raridade. Use a ficha existente para editar ou exclua a duplicata.':'Esta carta já existe no catálogo, mas você ainda não a marcou como sua; ao salvar, ela será atualizada.';hint.classList.add('has-match')}else{hint.textContent='✓ Nenhuma carta idêntica encontrada.';hint.classList.remove('has-match')}}
 if(isDriver){
  const form=$('gbrQuickForm');
  const group=form.elements.editionGroup;
  const label=form.elements.editionLabel;
  group.addEventListener('change',()=>{
   const chosen=window.GBRSpecialEditions?.collections?.find(g=>g.id===group.value);
   if(chosen){form.elements.rarity.value='Special';label.value=chosen.editionLabel;}
   validateDuplicate();
  });
  label.addEventListener('input',()=>{group.value=window.GBRSpecialEditions?.groupOf?.({rarity:'Special',editionLabel:label.value})||'';validateDuplicate()});
  form.elements.rarity.addEventListener('change',()=>{
   if(form.elements.rarity.value!=='Special')group.value='';
   validateDuplicate();
  });
 }
 ['name','rarity',...(isDriver?['editionLabel']:[])].forEach(k=>$('gbrQuickForm').elements[k]?.addEventListener('input',validateDuplicate));validateDuplicate();
 if(!isDriver){
  const form=$('gbrQuickForm');
  ['name','rarity'].forEach(key=>form.elements[key].addEventListener('input',()=>fillFromPartCatalog(false)));
  form.elements.level.addEventListener('input',()=>{
   const level=Number(form.elements.level.value),changed=level!==lastLevel;
   fillFromPartCatalog(changed);
   lastLevel=level;
  });
  fillFromPartCatalog(false);
 }

 $('gbrEditBack').onclick=()=>{closeModal();openModal();};
 $('gbrQuickForm').onsubmit=e=>{
  e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
  const raw=Object.fromEntries(new FormData(form));
  const name=String(raw.name||'').trim();if(name.length<2){alert('Informe um nome com pelo menos 2 caracteres.');return;}
  const payload={...item,name,rarity:raw.rarity,level:+raw.level,series:+raw.series,progressCurrent:+raw.progressCurrent||0,progressMax:+raw.progressMax||0,owned:form.querySelector('[name="owned"]').checked};
  if(kind==='parts')payload.category=raw.category;else payload.editionLabel=String(raw.editionLabel||'').trim().slice(0,70);
  fields[kind].forEach(([key])=>payload[key]=cleanNumber(raw[key]));
  if(hasScreenshot)payload.importedByPrint=true;
  if(isDriver&&payload.rarity==='Special'&&!payload.editionLabel){alertMsg('Selecione uma das três coleções especiais antes de salvar.');return;}
  if(kind==='parts'&&!['Common','Rare','Epic'].includes(payload.rarity)){alertMsg('Peças aceitam raridades Comum, Rara ou Épica.');return;}
  const list=window.F1App?.getGarage?.()?.[kind];if(!list){alert('Não foi possível abrir a garagem.');return}
  let target=meta.id?list.find(x=>x.id===meta.id):null;
  if(!target){
   const dupe=list.find(x=>sameCard(x,payload,kind));
   if(dupe){
     const unused=!dupe.owned&&(!dupe.level||dupe.level===0);
     if(!unused){alertMsg('Carta já cadastrada nesta raridade. Abra a ficha existente para editar.');showEditor(kind,{...dupe},{id:dupe.id});return;}
     target=dupe;
   }
  }
  // Mesmo em edição manual, nunca sobrescrever outra variante inadvertidamente.
  const conflict=list.find(x=>x.id!==target?.id && sameCard(x,payload,kind));
  if(conflict){alertMsg('Já existe esta carta com essa raridade e edição. Exclua ou edite a versão existente.');return;}
  const garage=window.F1App.getGarage();
  if(Array.isArray(garage.deletedCards?.[kind]))garage.deletedCards[kind]=garage.deletedCards[kind].filter(key=>key!==cardKey(payload,kind));
  if(target)Object.assign(target,payload);
  else list.push({id:(kind==='drivers'?'dcustom_':'pcustom_')+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'_'+Math.random().toString(36).slice(2)),...payload});
  window.F1App.refresh();window.F1Session?.scheduleSave?.();closeModal();alertMsg('Carta salva na sua garagem. Confira o status de sincronização.');
 };
}
function cardKey(x,kind){return [norm(x.name),x.rarity||'Common',kind==='drivers'?editionKey(x.editionLabel):''].join('|')}
function deleteCard(kind,id){
 const db=window.F1App?.getGarage?.();const list=db?.[kind];const index=list?.findIndex(x=>x.id===id)??-1;
 if(index<0)return false;
 const card=list[index];const references=(db.saved||[]).filter(x=>Array.isArray(x.ids)&&x.ids.includes(id)).length;
 const extra=references?` Ela aparece em ${references} setup(s) salvos, que precisarão ser revisados.`:'';
 if(!confirm(`Excluir ${card.name} (${rarities.find(([k])=>k===card.rarity)?.[1]||card.rarity}) desta garagem? Esta exclusão será sincronizada com sua conta.${extra}`))return false;
 if(!db.deletedCards||typeof db.deletedCards!=='object')db.deletedCards={parts:[],drivers:[]};
 if(!Array.isArray(db.deletedCards[kind]))db.deletedCards[kind]=[];
 const key=cardKey(card,kind);if(!db.deletedCards[kind].includes(key))db.deletedCards[kind].push(key);
 list.splice(index,1);
 window.F1App.refresh();window.F1Session?.scheduleSave?.();alertMsg('Carta excluída. Confira a sincronização antes de trocar de dispositivo.');return true;
}
function openManual(kind){openModal();showEditor(kind,empty(kind))}
function decorateGarage(){
 const garage=$('garage');if(!garage)return;
 const panel=garage.querySelector('.panel');if(!panel)return;
 if(!garage.querySelector('#gbrGarageQuickBar')){
  const bar=document.createElement('div');bar.id='gbrGarageQuickBar';bar.className='gbr-quick-bar';
  bar.innerHTML='<div><span class="kicker">CADASTRO RÁPIDO</span><strong>Peças e pilotos por print</strong><small>Cartas repetidas são detectadas por nome + raridade + edição.</small><span id="gbrDupSummary" class="gbr-duplicate-summary" aria-live="polite"></span></div><div class="gbr-bar-buttons"><button type="button" id="gbrOpenPrint" class="btn primary">▧ IMPORTAR PRINT</button><button type="button" id="gbrOpenManual" class="btn outline">+ NOVO ITEM</button></div>';
  const hint=panel.querySelector('.garage-hint');hint?hint.after(bar):panel.prepend(bar);
  $('gbrOpenPrint').onclick=openModal;
  $('gbrOpenManual').onclick=()=>openManual($('garageType').value);
 }
 const kind=$('garageType').value;const data=window.F1App?.getGarage?.()?.[kind]||[];const counts=new Map();data.forEach(c=>{const k=cardKey(c,kind);counts.set(k,(counts.get(k)||0)+1)});const copies=[...counts.values()].reduce((n,count)=>n+Math.max(0,count-1),0);if($('gbrDupSummary'))$('gbrDupSummary').textContent=copies?`⚠ ${copies} duplicata(s) detectada(s) · use Excluir na carta repetida`:'✓ Nenhuma duplicata identificada nesta categoria';
 const filter=$('rarityFilter');rarities.forEach(([value,label])=>{if(!Array.from(filter.options).some(o=>o.value===value))filter.add(new Option(label,value));});
 const table=$('garageTable')?.querySelector('table');if(!table)return;
 table.querySelectorAll('tbody tr').forEach(tr=>{
  const dataInput=tr.querySelector('input[data-id]');const id=dataInput?.dataset.id;
  if(!id)return;
  const cell=tr.querySelector('td:nth-child(2)');if(!cell||cell.querySelector('.gbr-row-edit'))return;
  // A etiqueta de coleção já é apresentada por renderGarage (app.js). Não duplicá-la.
  const btn=document.createElement('button');btn.type='button';btn.className='gbr-row-edit';btn.textContent='✎ Editar nome / ficha';btn.setAttribute('aria-label','Editar nome e dados de '+(cell.querySelector('b')?.textContent||'esta carta'));
  btn.addEventListener('click',()=>editExisting($('garageType').value,id));cell.append(btn);
 });
 // O seletor principal é preenchido e validado em renderGarage (app.js).
}
/* 16/12/2026 — Backup da garagem: exportação com envelope versionado e importação validada.
   Sem tokens, e-mail ou sessão; limita tamanho/profundidade; bloqueia __proto__/constructor/prototype;
   mostra prévia do que muda e só grava após confirmação, pelo caminho oficial (F1App.setGarage + scheduleSave). */
const BACKUP_FORMAT='gbr-racing-lab/garage-backup',BACKUP_SCHEMA=1,BACKUP_MAX_BYTES=2*1024*1024;
const FORBIDDEN_KEYS=new Set(['__proto__','constructor','prototype']);
const SENSITIVE_KEY=/token|password|passwd|secret|e-?mail|session|jwt|api_?key|access_?key|refresh|^user_?id$|^auth(?:orization)?$/i;
const GARAGE_KEYS=['parts','drivers','saved','favoriteSetups','raceAnalyses','gpPodiumObservations','trackPlans','deletedCards','chests','schemaVersion','legacyV2Import'];
const CARD_FIELDS={
 parts:{str:['id','category','name','rarity'],num:['level','series','speed','corner','power','qualifying','pit','overtakeMode','progressCurrent','progressMax'],bool:['owned','importedByPrint']},
 drivers:{str:['id','name','rarity','editionLabel'],num:['level','series','overtaking','defending','qualifying','raceStart','tyreUse','progressCurrent','progressMax'],bool:['owned','importedByPrint']}
};
const CARD_RARITIES=new Set(['Common','Rare','Epic','Legendary','Special']);
const LIMITS={depth:12,array:5000,string:4000,keys:400};
class BackupError extends Error{}
function byteLength(text){try{return new TextEncoder().encode(text).length}catch{return String(text).length*3}}
// Cópia JSON-pura. mode 'export' descarta chaves sensíveis/proibidas; 'import' rejeita as proibidas.
function cleanTree(value,mode,stats,depth=0,path='raiz'){
 if(depth>LIMITS.depth)throw new BackupError('Estrutura aninhada demais em '+path+'.');
 if(value===null||typeof value==='boolean')return value;
 if(typeof value==='number'){if(!Number.isFinite(value))throw new BackupError('Número inválido em '+path+'.');return value}
 if(typeof value==='string'){if(value.length>LIMITS.string)throw new BackupError('Texto longo demais em '+path+'.');return value}
 if(Array.isArray(value)){if(value.length>LIMITS.array)throw new BackupError('Lista grande demais em '+path+'.');return value.map((v,i)=>cleanTree(v,mode,stats,depth+1,path+'['+i+']'))}
 if(typeof value!=='object')throw new BackupError('Tipo não permitido em '+path+'.');
 const keys=Object.keys(value);if(keys.length>LIMITS.keys)throw new BackupError('Objeto com chaves demais em '+path+'.');
 const out={};
 for(const key of keys){
  if(FORBIDDEN_KEYS.has(key)){if(mode==='import')throw new BackupError('Chave proibida "'+key+'" em '+path+'. Arquivo recusado.');continue}
  if(SENSITIVE_KEY.test(key)){stats.sensitive++;continue}
  out[key]=cleanTree(value[key],mode,stats,depth+1,path+'.'+key);
 }
 return out;
}
function cleanCard(raw,kind,index,stats){
 const label=(kind==='parts'?'Peça':'Piloto')+' #'+(index+1);
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new BackupError(label+': formato inválido.');
 const spec=CARD_FIELDS[kind],out={};
 for(const key of Object.keys(raw)){
  if(spec.str.includes(key)){if(raw[key]==null)continue;if(typeof raw[key]!=='string'||raw[key].length>120)throw new BackupError(label+': campo "'+key+'" inválido.');out[key]=raw[key]}
  else if(spec.num.includes(key)){if(raw[key]==null||raw[key]==='')continue;const v=typeof raw[key]==='string'&&/^\s*-?\d+(?:[.,]\d+)?\s*$/.test(raw[key])?Number(raw[key].replace(',','.')):raw[key];if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>99999)throw new BackupError(label+': "'+key+'" precisa ser número entre 0 e 99999.');out[key]=v}
  else if(spec.bool.includes(key)){if(typeof raw[key]!=='boolean')throw new BackupError(label+': "'+key+'" precisa ser verdadeiro/falso.');out[key]=raw[key]}
  else stats.ignoredFields++;
 }
 if(!out.id)throw new BackupError(label+': identificador ausente.');
 if(!out.name||!out.name.trim())throw new BackupError(label+': nome ausente.');
 if(out.rarity!==undefined&&!CARD_RARITIES.has(out.rarity))throw new BackupError(label+' ('+out.name+'): raridade desconhecida.');
 if(out.level!==undefined&&(out.level>99||!Number.isInteger(out.level)))throw new BackupError(label+' ('+out.name+'): nível inválido.');
 if(out.series!==undefined&&(out.series<0||out.series>99))throw new BackupError(label+' ('+out.name+'): série inválida.');
 if(typeof out.owned!=='boolean')out.owned=false;
 return out;
}
function exportBackup(garage,now=new Date()){
 const stats={sensitive:0};
 const data=cleanTree(garage&&typeof garage==='object'?garage:{},'export',stats);
 return {format:BACKUP_FORMAT,backupSchema:BACKUP_SCHEMA,exportedAt:now.toISOString(),app:'GBR Racing Lab',garageSchemaVersion:Number(data.schemaVersion)||null,garage:data};
}
function diffCards(current,incoming,kind){
 const before=new Map((Array.isArray(current?.[kind])?current[kind]:[]).filter(x=>x&&x.id!=null).map(x=>[String(x.id),x]));
 const stats=kind==='parts'?CARD_FIELDS.parts.num.filter(k=>!['level','series','progressCurrent','progressMax'].includes(k)):CARD_FIELDS.drivers.num.filter(k=>!['level','series','progressCurrent','progressMax'].includes(k));
 const r={total:incoming.length,owned:incoming.filter(x=>x.owned).length,ownedBefore:[...before.values()].filter(x=>x.owned).length,added:0,removed:0,levelChanged:0,ownedChanged:0,statsChanged:0};
 const seen=new Set();
 for(const card of incoming){const old=before.get(String(card.id));seen.add(String(card.id));
  if(!old){r.added++;continue}
  if(Number(old.level||0)!==Number(card.level||0))r.levelChanged++;
  if(!!old.owned!==!!card.owned)r.ownedChanged++;
  if(stats.some(k=>Number(old[k]||0)!==Number(card[k]||0)))r.statsChanged++;
 }
 r.removed=[...before.keys()].filter(id=>!seen.has(id)).length;
 return r;
}
function parseBackup(text,current){
 if(typeof text!=='string')return {ok:false,error:'Arquivo ilegível.'};
 if(byteLength(text)>BACKUP_MAX_BYTES)return {ok:false,error:'Arquivo maior que 2 MB. Importação recusada.'};
 let raw;try{raw=JSON.parse(text)}catch{return {ok:false,error:'O arquivo não é um JSON válido.'}}
 try{
  const stats={sensitive:0,ignoredFields:0};
  const tree=cleanTree(raw,'import',stats);
  if(!tree||typeof tree!=='object'||Array.isArray(tree))throw new BackupError('Estrutura principal inválida.');
  let source=tree,envelope=false;
  if(tree.format!==undefined||tree.garage!==undefined){
   if(tree.format!==BACKUP_FORMAT)throw new BackupError('Formato de backup desconhecido.');
   if(!Number.isInteger(tree.backupSchema)||tree.backupSchema<1||tree.backupSchema>BACKUP_SCHEMA)throw new BackupError('Versão de backup não suportada por esta versão do app.');
   source=tree.garage;envelope=true;
   if(!source||typeof source!=='object'||Array.isArray(source))throw new BackupError('Backup sem dados de garagem.');
  }
  if(!Array.isArray(source.parts)||!Array.isArray(source.drivers))throw new BackupError('Backup sem listas de peças e pilotos.');
  const allowed=new Set([...GARAGE_KEYS,...Object.keys(current&&typeof current==='object'?current:{}).filter(k=>!FORBIDDEN_KEYS.has(k)&&!SENSITIVE_KEY.test(k))]);
  const ignoredKeys=[],garage={};
  for(const key of Object.keys(source)){if(!allowed.has(key)){ignoredKeys.push(key);continue}garage[key]=source[key]}
  for(const kind of ['parts','drivers']){
   garage[kind]=source[kind].map((c,i)=>cleanCard(c,kind,i,stats));
   const ids=new Set();for(const c of garage[kind]){if(ids.has(String(c.id)))throw new BackupError('Identificador repetido em '+(kind==='parts'?'peças':'pilotos')+': '+c.id+'.');ids.add(String(c.id))}
  }
  for(const key of ['saved','favoriteSetups','raceAnalyses','gpPodiumObservations'])if(garage[key]!==undefined&&!Array.isArray(garage[key]))throw new BackupError('"'+key+'" precisa ser uma lista.');
  for(const key of ['trackPlans','deletedCards','chests'])if(garage[key]!==undefined&&(garage[key]===null||typeof garage[key]!=='object'||Array.isArray(garage[key])))throw new BackupError('"'+key+'" precisa ser um objeto.');
  if(garage.schemaVersion!==undefined&&!(Number.isInteger(garage.schemaVersion)&&garage.schemaVersion>=0&&garage.schemaVersion<1000))throw new BackupError('schemaVersion inválido.');
  const count=(g,k)=>Array.isArray(g?.[k])?g[k].length:0;
  const preview={envelope,exportedAt:envelope&&typeof tree.exportedAt==='string'?tree.exportedAt.slice(0,40):null,
   parts:diffCards(current,garage.parts,'parts'),drivers:diffCards(current,garage.drivers,'drivers'),
   lists:['saved','favoriteSetups','raceAnalyses','gpPodiumObservations'].map(k=>({key:k,before:count(current,k),after:count(garage,k)})),
   ignoredKeys,ignoredFields:stats.ignoredFields,sensitiveRemoved:stats.sensitive};
  return {ok:true,garage,preview};
 }catch(e){if(e instanceof BackupError)return {ok:false,error:e.message};return {ok:false,error:'Falha ao validar o backup.'}}
}
function downloadBackup(){
 const garage=window.F1App?.getGarage?.();if(!garage){alertMsg('Garagem indisponível.');return}
 const doc=exportBackup(garage);const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gbr-garagem-backup-'+doc.exportedAt.slice(0,10)+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 alertMsg('Backup exportado (sem dados de login).');
}
const LIST_LABEL={saved:'Setups salvos (histórico)',favoriteSetups:'Meus setups (favoritos)',raceAnalyses:'Corridas analisadas',gpPodiumObservations:'Observações de pódio GP'};
function closeBackup(){document.getElementById('gbrBackupModal')?.remove();if(!view)document.body.classList.remove('gbr-sheet-open')}
function showImportPreview(result){
 closeBackup();const p=result.preview;
 const row=(label,r)=>`<tr><td>${safe(label)}</td><td>${r.total}</td><td>${r.ownedBefore} → ${r.owned}</td><td>${r.levelChanged}</td><td>${r.statsChanged}</td><td>+${r.added} / −${r.removed}</td></tr>`;
 const warns=[];
 if(p.parts.removed||p.drivers.removed)warns.push(`${p.parts.removed+p.drivers.removed} carta(s) da garagem atual não existem no arquivo e deixarão de aparecer.`);
 if(p.ignoredKeys.length)warns.push('Seções desconhecidas ignoradas: '+p.ignoredKeys.slice(0,8).map(safe).join(', ')+(p.ignoredKeys.length>8?'…':'')+'.');
 if(p.ignoredFields)warns.push(p.ignoredFields+' campo(s) desconhecido(s) em cartas serão ignorados.');
 if(p.sensitiveRemoved)warns.push(p.sensitiveRemoved+' campo(s) com aparência de credencial foram descartados.');
 if(!p.envelope)warns.push('Arquivo no formato antigo (sem versão de backup). Confira com atenção.');
 const modal=document.createElement('div');modal.id='gbrBackupModal';modal.className='gbr-sheet';
 modal.innerHTML=`<div class="gbr-sheet-back" data-close></div><section class="gbr-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="gbrBackupTitle"><header class="gbr-sheet-head"><div><div class="kicker">MINHA GARAGEM / BACKUP</div><h2 id="gbrBackupTitle">Conferir importação</h2></div><button type="button" class="gbr-x" data-close aria-label="Fechar">×</button></header><div class="gbr-sheet-body"><div class="gbr-backup-preview">
 <p class="gbr-review-note">${p.exportedAt?'Backup gerado em '+safe(new Date(p.exportedAt).toLocaleString('pt-BR'))+'. ':''}Nada foi alterado ainda. Confira o que muda e confirme para substituir a garagem atual.</p>
 <div style="overflow-x:auto"><table><thead><tr><th>Cartas</th><th>Total</th><th>Possuo</th><th title="Cartas com nível alterado">Nível</th><th title="Cartas com atributos alterados">Atrib.</th><th title="Novas / saem">+/−</th></tr></thead><tbody>${row('Peças',p.parts)}${row('Pilotos',p.drivers)}</tbody></table></div>
 <table><thead><tr><th>Outros dados</th><th>Atual</th><th>Arquivo</th></tr></thead><tbody>${p.lists.map(l=>`<tr><td>${safe(LIST_LABEL[l.key]||l.key)}</td><td>${l.before}</td><td>${l.after}</td></tr>`).join('')}</tbody></table>
 ${warns.map(w=>`<p class="gbr-backup-warn">${w}</p>`).join('')}
 <label class="gbr-backup-ack"><input type="checkbox" id="gbrBackupAck"> Entendo que a garagem atual será substituída por este arquivo.</label>
 <div class="gbr-btnbar"><button type="button" class="btn outline" id="gbrBackupSaveFirst">↓ Exportar a atual antes</button><button type="button" class="btn outline" data-close>Cancelar</button><button type="button" class="btn primary" id="gbrBackupConfirm" disabled>Substituir garagem</button></div>
 </div></div></section>`;
 document.body.appendChild(modal);document.body.classList.add('gbr-sheet-open');
 modal.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeBackup);
 $('gbrBackupAck').onchange=e=>{$('gbrBackupConfirm').disabled=!e.target.checked};
 $('gbrBackupSaveFirst').onclick=downloadBackup;
 $('gbrBackupConfirm').onclick=()=>{
  if(!$('gbrBackupAck').checked)return;
  if(typeof window.F1App?.setGarage!=='function'){alertMsg('Não foi possível aplicar o backup.');return}
  window.F1App.setGarage(result.garage);window.F1Session?.scheduleSave?.();closeBackup();
  alertMsg('Backup importado. Confira o status de sincronização.');
 };
 $('gbrBackupAck').focus();
}
async function importFromFile(file){
 if(!file)return;
 if(file.size>BACKUP_MAX_BYTES){alertMsg('Arquivo maior que 2 MB. Importação recusada.');return}
 let text;try{text=await file.text()}catch{alertMsg('Não foi possível ler o arquivo.');return}
 const result=parseBackup(text,window.F1App?.getGarage?.());
 if(!result.ok){alertMsg('Importação recusada: '+result.error);return}
 showImportPreview(result);
}
function wireBackup(){
 const exp=$('exportBtn'),input=$('fileImport');
 // Substitui os manipuladores simples do app.js (mesmos botões/ids) pela versão validada.
 if(exp)exp.onclick=downloadBackup;
 if(input)input.onchange=e=>{const f=e.target.files?.[0];e.target.value='';importFromFile(f)};
}
window.GBRGarageBackup=Object.freeze({FORMAT:BACKUP_FORMAT,SCHEMA:BACKUP_SCHEMA,MAX_BYTES:BACKUP_MAX_BYTES,exportBackup,parseBackup,download:downloadBackup,importFromFile});
function bootstrap(){
 wireBackup();decorateGarage();const target=$('garageTable');if(!target)return;
 const observer=new MutationObserver(()=>decorateGarage());observer.observe(target,{childList:true});
 // Alt. de categoria e busca usam a renderização original do app.
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.getElementById('gbrBackupModal'))closeBackup();else if(view&&!busy)closeModal()}});
 window.GBRGaragePlus={parseOCR,loadOCR,openPrint:openModal,openManual,deleteCard,editExisting,editionKey,sameCard,cardKey};
}
bootstrap();
})();
