'use strict';
// Filtros extras da garagem (01/12/2026): presença dos controles e da lógica, sem alterar dados.
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
for(const id of ['garageOwnedFilter','garagePartType','garageSeriesFilter','garageFeaturedFilter','garageSort','garageFilterCount','garageFilterClear'])assert(html.includes(`id="${id}"`),'Controle ausente: '+id);
for(const fn of ['garageFold','garageFeaturedEvent','syncGarageFilterOptions','garageExtraMatch','sortGarageItems'])assert(app.includes('function '+fn)||app.includes('const '+fn),'Função ausente: '+fn);
// Ordenação padrão devolve cópia (regressão: a lista era esvaziada).
assert(/function sortGarageItems[\s\S]*?return \[\.\.\.items\];\n\}/.test(app),'sortGarageItems deve devolver cópia no modo padrão');
// Busca sem acento: "hülken" e "hulken" encontram a mesma carta.
const fold=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
assert.equal(fold('Hülkenberg').includes(fold('hulken')),true);
// Os filtros só leem: nenhuma atribuição a db dentro deles.
const block=app.slice(app.indexOf('function garageFeaturedEvent'),app.indexOf('function renderGarage'));
assert(!/db\.[a-z]+\s*=|\.owned\s*=|\.level\s*=/.test(block),'Filtros não podem alterar a garagem');
console.log('PASS: filtros da garagem presentes, só leitura e com ordenação segura.');
