/* Saves the app on the phone so it opens with no signal. Bump VERSION on every release. */
const VERSION = 'reset-beta-4';
const FILES = ['./', 'index.html', 'app.css', 'data.js', 'logic.js', 'figures.js', 'food.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('reset-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

/* Reminders. The push itself is empty; the words come from the list the app saved on this phone. */
self.addEventListener('push', e => e.waitUntil((async () => {
  let list = []; try { const r = await (await caches.open('notify-data')).match('list'); if (r) list = await r.json(); } catch (_) {}
  const now = Date.now(), near = list.filter(x => x.at <= now + 60000 && x.at > now - 35 * 60000), last = near.length ? Math.max(...near.map(x => x.at)) : 0;
  const t = near.filter(x => x.at === last).map(x => x.title);
  await self.registration.showNotification(t.length ? t.join(' + ') : 'Check your plan', { body: t.length ? 'Tap to check it off.' : 'See what is next today.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'reset-' + (last || 'plan') });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
