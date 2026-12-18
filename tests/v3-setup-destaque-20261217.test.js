// Fase V3 (17/12/2026): destaque do setup lê só os totais já calculados; sem hex nem !important novos.
const fs=require('fs'),path=require('path'),assert=require('assert');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const js=r('builder-plus.js'),css=r('builder-plus.css');
const fn=js.slice(js.indexOf('function heroHTML'),js.indexOf('function driverHTML'));
assert(/s\?\.setup\?\.totals/.test(fn),'usa os totais do otimizador');
assert(!/optimize\(|scorePart\(|trackWeights\(/.test(fn),'não recalcula nada');
assert(/\$\{heroHTML\(s\)\}\s*\n\s*<div class="gbr-pilot-pair">/.test(js),'destaque antes da dupla de pilotos');
assert(/id="gbrExportCurrent"/.test(js)&&/openPNG\(lastSnapshot\)/.test(js),'exportar PNG intacto');
const v3=css.slice(css.indexOf('/* V3')).replace(/\/\*[\s\S]*?\*\//g,'');
assert(!/!important/.test(v3)&&!/#[0-9a-fA-F]{3,8}\b/.test(v3),'sem hex nem !important novos');
assert(/\.gbr-bld-score b\{font:800 44px\/48px/.test(css),'número de 44 px');
// cálculo de largura das barras: proporcional ao maior total, limitado a 0–100%
const sandbox={esc:x=>String(x)};const heroSrc=js.slice(js.indexOf('const HERO_KEYS'),js.indexOf('function driverHTML'));
const heroHTML=new Function('esc',heroSrc+';return heroHTML;')(sandbox.esc);
const html=heroHTML({carFocus:'corner',track:{},setup:{totals:{speed:100,corner:200,power:50,qualifying:0,pit:3},chosen:[{name:'A'}],required:[1]}});
assert(/<b>200<\/b><span>Curvas total do carro<br>foco da pista/.test(html),'número principal = total do foco');
assert(/width:50\.0%/.test(html)&&/width:100\.0%/.test(html)&&/width:0\.0%/.test(html),'barras proporcionais');
assert.strictEqual(heroHTML({setup:{totals:null}}),'','sem setup, sem destaque');
console.log('ok v3-setup-destaque');
