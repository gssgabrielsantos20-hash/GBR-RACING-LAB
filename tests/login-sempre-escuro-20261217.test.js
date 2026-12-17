// 17/12/2026: com a preferência "claro", a tela de login (#accessGate) aparece escura; ao entrar, vale a preferência.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','gbr-theme.js'),'utf8');
function run(hasGateAttr,gateHidden){
  const attrs={};if(hasGateAttr)attrs['data-gbr-has-gate']='';
  const html={style:{},setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]??null},hasAttribute(k){return k in attrs}};
  const gate=gateHidden===null?null:{classList:{contains:c=>c==='hide'&&gateHidden}};
  const document={documentElement:html,readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>id==='accessGate'?gate:null};
  const win={localStorage:{getItem:()=>'light',setItem(){}},addEventListener(){}};
  const ctx={document,window:win};vm.createContext(ctx);vm.runInContext(src,ctx);
  return [attrs['data-theme'],win.GBRTheme.current()];
}
assert.deepStrictEqual(run(true,null),['dark','light'],'index no <head>: login escuro, preferência preservada');
assert.deepStrictEqual(run(true,false),['dark','light'],'login visível: escuro');
assert.deepStrictEqual(run(true,true),['light','light'],'depois do login: claro');
assert.deepStrictEqual(run(false,null),['light','light'],'página sem login: preferência');
console.log('ok login-sempre-escuro');
