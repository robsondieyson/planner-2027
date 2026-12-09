// Service worker do Planner 2027 — funciona offline, avisos e badge.
const VERSION = 'planner-2027-v1';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'brand/logo.webp', 'brand/symbol.webp',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { caches.open(VERSION).then(c => c.put('index.html', r.clone())); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  const sameOrigin = url.origin === location.origin;
  const cdn = /fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(url.hostname);
  if (!sameOrigin && !cdn) return;
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') caches.open(VERSION).then(c => c.put(req, r.clone())); return r; }).catch(() => hit);
    return hit || net;
  }));
});

// Notificações
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
      if (cs.length) {
        const c = cs[0];
        c.focus();
        if (e.notification.tag === 'planner-daily') c.navigate && c.navigate('/#inicio');
        else c.navigate && c.navigate('/#agenda');
        return;
      }
      return clients.openWindow('/#inicio');
    })
  );
});

self.addEventListener('push', e => {
  // Pronto para push real do servidor no futuro
  let data = { title: 'Planner 2027', body: 'Você tem novidades no planner.' };
  if (e.data) {
    try { data = e.data.json(); } catch (err) { data.body = e.data.text(); }
  }
  e.waitUntil(
    self.registration.showNotification(data.title || 'Planner 2027', {
      body: data.body || 'Abra o planner para ver.',
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-96.png',
      tag: data.tag || 'planner-push'
    })
  );
});
