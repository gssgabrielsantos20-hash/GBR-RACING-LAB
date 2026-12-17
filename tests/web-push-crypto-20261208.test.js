// Web Push (ADR 0031): cifra aes128gcm (RFC 8291) e assinatura VAPID (RFC 8292) conferidas pelo lado do navegador.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

(async () => {
  const wp = await import(pathToFileURL(path.join(__dirname, '..', 'supabase', 'functions', 'send-push', 'webpush.mjs')).href);
  const subtle = crypto.subtle;
  const enc = new TextEncoder();
  const hmac = async (k, d) => new Uint8Array(await subtle.sign('HMAC', await subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
  const cat = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };

  // "Navegador": par ECDH + segredo auth, como o PushManager entrega.
  const ua = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const uaPublic = new Uint8Array(await subtle.exportKey('raw', ua.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  const message = JSON.stringify({ title: 'Rotação de Duelos cadastrada', body: 'Séries 10, 11 e 12 · 16/12', url: '/#duel', tag: 'duelos' });

  const body = await wp.encryptPayload(wp.b64u(uaPublic), wp.b64u(auth), message);
  // Decifra como o navegador faria.
  const salt = body.slice(0, 16), rs = new DataView(body.buffer, body.byteOffset + 16, 4).getUint32(0), idlen = body[20];
  assert.equal(rs, 4096); assert.equal(idlen, 65);
  const asPublic = body.slice(21, 21 + idlen), cipher = body.slice(21 + idlen);
  const asKey = await subtle.importKey('raw', asPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: asKey }, ua.privateKey, 256));
  const ikm = await hmac(await hmac(auth, shared), cat(enc.encode('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const plain = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: nonce }, await subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), cipher));
  assert.equal(plain[plain.length - 1], 2, 'delimitador do último registro');
  assert.equal(new TextDecoder().decode(plain.slice(0, -1)), message);

  // VAPID: JWT ES256 verificável com a chave pública que vai para o navegador.
  const keys = await wp.generateVapidKeys();
  assert.equal(wp.fromB64u(keys.publicKey).length, 65);
  assert(!/"d"/.test(keys.publicKey));
  const header = await wp.vapidAuthorization('https://web.push.apple.com/abc123', keys.privateJwk, keys.publicKey, 'mailto:suporte.gbrracinglab@gmail.com');
  const m = header.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
  assert(m, 'cabeçalho VAPID');
  const claims = JSON.parse(Buffer.from(m[2], 'base64url').toString());
  assert.equal(claims.aud, 'https://web.push.apple.com');
  assert(claims.exp > Date.now() / 1000 && claims.exp <= Date.now() / 1000 + 24 * 3600, 'exp até 24 h');
  const pub = await subtle.importKey('raw', wp.fromB64u(m[4]), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert(await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, wp.fromB64u(m[3]), enc.encode(`${m[1]}.${m[2]}`)), 'assinatura VAPID');

  // Envio: 410 marca a inscrição para remoção.
  const sent = await wp.sendPush({ endpoint: 'https://fcm.googleapis.com/fcm/send/x', p256dh: wp.b64u(uaPublic), auth: wp.b64u(auth) }, { title: 't' }, { ...keys, subject: 'mailto:a@b.c' }, { fetchImpl: async (u, o) => { assert.equal(o.headers['Content-Encoding'], 'aes128gcm'); return { status: 410 }; } });
  assert.deepEqual(sent, { status: 410, gone: true });

  // Nenhuma chave privada VAPID no repositório servido.
  const root = path.join(__dirname, '..');
  for (const f of fs.readdirSync(root).filter(f => /\.(js|html|json)$/.test(f))) assert(!/"d"\s*:\s*"[A-Za-z0-9_-]{40,}"/.test(fs.readFileSync(path.join(root, f), 'utf8')), 'chave privada em ' + f);
  console.log('PASSOU web-push-crypto-20261208');
})().catch(e => { console.error(e); process.exit(1); });
