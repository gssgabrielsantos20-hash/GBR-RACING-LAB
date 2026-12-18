#!/usr/bin/env node
// Gera gbr-tema-claro-gerado.css: equivalentes do modo claro para as cores fixas
// que os CSS antigos escrevem pensando no modo escuro (texto neon/branco, fundo azul-marinho).
// Uso: node tools/gerar-tema-claro.mjs   (reexecute sempre que um CSS antigo mudar)
// Decisão e critérios: docs/adr/0028-modo-claro-gerado-20261126.md
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// CSS carregados pelo index.html antes da camada de tema. Ficam de fora:
// gbr-tema-2026.css (camada final, feita à mão), setup-print-ui.css (o PNG exportado é escuro de propósito)
// e card-art.css (arte das cartas).
const SOURCES = ['race.css','mobile-premium.css','garage-plus.css','boosts-plus.css','builder-plus.css','favorites.css',
  'navigation-icons.css','f1-racing.css','events-gp.css','gbr-pit-wall.css','notices.css','gbr-intelligence.css',
  'telemetry-theme.css','dashboard-telemetry.css','ui-compact-5512.css','gbr-learning.css','gbr-recommendation.css',
  'oxanium-theme.css','gbr-theme.css','gbr-rebrand.css','gbr-visual-20261109.css','gbr-optimizer.css'];
// Seletores que devem continuar escuros: fotos/banners com texto claro por cima, botão principal, tela de login, splash.
const KEEP_DARK = /chest-cell|chest-legend|hero|banner|cover|splash|access-gate|gate-|auth|btn\.primary|\.primary\b|primary-|brand-mark|logo|backdrop|toast|tooltip|data-theme|theme-light|::selection|scrollbar|mobile-nav|gp-event-choice|card-art|gbr-art|export|print|\.track-flag|placeholder-art|photo|thumb/i;
const PREFIX = 'html[data-theme="light"]:not(#t):not(#t2)';

function parseColor(s) {
  s = s.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
    return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16), a: h.length === 8 ? parseInt(h.slice(6,8),16)/255 : 1 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) { let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4])/100 : +m[4]; return { r:+m[1], g:+m[2], b:+m[3], a }; }
  if (s === 'white' || s === '#fff') return { r:255,g:255,b:255,a:1 };
  if (s === 'black') return { r:0,g:0,b:0,a:1 };
  return null;
}
const lum = ({r,g,b}) => { const f = v => { v/=255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }; return .2126*f(r)+.7152*f(g)+.0722*f(b); };
function hsl({r,g,b}) {
  r/=255; g/=255; b/=255; const max=Math.max(r,g,b), min=Math.min(r,g,b), l=(max+min)/2;
  if (max === min) return { h:0, s:0, l };
  const d=max-min, s=l>.5 ? d/(2-max-min) : d/(max+min);
  let h = max===r ? (g-b)/d+(g<b?6:0) : max===g ? (b-r)/d+2 : (r-g)/d+4;
  return { h:h*60, s, l };
}
const COLOR_TOKEN = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/g;

// Texto: claro → equivalente legível sobre fundo claro.
function mapText(value) {
  const c = parseColor(value); if (!c) return null;
  if (lum(c) < 0.35 && c.a > 0.5) return null;          // já é escuro: legível no claro
  const { h, s } = hsl(c);
  if (c.a < 0.75) return 'var(--gt-muted)';
  if (s > 0.3) {
    if (h >= 140 && h <= 200) return 'var(--gt-acc)';   // ciano/verde-água da marca
    if (h > 200 && h < 260) return '#1F5FAE';           // azul
    if (h >= 35 && h < 70) return '#8A5A00';            // dourado/âmbar
    if (h < 35 || h >= 330) return '#B3261E';           // vermelho/laranja
    if (h >= 70 && h < 140) return '#2E7D32';           // verde
    return '#5B3FA8';                                   // roxo
  }
  return lum(c) > 0.6 ? 'var(--gt-text)' : 'var(--gt-muted)';
}
// Fundo: escuro → superfície clara. Gradiente só se todas as cores forem escuras.
function mapBackground(value) {
  if (/url\(/i.test(value)) return null;
  const colors = value.match(COLOR_TOKEN); if (!colors) return null;
  const parsed = colors.map(parseColor).filter(Boolean); if (!parsed.length) return null;
  const darkSolid = parsed.filter(c => c.a >= 0.3);
  if (!darkSolid.length || !darkSolid.every(c => lum(c) < 0.09)) return null;
  const avg = darkSolid.reduce((a,c) => a+lum(c), 0)/darkSolid.length;
  return avg < 0.02 ? 'var(--gt-s1)' : 'var(--gt-s2)';
}
function mapBorder(value) {
  const colors = value.match(COLOR_TOKEN); if (!colors) return null;
  const c = parseColor(colors[0]); if (!c || c.a < 0.3) return null;
  if (lum(c) < 0.09) return value.replace(colors[0], 'var(--gt-line)');
  const { h, s } = hsl(c);
  if (s > 0.3 && h >= 140 && h <= 200 && lum(c) > 0.35) return value.replace(colors[0], 'var(--gt-acc)');
  return null;
}

function* rules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0; const stack = [];
  while (i < css.length) {
    const open = css.indexOf('{', i), close = css.indexOf('}', i);
    if (close !== -1 && (open === -1 || close < open)) { stack.pop(); i = close+1; continue; }
    if (open === -1) break;
    const prelude = css.slice(i, open).trim();
    if (prelude.startsWith('@')) {
      if (/^@(media|supports)/.test(prelude)) { stack.push(prelude); i = open+1; continue; }
      let depth = 1, j = open+1; while (depth && j < css.length) { if (css[j]==='{') depth++; else if (css[j]==='}') depth--; j++; }
      i = j; continue;                                     // ignora @keyframes, @font-face etc.
    }
    const end = css.indexOf('}', open);
    yield { media: stack.filter(Boolean).join(' '), selector: prelude, body: css.slice(open+1, end) };
    i = end+1;
  }
}

const out = new Map();  // media -> [rule]
let count = 0;
for (const file of SOURCES) {
  for (const { media, selector, body } of rules(readFileSync(path.join(root, file), 'utf8'))) {
    if (/print/.test(media) || /prefers-color-scheme:\s*light/.test(media)) continue;
    const sels = selector.split(',').map(s => s.trim()).filter(s => s && !KEEP_DARK.test(s) && !/^(html|body|:root)\b/.test(s) && !/@/.test(s));
    if (!sels.length) continue;
    // Pseudo-elementos costumam ser véus sobre fotos: trocar o fundo deles por superfície clara esconde a imagem.
    const pseudo = sels.some(s => /::?(before|after)/.test(s));
    const decls = [];
    for (const raw of body.split(';')) {
      const k = raw.indexOf(':'); if (k < 0) continue;
      const prop = raw.slice(0,k).trim().toLowerCase(); const value = raw.slice(k+1).replace(/!important/,'').trim();
      let mapped = null;
      if (prop === 'color' || prop === '-webkit-text-fill-color') mapped = mapText(value);
      else if ((prop === 'background' || prop === 'background-color' || prop === 'background-image') && !pseudo) { const b = mapBackground(value); if (b) { decls.push(`background:${b}!important`); continue; } }
      else if (/^border(-(top|right|bottom|left))?(-color)?$/.test(prop)) mapped = mapBorder(value);
      else if (prop === 'fill' || prop === 'stroke') mapped = mapText(value);
      if (mapped) decls.push(`${prop}:${mapped}!important`);
    }
    if (!decls.length) continue;
    const scoped = sels.map(s => `${PREFIX} ${s}`).join(',\n');
    if (!out.has(media)) out.set(media, []);
    out.get(media).push(`${scoped}{${[...new Set(decls)].join(';')}}`);
    count++;
  }
}
let css = `/* GERADO por tools/gerar-tema-claro.mjs — não editar à mão. Ajustes finos vão em gbr-tema-2026.css. */\n`;
for (const [media, list] of out) css += media ? `${media}{\n${list.join('\n')}\n}\n` : list.join('\n') + '\n';
writeFileSync(path.join(root, 'gbr-tema-claro-gerado.css'), css);
console.log(`gbr-tema-claro-gerado.css: ${count} regras de ${SOURCES.length} arquivos.`);
