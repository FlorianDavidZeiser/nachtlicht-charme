self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
async function readCache(key) {
  try { const c = await caches.open('nl-charme'); const r = await c.match(key); return r ? await r.text() : ''; } catch (e) { return ''; }
}
self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let title = 'Nachtlicht', body = 'Ich hab an etwas gedacht.';
    try {
      const device = await readCache('/nl-geraet');
      const worker = await readCache('/nl-worker');
      if (device && worker) {
        const r = await fetch(worker + '/meldung?device=' + encodeURIComponent(device), { cache: 'no-store' });
        if (r.ok) { const j = await r.json(); title = j.title || title; body = j.text || body; }
      }
    } catch (e) { /* allgemeiner Text */ }
    await self.registration.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'nachtlicht' });
  })());
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  })());
});
