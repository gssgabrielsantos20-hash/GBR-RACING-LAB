// GBR Racing Lab — service worker (versão 08/12/2026)
// Limpa caches antigos em atualizações do PWA; sem armazenamento offline de dados pessoais.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(
 caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('gbr-racing-lab-')).map(key => caches.delete(key)))).then(() => self.clients.claim())
));

// Notificações push (ADR 0031): mostra a mensagem cifrada enviada pela Edge Function send-push.
self.addEventListener('push', event => {
 let data = {};
 try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data ? event.data.text() : '' }; }
 const title = String(data.title || 'GBR Racing Lab').slice(0, 80);
 event.waitUntil(self.registration.showNotification(title, {
  body: String(data.body || 'Há novidades no GBR Racing Lab.').slice(0, 240),
  icon: './assets/icon-192.png', badge: './assets/icon-192.png',
  tag: String(data.tag || 'gbr'), renotify: true,
  data: { url: typeof data.url === 'string' && /^(\/|#)/.test(data.url) ? data.url : '/' }
 }));
});
self.addEventListener('notificationclick', event => {
 event.notification.close();
 const target = new URL(event.notification.data?.url || '/', self.registration.scope);
 const tab = decodeURIComponent(target.hash.slice(1));
 event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
  const open = list.find(c => new URL(c.url).origin === target.origin);
  if (open) { if (tab) open.postMessage({ type: 'gbr-open-tab', tab }); return open.focus(); }
  return self.clients.openWindow(target.href);
 }));
});
