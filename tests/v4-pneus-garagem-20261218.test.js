// Fase V4 (18/12/2026): selos de pneu S/M/H/W; garagem compacta no celular com os mesmos data-field; otimizador no tema claro.
const fs=require('fs'),path=require('path'),assert=require('assert');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const css=r('gbr-tema-2026.css'),app=r('app.js'),rain=r('gbr-rain-sim.js'),pre=r('gbr-pre-gp-ui.js'),gar=r('garage-plus.css'),gen=r('tools/gerar-tema-claro.mjs'),light=r('gbr-tema-claro-gerado.css');
for(const [k,c] of [['soft','#E10600'],['medium','#FFD12E'],['hard','#F5F5F5'],['wet','#0067AD']])assert(css.includes(`--tyre-${k}:${c}`),'cor do pneu '+k);
assert(/\.tyre-badge\{[^}]*border-radius:999px/.test(css),'selo redondo');
const v4=css.slice(css.indexOf('/* V4')).replace(/\/\*[\s\S]*?\*\//g,'');assert(!/!important/.test(v4),'sem !important novo');
for(const [n,s] of [['app',app],['chuva',rain],['pré-GP',pre]])assert(/tyre-badge--/.test(s),'selo aplicado em '+n);
assert(/\$\{tyreBadge\(s\.type\)\}\$\{TRACK_TYRE\[s\.type\]\}/.test(app),'texto do pneu continua ao lado do selo');
const g4=gar.slice(gar.indexOf('/* V4'));assert(/repeat\(30,minmax\(0,1fr\)\)/.test(g4)&&!/data-field/.test(g4.replace(/\/\*[\s\S]*?\*\//g,'')),'garagem compacta só por CSS');
assert(/'gbr-optimizer\.css'\]/.test(gen)&&/\.gbr-opt/.test(light),'otimizador incluído no tema claro gerado');
console.log('ok v4-pneus-garagem');
