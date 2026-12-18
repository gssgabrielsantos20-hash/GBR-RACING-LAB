// Fase V2 (17/12/2026): barra mobile Início, Montador, Pistas, Duelos, Mais; Baús e Eventos de GP no Mais.
const fs=require('fs'),path=require('path'),assert=require('assert');
const r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=r('index.html'),ev=r('events-gp.js'),ni=r('navigation-icons.js'),css=r('mobile-premium.css');
const nav=html.slice(html.indexOf('<nav id="mobileNav"'),html.indexOf('</nav>',html.indexOf('<nav id="mobileNav"')));
assert.deepStrictEqual([...nav.matchAll(/data-tab="([a-z]+)"/g)].map(m=>m[1]),['dashboard','builder','event','duel'],'ordem da barra');
assert(/id="mobileMoreBtn"/.test(nav),'Mais continua na barra');
const more=html.slice(html.indexOf('id="mobileMorePanel"'),html.indexOf('</section>',html.indexOf('id="mobileMorePanel"')));
assert(/data-go="chests"/.test(more)&&!/data-go="builder"/.test(more),'Baús no Mais; Montador não repetido');
assert(/data-go=\\?"gbr-pit-wall\\?"\]'\);if\(anchor\)anchor\.after\(btn\)/.test(ev),'Eventos de GP inserido após o Pit Wall');
assert(/!direct\.has\(next\)/.test(ni),'Mais ativo só para telas fora da barra');
const v2=css.slice(css.indexOf('/* V2')).replace(/\/\*[\s\S]*?\*\//g,'');
assert(!/#0bedd8|00d2be6a/.test(css)&&!/!important/.test(v2)&&!/#[0-9a-fA-F]{3,8}\b/.test(v2),'sem hex solto nem !important novo na V2');
console.log('ok v2-barra-mobile');
