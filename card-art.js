/* GBR Racing Lab 5.3 — referência visual AllClash 2026. Apenas URLs confirmadas, sem cópia de fotos no ZIP. */
(()=>{
'use strict';
// 08/12/2026 (auditoria, otimização 7): o login fazia 3 chamadas iguais a am_i_academy_admin. Esta checagem
// só decide o que mostrar na tela e fica guardada por 60 s por usuário; toda ação administrativa continua validada no banco (RLS/RPC).
if(!window.GBRAdminCheck){const memo={key:null,t:0,p:null};window.GBRAdminCheck=async client=>{let uid='';try{uid=(await client.auth.getSession())?.data?.session?.user?.id||''}catch(_){}
 if(memo.p&&memo.key===uid&&Date.now()-memo.t<60000)return memo.p;memo.key=uid;memo.t=Date.now();memo.p=Promise.resolve(client.rpc('am_i_academy_admin'));return memo.p;};}
const host='https://www.allclash.com/wp-content/uploads/2026/04/';
// Imagens de peças confirmadas no índice AllClash S12 (26/10/2026); todas mapeadas por nome e tipo.
const partUrls={
 'Power Grid':'battery-power-grid',
 'Anchor':'brakes-anchor',
 'Flow 2K':'brakes-flow-2k',
 'Bedrock':'engine-bedrock',
 'Wind Guard':'frontwing-wind-guard',
 'Laminar':'frontwing-laminar',
 'Scythe':'frontwing-scythe',
 'Cadence':'gearbox-cadence',
 'Flow Logic':'gearbox-flow-logic',
 'Air Channel':'rearwing-air-channel',
 'Shockwave':'suspension-shockwave',
 'Jumpstart':'suspension-jumpstart',
 'Stability Unit':'suspension-stability-unit',
 'Tempest':'engine-tempest',
 'Stratos':'gearbox-stratos',
 'Axis 3000':'engine-axis-3000',
 'Hotfix':'engine-hotfix',
 'Wobble':'rearwing-wobble',
 'Equilibrium':'suspension-equilibrium',
 // URL confirmada diretamente na página do AllClash 2026; usada também nos destaques dos Eventos GP.
 'Zephyr':'frontwing-zephyr',
 'Flashpoint':'frontwing-flashpoint','Leading Edge':'frontwing-leading-edge','Loose Fit':'frontwing-loose-fit',
 'Scramble':'brakes-scramble','Aegis':'brakes-aegis','Pressure Point':'brakes-pressure-point','Aura Lock':'brakes-aura-lock','Stabilix':'brakes-stabilix',
 'Curver 3.0':'suspension-curver-3-0','Motion Link V2':'suspension-motion-link-v2','Bounce':'suspension-bounce',
 'Downforce':'rearwing-downforce','Vibe Lift':'rearwing-vibe-lift','Impact':'rearwing-impact','Dominus':'rearwing-dominus',
 'Lockdown':'gearbox-lockdown','Shift X':'gearbox-shift-x','Fracture':'gearbox-fracture','Powerbox':'gearbox-powerbox',
 'Velocity':'engine-velocity','DriveOS':'engine-driveos','Overdrive':'engine-overdrive',
 'Energy Reserve':'battery-energy-reserve','Charge Core':'battery-charge-core','Spare Pack':'battery-spare-pack','Tailwind':'rearwing-tailwind'
};
const signatureNames=new Set(['verstappen','leclerc','piastri','sainz','hadjar','lawson']);
// Arte local recortada do cartaz oficial do GP de Abu Dhabi (enviado pelo usuário em 30/11/2026).
const localSignature=Object.freeze({lindblad:'assets/cards/lindblad-signature-2026.webp',hulkenberg:'assets/cards/hulkenberg-signature-2026.webp',russell:'assets/cards/russell-signature-2026.webp',norris:'assets/cards/norris-signature-2026.webp'}); // Russell/Norris: cartazes oficiais de 08/12/2026 // Hulkenberg: cartaz oficial do The Duelists 2 (01/12/2026)
const driverUrls={
 'bortoleto|Special|escolhas do paddock':'driver-bortoleto-paddock-picks',
 'bearman|Special|escolhas do paddock':'driver-bearman-paddock-picks',
 'hadjar|Special|escolhas do paddock':'driver-hadjar-paddock-picks',
 'antonelli|Special|escolhas do paddock':'driver-antonelli-paddock-picks',
 'bearman|Special|escolhas do paddock: turbo':'driver-bearman-paddock-picks-turbo',
 'hadjar|Epic|':'driver-hadjar-epic','sainz|Epic|':'driver-sainz-epic','piastri|Epic|':'driver-piastri-epic',
 'button|Legendary|':'driver-button-legendary','jenson button|Legendary|':'driver-button-legendary',
 'hunt|Legendary|':'driver-hunt-legendary','james hunt|Legendary|':'driver-hunt-legendary',
 'graham hill|Legendary|':'driver-ghill-legendary','g. hill|Legendary|':'driver-ghill-legendary','g hill|Legendary|':'driver-ghill-legendary','ghill|Legendary|':'driver-ghill-legendary',
 'damon hill|Legendary|':'driver-dhill-legendary','d. hill|Legendary|':'driver-dhill-legendary','d hill|Legendary|':'driver-dhill-legendary','dhill|Legendary|':'driver-dhill-legendary',
 'prost|Legendary|':'driver-prost-legendary','alain prost|Legendary|':'driver-prost-legendary',
 'senna|Legendary|':'driver-senna-legendary','ayrton senna|Legendary|':'driver-senna-legendary',
 'schumacher|Legendary|':'driver-schumacher-legendary','michael schumacher|Legendary|':'driver-schumacher-legendary'
};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const unique=list=>list.filter((value,index,array)=>value&&array.indexOf(value)===index);
const partCategories={'asa dianteira':'frontwing','freios':'brakes','suspensao':'suspension','asa traseira':'rearwing','cambio':'gearbox','motor':'engine','bateria':'battery'};
function partReference(item){
 // Imagem extraída do print fornecido, nunca URL imaginada. Overrides do admin continuam prioritários.
 const img=window.F1Reference?.parts?.[item.name]?.image;
 if(typeof img==='string'&&/^assets\/new-parts-20261022\/[a-z0-9-]+\.webp$/.test(img))return img;
 const mapped=partUrls[item.name];
 if(mapped)return host+'f1clash-'+mapped+'.jpg';
 const prefix=partCategories[norm(item.category)];
 const nameSlug=slug(item.name);
 return prefix&&nameSlug?host+'f1clash-'+prefix+'-'+nameSlug+'.jpg':'';
}
function driverReferenceCandidates(item,candidates,edition){
 const rarity=String(item.rarity||'').trim();
 const nameSlugs=unique(candidates.flatMap(name=>{const clean=norm(name).replace(/\./g,'').replace(/\s+/g,' ').trim();const words=clean.split(' ').filter(Boolean);const last=words[words.length-1]||clean;return unique([slug(last),slug(clean)]);}));
 const refs=[];const add=ref=>{if(ref&&!refs.includes(ref))refs.push(ref)};
 const addVariant=(nameSlug,rarityName,editionLabel)=>{
  const type=norm(rarityName);
  const editionNorm=norm(editionLabel).replace(/\s*:\s*/g,': ');
  if(!nameSlug||!type)return;
  if(type==='special'){
   if(editionNorm==='escolhas do paddock: turbo')add(host+'f1clash-driver-'+nameSlug+'-paddock-picks-turbo.jpg');
   if(editionNorm==='escolhas do paddock' || editionNorm==='escolhas do paddock: turbo' || !editionNorm)add(host+'f1clash-driver-'+nameSlug+'-paddock-picks.jpg');
   if(editionNorm)add(host+'f1clash-driver-'+nameSlug+'-'+slug(editionNorm)+'.jpg');
   return;
  }
  if(['common','rare','epic','legendary'].includes(type))add(host+'f1clash-driver-'+nameSlug+'-'+type+'.jpg');
 };
 for(const nameSlug of nameSlugs){
  if(norm(rarity)==='any'){
   addVariant(nameSlug,'Special','Escolhas do Paddock');
   addVariant(nameSlug,'Rare','');
   addVariant(nameSlug,'Epic','');
   addVariant(nameSlug,'Legendary','');
   addVariant(nameSlug,'Common','');
  }else addVariant(nameSlug,rarity,edition);
 }
 return refs;
}
function overrideKey(item,kind){return kind+'|'+norm(item.name)+'|'+String(item.rarity||'')+'|'+norm(item.editionLabel||'');}
function overrides(){try{const x=JSON.parse(localStorage.getItem('gbr_visual_images_v53')||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}}
const validUrl=s=>{try{const u=new URL(String(s||''));return u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=2048;}catch{return false}};
// Referências AllClash são somente leitura: podem ser exibidas remotamente, mas não
// podem ser gravadas como foto local/compartilhada nem copiadas para o Storage.
function isUnlicensedBoostReference(url,kind){if(kind!=='boosts')return false;try{const u=new URL(String(url||''));return u.protocol==='https:'&&u.hostname==='www.allclash.com'&&/^\/wp-content\/uploads\/2026\/10\/f1booster-[a-z0-9-]+\.png$/.test(u.pathname)}catch{return false}}
const cloud={client:null,rows:new Map(),loaded:false,admin:false,connected:false,error:'',channel:null,generation:0,poll:null};
function isRemote(item,kind){return cloud.rows.has(overrideKey(item,kind));}
function getRow(item,kind){return cloud.rows.get(overrideKey(item,kind))||null;}
function getSource(item,kind){if(!item)return {url:'',origin:'none'};const key=overrideKey(item,kind);
 const identity=kind==='drivers'&&item.rarity==='Legendary'&&!item.editionLabel?window.GBRLegendaryDrivers?.lookup?.(item.name):null;
 const aliases=identity?[identity.name,...identity.aliases].filter(name=>norm(name)!==norm(item.name)).map(name=>overrideKey({...item,name},kind)):[];
 const remoteCandidate=cloud.rows.get(key)||aliases.map(alias=>cloud.rows.get(alias)).find(row=>row&&validUrl(row.image_url));
 const remote=remoteCandidate&&!isUnlicensedBoostReference(remoteCandidate.image_url,kind)?remoteCandidate:null;
 if(remote&&validUrl(remote.image_url))return {url:remote.image_url,origin:'shared'};
 const local=overrides(),manual=local[key]||aliases.map(alias=>local[alias]).find(url=>validUrl(url)&&!isUnlicensedBoostReference(url,kind));
 if(manual&&validUrl(manual)&&!isUnlicensedBoostReference(manual,kind))return {url:manual,origin:'local'};
 // Imagem local do evento enviada pelo usuário é válida como referência visual, não como tabela de atributos.
 // Boosts usam o mesmo canal local/compartilhado de pilotos e peças.
 // Boosts com URL pública confirmada usam a referência remota diretamente no cartão.
 // Não baixamos nem copiamos o arquivo; upload/admin e overrides locais continuam prioritários.
 if(kind==='boosts'){
  const catalogItem=window.GBRBoostCatalog?.get?.(item.id);
  const visual=window.GBRBoostCatalog?.getVisual?.(item.id)||window.GBRBoostCatalog?.getVisual?.(item.name);
  const localAsset=catalogItem?.localAsset||visual?.localAsset;
  if(typeof localAsset==='string'&&/^assets\/boosts\/[a-z0-9-]+\.(png|webp)$/.test(localAsset))return {url:localAsset,origin:'local'};
  const reference=visual?.imageReferenceUrl;
  if(validUrl(reference)&&isUnlicensedBoostReference(reference,'boosts'))return {url:reference,origin:'reference'};
  return {url:'',origin:'none'};
 }
 if(identity?.imageUrl&&(validUrl(identity.imageUrl)||validEventArt(identity.imageUrl)))return {url:identity.imageUrl,origin:'reference'};
 // Links concretos encontrados no AllClash em 29/10/2026; não derivar URL a partir de aliases desconhecidos.
 if(kind==='drivers'&&item.rarity==='Legendary'&&!item.editionLabel){
  return {url:'',origin:'none'}; // Identidades sem URL confirmada ficam sem arte até auditoria administrativa.
 }
 if(kind==='drivers'&&window.GBRSpecialEditions?.groupOf?.(item)==='green'){
  const key=slug(item.name);
  if(localSignature[key])return {url:localSignature[key],origin:'local'};
  return signatureNames.has(key)?{url:host+'f1clash-driver-'+key+'-signature-stars.jpg',origin:'reference'}:{url:'',origin:'none'};
 }
 if(kind==='parts'){
  const url=partReference(item);
  return url?{url,origin:'reference'}:{url:'',origin:'none'};
 }
 if(partUrls[item.name]||window.F1Reference?.parts?.[item.name])return {url:'',origin:'none'};
 const edition=norm(item.editionLabel).replace(/\s*:\s*/g,': '),raw=norm(item.name),clean=raw.replace(/\./g,'').replace(/\s+/g,' ').trim();
 const words=clean.split(' ').filter(Boolean),last=words[words.length-1]||clean,initial=words[0]?.[0]||'',candidates=[];
 for(const key of [raw,clean,initial&&last&&`${initial}. ${last}`,initial&&last&&`${initial} ${last}`,initial&&last&&`${initial}${last}`,last])if(key&&!candidates.includes(key))candidates.push(key);
 for(const nameKey of candidates){const slug=driverUrls[nameKey+'|'+item.rarity+'|'+edition];if(slug)return {url:host+'f1clash-'+slug+'.jpg',origin:'reference'};}
 for(const url of driverReferenceCandidates(item,candidates,edition))return {url,origin:'reference'};
 return {url:'',origin:'none'};
}
function getImage(item,kind){return getSource(item,kind).url;}
// Fallback de imagem da ficha de GP: foto do usuário/academia > arte local do evento > referência externa.
// A existência da arte local é verificada pela própria carga; URL remota presumida não é tratada como foto validada.
function validEventArt(path){return typeof path==='string'&&/^assets\/events\/featured\/[a-z0-9-]+\.webp$/.test(path)}
function tryNextImage(img){
 if(!img)return;
 let next=[];
 try{next=JSON.parse(img.dataset?.fallbackUrls||'[]')}catch{};
 while(next.length){
  const url=next.shift();
  if(validEventArt(url)||validUrl(url)){
   img.dataset.fallbackUrls=JSON.stringify(next);
   img.src=url;
   return;
  }
 }
 img.closest?.('.gbr-card-thumb')?.classList?.remove('has-photo');
 img.remove?.();
}
function thumb(item,kind,options={}){
 if(!item)return '';
 const {url,origin}=getSource(item,kind),label=kind==='parts'?'Peça':'Piloto';
 const eventArt=validEventArt(options?.eventArt)?options.eventArt:'';
 const urls=[];
 const add=u=>{if(u&&!urls.includes(u))urls.push(u)};
 if(origin==='shared'||origin==='local'||origin==='reference') {add(url);add(eventArt)}
 else {add(eventArt);add(url)}
 const first=urls[0]||'',other=urls.slice(1);
 const placeholder=kind==='parts'?'◇':'◉';
 const description=origin==='shared'?'Foto compartilhada da academia':origin==='local'?'Foto local deste dispositivo':eventArt?'Foto ilustrativa do evento com imagem de reserva':origin==='reference'?'Imagem externa de referência':'Foto não cadastrada';
 return `<span class="gbr-card-thumb ${first?'has-photo':''}" title="${esc(description)}"><span class="gbr-thumb-placeholder" aria-hidden="true">${placeholder}</span>${first?`<img src="${esc(first)}" data-fallback-urls="${esc(JSON.stringify(other))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="${esc(label+' '+item.name)}" data-gbr-fallback="1">`:''}</span>`;
}
function fireUpdate(){document.dispatchEvent(new CustomEvent('gbr-card-art-updated',{detail:status()}));if(window.F1App?.refresh){try{window.F1App.refresh()}catch(e){console.warn('Refresh de miniaturas:',e)}}}
function status(){return {connected:cloud.connected,loaded:cloud.loaded,admin:cloud.admin,error:cloud.error,shared:cloud.rows.size,local:Object.keys(overrides()).length};}
function localClear(keys){const current=overrides();for(const k of keys)delete current[k];localStorage.setItem('gbr_visual_images_v53',JSON.stringify(current));}
// URL de prévia local (sem publicação). Nunca confundir este estado com foto compartilhada.
function saveLocal(item,kind,url){
 if(!item||!['drivers','parts','boosts'].includes(kind))throw Error('Tipo de item inválido.');
 url=String(url||'').trim();if(!validUrl(url))throw Error('Informe uma URL HTTPS válida e sem credenciais.');if(isUnlicensedBoostReference(url,kind))throw Error('Este link AllClash é apenas referência externa e não pode ser cadastrado como foto de boost sem autorização.');
 const current=overrides(),key=overrideKey(item,kind);current[key]=url;
 localStorage.setItem('gbr_visual_images_v53',JSON.stringify(current));fireUpdate();return {key,url,scope:'this-browser'};
}
function disconnect(){cloud.generation++;cloud.realtime=null;if(cloud.channel&&cloud.client){cloud.client.removeChannel(cloud.channel).catch(()=>{});}cloud.channel=null;cloud.client=null;cloud.loaded=false;cloud.connected=false;cloud.admin=false;cloud.error='';cloud.rows.clear();if(cloud.poll)clearInterval(cloud.poll);cloud.poll=null;fireUpdate();}
async function refreshRemote(silent=false){const client=cloud.client,gen=cloud.generation;if(!client)return status();try{
 const {data,error}=await client.from('gbr_card_images').select('card_key,kind,card_name,rarity,edition_label,image_url,storage_path,updated_at').limit(1500);
 if(error)throw error;if(gen!==cloud.generation)return status();const next=new Map();for(const row of data||[])if(validUrl(row.image_url))next.set(row.card_key,row);
 let changed=next.size!==cloud.rows.size||!cloud.loaded;for(const [key,row] of next)if(cloud.rows.get(key)?.image_url!==row.image_url)changed=true;
 cloud.rows=next;cloud.loaded=true;cloud.connected=true;cloud.error='';if(changed&&!silent)fireUpdate();return status();
 }catch(e){if(gen!==cloud.generation)return status();cloud.error=e.message||'Falha de leitura';cloud.connected=false;console.warn('Biblioteca visual sem sincronização:',cloud.error);if(!silent)fireUpdate();return status();}}
async function connect({client,demo=false}={}){disconnect();if(!client||demo)return status();cloud.client=client;const gen=cloud.generation;
 const perm=await window.GBRAdminCheck(client);if(gen!==cloud.generation)return status();cloud.admin=!perm.error&&perm.data===true;
 await refreshRemote();if(gen!==cloud.generation)return status();
 try{cloud.channel=client.channel('gbr-card-art-v54').on('postgres_changes',{event:'*',schema:'public',table:'gbr_card_images'},()=>{refreshRemote().catch(console.warn)}).subscribe(st=>{cloud.realtime=st});}catch(e){console.warn('Realtime imagens:',e)}
 // Releitura completa só como reserva, quando o canal em tempo real não está ativo.
 cloud.poll=setInterval(()=>{if(document.visibilityState==='visible'&&cloud.realtime!=='SUBSCRIBED')refreshRemote(true).then(()=>fireUpdate()).catch(()=>{})},120000);
 return status();}
async function ensureAdmin(){if(!cloud.client||!cloud.admin)throw Error('Entre com uma conta de administrador da academia.');}
async function saveRemote(item,kind,url,storagePath=null){await ensureAdmin();url=String(url||'').trim();if(!validUrl(url))throw Error('Informe uma URL HTTPS válida.');if(isUnlicensedBoostReference(url,kind))throw Error('Este link AllClash é apenas referência externa e não pode ser publicado como foto de boost sem autorização.');const card_key=overrideKey(item,kind);const {data:{user},error:authError}=await cloud.client.auth.getUser();if(authError||!user)throw Error('Sessão expirada. Entre novamente.');
 const record={card_key,kind,card_name:String(item.name),rarity:String(item.rarity||''),edition_label:String(item.editionLabel||''),image_url:url,storage_path:storagePath,updated_at:new Date().toISOString(),updated_by:user.id};
 const {error}=await cloud.client.from('gbr_card_images').upsert(record,{onConflict:'card_key'});if(error)throw error;localClear([card_key]);await refreshRemote();return record;
}
async function deleteRemote(item,kind){await ensureAdmin();const key=overrideKey(item,kind);const {error}=await cloud.client.from('gbr_card_images').delete().eq('card_key',key);if(error)throw error;localClear([key]);await refreshRemote();}
async function convertFile(file){if(!file||!/^image\/(?:jpeg|png|webp|heic|heif)$/i.test(file.type))throw Error('Selecione uma foto JPG, PNG ou WebP. Fotos HEIC/HEIF podem precisar de conversão para JPG ou PNG antes de enviar.');
 if(file.size>16*1024*1024)throw Error('Imagem muito grande. Escolha uma foto de até 16 MB.');
 const src=URL.createObjectURL(file);try{const img=await new Promise((resolve,reject)=>{const v=new Image();v.onload=()=>resolve(v);v.onerror=()=>reject(Error('Não foi possível abrir a foto. Escolha JPG, PNG ou WebP.'));v.src=src;});
 const ratio=Math.min(1,760/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.round(img.naturalWidth*ratio);canvas.height=Math.round(img.naturalHeight*ratio);const ctx=canvas.getContext('2d');if(!ctx)throw Error('Seu navegador não suporta preparar esta imagem.');ctx.drawImage(img,0,0,canvas.width,canvas.height);
 let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.83));if(!blob)throw Error('Falha ao converter imagem.');
 if(blob.type!=='image/webp')blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.81));
 if(!blob)throw Error('Falha ao converter imagem.');const mime=blob.type==='image/webp'?'image/webp':'image/jpeg';const ext=mime==='image/webp'?'webp':'jpg';if(blob.size>1572864)throw Error('A foto ainda está grande demais. Use uma versão menor.');return {blob,mime,ext};
 }finally{URL.revokeObjectURL(src)}}
async function uploadRemote(item,kind,file){await ensureAdmin();const {blob,mime,ext}=await convertFile(file);const safeKey=norm(item.name).replace(/[^a-z0-9]+/g,'-').slice(0,40)||'carta';const fileId=crypto.randomUUID();const path=`${kind}/${safeKey}-${fileId}.${ext}`;
 const {error}=await cloud.client.storage.from('gbr-card-art').upload(path,blob,{contentType:mime,cacheControl:'3600',upsert:false});if(error)throw error;
 const {data}=cloud.client.storage.from('gbr-card-art').getPublicUrl(path);if(!validUrl(data?.publicUrl))throw Error('Não foi possível gerar o endereço da imagem.');
 try{return await saveRemote(item,kind,data.publicUrl,path)}catch(e){try{await cloud.client.storage.from('gbr-card-art').remove([path])}catch{}throw e;}
}
async function migrateLocal(items,progress){await ensureAdmin();const legacy=overrides();let count=0,skip=0,failed=[];
 for(const item of items){const key=overrideKey(item,item.kind),url=legacy[key];if(!url)continue;
  if(item.kind==='boosts'&&isUnlicensedBoostReference(url,'boosts')){skip++;continue;}
  if(cloud.rows.has(key)){skip++;continue;}
  try{await saveRemote(item,item.kind,url);count++}catch(e){failed.push(`${item.name}: ${e.message||e}`)}
  progress?.({count,skip,failed:failed.length});
 }
 return {count,skip,failed};}
// CSP sem 'unsafe-inline': fallback de imagem por delegação (evento error não borbulha; usar captura).
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.dataset&&t.dataset.gbrFallback)tryNextImage(t)},true);
window.GBRCardArt=Object.freeze({thumb,tryNextImage,getImage,getSource,getRow,isRemote,overrideKey,overrides,status,connect,disconnect,refreshRemote,saveLocal,saveRemote,deleteRemote,uploadRemote,migrateLocal,isUnlicensedBoostReference,coverage:()=>({parts:Object.keys(partUrls).length,driverVariants:Object.keys(driverUrls).length}),source:'https://www.allclash.com/'});
})();
