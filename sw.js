// Service worker do Planner 2027 — funciona offline, avisos e badge.
const VERSION = 'planner-2027-v2';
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
  const url = (e.notification.data && e.notification.data.url) || '/#inicio';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
      if (cs.length) { const c = cs[0]; c.focus(); if (c.navigate) c.navigate(url); return; }
      return clients.openWindow(url);
    })
  );
});

// Lembretes enviados pelo servidor (com o app fechado)
self.addEventListener('push', e => {
  let data = { title: 'Planner 2027', body: 'Você tem itens no planner.' };
  if (e.data) { try { data = e.data.json(); } catch (err) { data.body = e.data.text(); } }
  const jobs = [
    self.registration.showNotification(data.title || 'Planner 2027', {
      body: data.body || 'Abra o planner para ver.',
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-96.png',
      tag: data.tag || 'planner-push',
      data: { url: data.url || '/#inicio' }
    })
  ];
  if (typeof data.badge === 'number' && self.navigator && 'setAppBadge' in self.navigator) {
    jobs.push(data.badge > 0 ? self.navigator.setAppBadge(Math.min(data.badge, 99)).catch(() => {}) : self.navigator.clearAppBadge().catch(() => {}));
  }
  e.waitUntil(Promise.all(jobs));
});
