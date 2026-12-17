// Fase F1 (17/12/2026): Pit Wall redesenha ao abrir a aba; trocas de tela abrem no topo.
const fs=require('fs'),path=require('path'),assert=require('assert');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const app=r('app.js'),pw=r('gbr-pit-wall.js'),ev=r('events-gp.js');
const tabFn=app.slice(app.indexOf('function tab(t){'),app.indexOf('};',app.indexOf('function tab(t){'))+2);
assert(/if\(t==='gbr-pit-wall'\)window\.GBRPitWall\?\.init\?\.\(\)/.test(tabFn),'tab() reinicializa o Pit Wall');
assert(/window\.scrollTo\(0,0\)\};$/.test(tabFn),'tab() termina rolando ao topo');
const init=pw.slice(pw.indexOf('function init(){'),pw.indexOf('window.GBRPitWall='));
const iRender=init.indexOf('auditRender();'),iGuard=init.indexOf('if(bound)return;bound=true;'),iBind=init.indexOf('addEventListener');
assert(iRender>-1&&iGuard>iRender&&iBind>iGuard,'Pit Wall: redesenha sempre, registra eventos uma vez');
assert(/function changeView\([^)]*\)\{[^}]*window\.scrollTo\?\.\(0,0\)/.test(ev),'Eventos GP: troca de aba abre no topo');
console.log('ok f1-pitwall-rolagem');
