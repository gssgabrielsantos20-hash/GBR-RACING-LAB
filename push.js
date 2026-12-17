/* GBR Racing Lab — notificações push no aparelho (ADR 0031).
   Integrante: ativa/desativa e escolhe os assuntos. Administrador: envia pela Edge Function send-push.
   A permissão só é pedida depois de um toque no botão (exigência do iPhone e boa prática). */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const TOPICS=[['duelos','Rotação de Duelos'],['eventos','Eventos de GP'],['avisos','Avisos do app']];
const LINKS=[['/','Painel'],['/#duel','Duelos'],['/#event','Pistas e eventos'],['/#notices','Avisos']];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const supported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ctx=()=>window.F1Session?.getContext?.()||null;
let state={sub:null,topics:TOPICS.map(t=>t[0]),busy:false,msg:'',admin:false};

function b64uToBytes(s){const p=s.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(p+'==='.slice((p.length+3)%4));return Uint8Array.from(bin,c=>c.charCodeAt(0));}
function toB64u(buf){let s='';for(const b of new Uint8Array(buf))s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
async function registration(){return navigator.serviceWorker.ready;}
async function publicKey(client){
 const {data}=await client.from('push_config').select('vapid_public').eq('id',1).maybeSingle();
 if(data?.vapid_public)return data.vapid_public;
 const r=await client.functions.invoke('send-push',{body:{action:'public-key'}});
 if(r.error||!r.data?.publicKey)throw new Error('Não foi possível preparar as notificações agora.');
 return r.data.publicKey;
}
async function save(client,sub){
 const j=sub.toJSON();
 const {error}=await client.rpc('push_register',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_topics:state.topics,p_user_agent:navigator.userAgent.slice(0,300)});
 if(error)throw new Error('Não foi possível salvar este aparelho. Tente de novo.');
}
async function refresh(){
 const c=ctx();state.sub=null;
 if(supported()&&c?.client&&!c.demo&&Notification.permission==='granted'){
  try{const reg=await registration();state.sub=await reg.pushManager.getSubscription();
   if(state.sub){const {data}=await c.client.from('push_subscriptions').select('topics').eq('endpoint',state.sub.endpoint).maybeSingle();
    if(data?.topics)state.topics=data.topics;else{await save(c.client,state.sub).catch(()=>{});}}}catch(_){}
 }
 render();
}
async function enable(){
 const c=ctx();if(!c?.client||c.demo||state.busy)return;state.busy=true;state.msg='Pedindo permissão…';render();
 try{
  const perm=await Notification.requestPermission();
  if(perm!=='granted'){state.msg=perm==='denied'?'Permissão negada. Para ativar depois, libere as notificações do GBR nos ajustes do aparelho.':'Permissão não concedida.';return;}
  const key=await publicKey(c.client);
  const reg=await registration();
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToBytes(key)});
  await save(c.client,sub);state.sub=sub;state.msg='Notificações ativadas neste aparelho.';
 }catch(e){state.msg=e?.message&&/Não foi/.test(e.message)?e.message:'Não foi possível ativar agora. Tente de novo em instantes.';console.warn('[GBR] push:',e?.name||e);}
 finally{state.busy=false;render();}
}
async function disable(){
 const c=ctx();if(!state.sub||state.busy)return;state.busy=true;render();
 try{const endpoint=state.sub.endpoint;await state.sub.unsubscribe().catch(()=>{});if(c?.client)await c.client.from('push_subscriptions').delete().eq('endpoint',endpoint);state.sub=null;state.msg='Notificações desativadas neste aparelho.';}
 catch(_){state.msg='Não foi possível desativar agora.';}finally{state.busy=false;render();}
}
async function saveTopics(){
 const c=ctx();const boxes=[...document.querySelectorAll('#gbrPushTopics input[type=checkbox]')];
 state.topics=boxes.filter(b=>b.checked).map(b=>b.value);
 if(!state.topics.length){state.msg='Escolha pelo menos um assunto ou desative as notificações.';render();return;}
 if(state.sub&&c?.client){try{await save(c.client,state.sub);state.msg='Assuntos atualizados.';}catch(e){state.msg=e.message;}}
 render();
}
function statusHTML(){
 const c=ctx();
 if(isIOS()&&!standalone())return `<p>No iPhone, as notificações funcionam com o GBR instalado na Tela de Início (iOS 16.4 ou mais novo):</p><ol class="gbr-push-steps"><li>No Safari, toque em <b>Compartilhar</b> (quadrado com seta).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra o GBR pelo ícone novo, entre na conta e volte a esta tela.</li></ol>`;
 if(!supported()){
  return '<p>Este navegador não recebe notificações. Tente o Chrome no Android ou o GBR instalado na Tela de Início do iPhone.</p>';
 }
 if(!c?.client||c.demo)return '<p>Entre na sua conta para ativar as notificações.</p>';
 if(Notification.permission==='denied')return '<p>As notificações do GBR estão bloqueadas neste aparelho. Libere nos ajustes do aparelho (ou do navegador) e volte aqui.</p>';
 const topics=`<fieldset class="gbr-push-topics" id="gbrPushTopics"><legend>Avisar sobre</legend>${TOPICS.map(([v,l])=>`<label><input type="checkbox" value="${v}" ${state.topics.includes(v)?'checked':''}> ${l}</label>`).join('')}</fieldset>`;
 if(state.sub)return `<p class="gbr-push-on">● Ativas neste aparelho</p>${topics}<div class="gbr-push-actions"><button type="button" class="btn outline" id="gbrPushDisable" ${state.busy?'disabled':''}>Desativar</button></div>`;
 return `<p>Receba um aviso no celular quando a rotação de Duelos for cadastrada, um evento começar ou sair um comunicado.</p>${topics}<div class="gbr-push-actions"><button type="button" class="btn primary" id="gbrPushEnable" ${state.busy?'disabled':''}>🔔 Ativar notificações</button></div>`;
}
function adminHTML(){
 return `<h3>Enviar notificação</h3><p class="muted mini">Somente administradores. Vai para todos os aparelhos inscritos no assunto escolhido.</p>
 <form id="gbrPushSendForm" class="gbr-push-send"><div class="row"><label class="field">Assunto<select id="gbrPushSendTopic">${TOPICS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label><label class="field">Abrir em<select id="gbrPushSendUrl">${LINKS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label></div>
 <label class="field">Título<input id="gbrPushSendTitle" maxlength="80" required placeholder="Ex.: Rotação de Duelos cadastrada"></label>
 <label class="field">Mensagem<textarea id="gbrPushSendBody" maxlength="240" rows="3" required placeholder="Ex.: Séries 10, 11 e 12 de 16 a 29/12. Confira as pistas."></textarea></label>
 <div class="gbr-push-actions"><button type="submit" class="btn primary" id="gbrPushSendBtn">Enviar notificação</button></div><p class="gbr-push-msg" id="gbrPushSendMsg" role="status" aria-live="polite"></p></form>`;
}
async function send(event){
 event.preventDefault();const c=ctx();const out=$('gbrPushSendMsg'),btn=$('gbrPushSendBtn');if(!c?.client)return;
 const payload={action:'send',topic:$('gbrPushSendTopic').value,url:$('gbrPushSendUrl').value,title:$('gbrPushSendTitle').value.trim(),body:$('gbrPushSendBody').value.trim()};
 if(!payload.title||!payload.body){out.textContent='Preencha título e mensagem.';return;}
 if(!confirm(`Enviar “${payload.title}” para todos os aparelhos inscritos em ${TOPICS.find(t=>t[0]===payload.topic)[1]}?`))return;
 btn.disabled=true;out.textContent='Enviando…';
 try{const r=await c.client.functions.invoke('send-push',{body:payload});
  if(r.error)throw r.error;const d=r.data||{};
  out.textContent=`Enviada para ${d.sent||0} de ${d.total||0} aparelho(s).`+(d.failed?` ${d.failed} falharam`+(d.removed?` (${d.removed} inscrição(ões) vencida(s) removida(s))`:'')+'.':'');
  $('gbrPushSendTitle').value='';$('gbrPushSendBody').value='';
 }catch(e){out.textContent='Não foi possível enviar agora. Confira se você é administrador e tente de novo.';console.warn('[GBR] push send:',e?.name||e);}
 finally{btn.disabled=false;}
}
function render(){
 const host=$('gbrPushPanel');if(!host)return;
 host.innerHTML=`<div class="gbr-push-head"><span class="gbr-push-icon" aria-hidden="true">🔔</span><div><h2>Notificações no celular</h2><p class="muted mini">Gratuito. Você escolhe os assuntos e pode desativar quando quiser.</p></div></div>${statusHTML()}<p class="gbr-push-msg" role="status" aria-live="polite">${esc(state.msg)}</p>${state.admin?`<div class="gbr-push-admin">${adminHTML()}</div>`:''}`;
 $('gbrPushEnable')?.addEventListener('click',enable);
 $('gbrPushDisable')?.addEventListener('click',disable);
 document.querySelectorAll('#gbrPushTopics input').forEach(b=>b.addEventListener('change',saveTopics));
 $('gbrPushSendForm')?.addEventListener('submit',send);
}
async function connect(){
 const c=ctx();state.msg='';state.admin=false;
 if(c?.client&&!c.demo&&window.GBRAdminCheck){try{const r=await window.GBRAdminCheck(c.client);state.admin=r?.data===true;}catch(_){}}
 await refresh();
 // Notificação tocada com o app fechado: abre a aba indicada no endereço (#duel, #event, #notices).
 const target=decodeURIComponent((location.hash||'').slice(1));
 if(target&&document.getElementById(target)?.classList.contains('tab')&&typeof window.tab==='function')window.tab(target);
}
function disconnect(){state={sub:null,topics:TOPICS.map(t=>t[0]),busy:false,msg:'',admin:false};render();}
// Notificação tocada com o app aberto: o service worker pede a troca de aba.
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const t=e.data?.type==='gbr-open-tab'&&String(e.data.tab||'');if(t&&document.getElementById(t)?.classList.contains('tab')&&typeof window.tab==='function')window.tab(t);});
document.addEventListener('DOMContentLoaded',render);if(document.readyState!=='loading')render();
window.GBRPush=Object.freeze({connect,disconnect,render});
})();
