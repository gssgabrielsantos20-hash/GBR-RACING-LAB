'use strict';
// Regressão 01/12/2026: o painel de boosts da Central de Eventos só mostrava imagens locais (6 boosts).
// Ele deve usar a mesma fonte do restante do site (GBRCardArt: local, Biblioteca Visual ou referência publicada).
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.resolve(__dirname,'..');const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const src=read('events-gp.js');
const fn=src.slice(src.indexOf('function gpBoostRecommendationsHtml'),src.indexOf('function gpBoostPanelHtml'));
assert(/GBRCardArt\?\.getImage\?\.\(\{id:item\.id/.test(fn),'O painel GP deve resolver a imagem pelo GBRCardArt');
const ctx={window:{},console};vm.createContext(ctx);vm.runInContext(read('gbr-boost-catalog.js'),ctx);
const C=ctx.window.GBRBoostCatalog;
// Os cinco relatados pelo usuário têm referência visual publicada que o GBRCardArt usa no navegador.
for(const id of ['butterfly','pretzel','eclipse','dragon','surf']){
 assert(C.get(id),'boost ausente do motor: '+id);
 assert.match(String(C.getVisual(id)?.imageReferenceUrl||''),new RegExp('f1booster-'+id+'\\.png$'),'sem referência visual: '+id);
}
console.log('PASS: painel de boosts da Central GP usa a mesma fonte de imagens do site.');
