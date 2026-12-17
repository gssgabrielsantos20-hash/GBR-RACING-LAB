'use strict';
// O CSS do modo claro gerado precisa estar atualizado e carregar antes da camada final de tema (ADR 0028).
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');const file=path.join(root,'gbr-tema-claro-gerado.css');
const before=fs.readFileSync(file,'utf8');
const run=spawnSync(process.execPath,[path.join(root,'tools/gerar-tema-claro.mjs')],{encoding:'utf8'});
assert.equal(run.status,0,run.stderr);
const after=fs.readFileSync(file,'utf8');
assert.equal(after,before,'gbr-tema-claro-gerado.css desatualizado: rode node tools/gerar-tema-claro.mjs');
for(const line of after.split('\n'))if(/^[^@/}\s]/.test(line))assert(line.startsWith('html[data-theme="light"]:not(#t):not(#t2) '),'Toda regra deve valer só no modo claro: '+line.slice(0,80));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const a=html.indexOf('gbr-tema-claro-gerado.css'),b=html.indexOf('gbr-tema-2026.css');
assert(a>0&&b>a,'O CSS gerado deve carregar antes de gbr-tema-2026.css');
console.log('PASS: modo claro gerado atualizado, restrito ao tema claro e na ordem certa.');
