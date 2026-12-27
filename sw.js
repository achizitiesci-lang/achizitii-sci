// Lucrează și când aplicația este închisă: primește notificările și ține ecranele pentru locurile fără semnal.
const DEPOZIT = 'achizitii-sci-1';
const FISIERE = ['./', 'index.html', 'stil.css', 'config.js', 'date.js', 'asistent.js', 'app.js', 'open-sans-latin.woff2', 'open-sans-latin-ext.woff2', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(DEPOZIT).then(c => c.addAll(FISIERE.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(x => x !== DEPOZIT).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; // cererile către server nu se păstrează
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(DEPOZIT).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(m.titlu || 'Achiziții SCI', { body: m.text || 'Aveți ceva nou în aplicație.', icon: 'icon-192.png', badge: 'icon-badge.png', lang: 'ro', tag: (m.cod || 'sci') + Date.now(), vibrate: [200, 100, 200], requireInteraction: /URGENT/.test(m.titlu || ''), data: { cod: m.cod || '' } }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.forEach(c => c.postMessage({ nou: true })))
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const cod = /^\w+$/.test(e.notification.data.cod) ? (e.notification.data.cod[0] === 'B' ? 'beton-' : 'comanda-') + e.notification.data.cod : '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus().then(c => cod && c.postMessage({ mergi: cod })) : self.clients.openWindow('./' + (cod ? '#' + cod : ''))));
});
