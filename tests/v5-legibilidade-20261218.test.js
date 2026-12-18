// Fase V5 (18/12/2026): pisos de 11 px (rótulo), 13 px (apoio) e 44 px (toque) sem !important novo.
const fs=require('fs'),path=require('path'),assert=require('assert');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const t=r('gbr-tema-2026.css'),race=r('race.css'),f1=r('f1-racing.css'),mp=r('mobile-premium.css'),app=r('app.js');
const v5=t.slice(t.indexOf('/* V5 18/12/2026')).replace(/\/\*[\s\S]*?\*\//g,'');
assert(!/!important/.test(v5)&&!/#[0-9a-fA-F]{3,8}\b/.test(v5),'V5 sem !important e sem hex');
assert(/\.mini\{font-size:13px!important/.test(race)&&!/\.mini\{font-size:11px/.test(race),'.mini 13 px');
assert(!/\.mobile-nav button small\{font-size:(8|9|10)px!important\}/.test(f1),'barra inferior sem rótulo < 11 px');
assert(!/\.gbr-backup-copy p\{font-size:1[01]px/.test(f1),'backup sem texto < 13 px');
assert(!/#dashTeamName,#dashTeamText,\.footer/.test(mp)&&!/\.telemetry-stat-detail,\s*\n?\s*\.telemetry-text-button/.test(mp),'apoio do Painel fora dos grupos de 11–12 px');
assert(/min-height:44px/.test(v5),'toque mínimo de 44 px');
assert(/<label class="gbr-own"><input type="checkbox"[^>]*data-field="owned"/.test(app),'Possuo: checkbox dentro de label (mesmo data-field)');
assert(/\.gbrpw-metrics b\{white-space:nowrap\}/.test(v5),'Pit Wall: número não quebra');
console.log('ok v5-legibilidade');
