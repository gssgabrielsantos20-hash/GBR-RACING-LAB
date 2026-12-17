#!/usr/bin/env node
// GBR Racing Lab — um comando de entrega (ADR 0030). Gera o pacote de homologação; NUNCA publica.
// Ordem: tema claro → ?v= + Worker → testes → manifest SHA-256 → ZIP datado em ../
// Uso: npm run entrega   (requer o utilitário "zip" no sistema)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: 'inherit' });

run('node', ['tools/gerar-tema-claro.mjs']);
run('node', ['tools/sincronizar-worker.mjs', '--write']);
run('node', ['tools/sincronizar-worker.mjs', '--check']);
run('node', ['tests/run-all.mjs']);

// Manifest de todos os arquivos do pacote (exceto .git e node_modules).
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full); else files.push(path.relative(root, full).split(path.sep).join('/'));
  }
})(root);
files.sort();
const manifest = { gerado: new Date().toISOString(), arquivos: Object.fromEntries(files.filter(f => f !== 'MANIFEST_ENTREGA_SHA256.json').map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex')])) };
fs.writeFileSync(path.join(root, 'MANIFEST_ENTREGA_SHA256.json'), JSON.stringify(manifest, null, 1));

const d = new Date();
const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
const zipName = `GBR_RACING_LAB_HOMOLOGACAO_${stamp}.zip`;
const zipPath = path.join(path.dirname(root), zipName);
if (fs.existsSync(zipPath)) fs.rmSync(zipPath);
execFileSync('zip', ['-qr', zipPath, path.basename(root), '-x', '*/node_modules/*', '*/.git/*'], { cwd: path.dirname(root), stdio: 'inherit' });
console.log(`\nPacote pronto (não publicado): ${zipPath}`);
