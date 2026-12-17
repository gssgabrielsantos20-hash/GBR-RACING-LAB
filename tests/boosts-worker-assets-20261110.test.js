
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('_worker.js','utf8'),ctx={Blob,DecompressionStream,Response,Request,URL,atob,Uint8Array};
vm.createContext(ctx);vm.runInContext(code.replace('export default {async fetch(request){','globalThis.__worker={async fetch(request){'),ctx);
(async()=>{for(const f of ['assets/boosts/autocontrole.webp','assets/boosts/guerreiro.webp','assets/boosts/lastro.webp','assets/boosts/instinct.webp','assets/boosts/downforce.webp','assets/boosts/hex.webp','card-art.js','gbr-boost-catalog.js','index.html']){
 const r=await ctx.__worker.fetch(new Request('https://example.pages.dev/'+f));assert.equal(r.status,200,f);
 const a=Buffer.from(await r.arrayBuffer()),b=fs.readFileSync(f);assert(a.equals(b),f+' bytes differ');
}console.log('PASS worker serves six local boost images and updated runtime files byte-for-byte');})().catch(e=>{console.error(e);process.exit(1)});
