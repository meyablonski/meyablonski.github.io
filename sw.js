// Powiadomienia o rolkach do akceptacji (meyablonski.pl) i liczba na ikonce aplikacji.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const zadania = [self.registration.showNotification(d.title || 'Rolki do akceptacji', {
    body: d.body || 'Nowa rolka czeka na Twoją decyzję.',
    icon: '/ikona-192.png', badge: '/ikona-192.png', tag: d.tag || 'rolki', renotify: true,
    data: { url: d.url || '/' },
  })];
  if (typeof d.badge === 'number' && self.navigator.setAppBadge) {
    zadania.push((d.badge > 0 ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge()).catch(() => {}));
  }
  e.waitUntil(Promise.all(zadania));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(okna => {
    const okno = okna.find(o => o.url.split('?')[0].replace(/\/$/, '') === url.replace(/\/$/, '')) || okna[0];
    if (okno) return okno.navigate(url).then(o => (o || okno).focus()).catch(() => okno.focus());
    return self.clients.openWindow(url);
  }));
});
