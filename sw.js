const CACHE_NAME = 'maramadakki-shell-v10';
const APP_SHELL = ['./', './index.html', './styles.css', './script.js', './app.js', './i18n.js', './supabase-client.js', './community.js', './manifest.webmanifest', './pwa-icon.svg', './offline.html', './hero.jpeg', './villback.png', './instag.jpeg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  // Network-first for page navigation so users receive fresh content when online,
  // with a dedicated offline page when the network is unavailable.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match('./offline.html')) || (await caches.match('./index.html'))));
    return;
  }

  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});

self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch { payload = { title: 'Maramadakki', body: event.data?.text() || 'New village update' }; }
  const title = String(payload.title || 'Maramadakki').slice(0, 100);
  const options = {
    body: String(payload.body || 'There is a new village update.').slice(0, 240),
    icon: payload.icon || './hero.jpeg',
    badge: payload.badge || './hero.jpeg',
    tag: payload.tag || 'maramadakki-update',
    data: { url: payload.url || './' },
    renotify: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  let target = new URL('./', self.location.origin).href;
  try {
    const requested = new URL(event.notification.data?.url || './', self.location.origin);
    if (requested.origin === self.location.origin) target = requested.href;
  } catch (_) {
    // Ignore malformed notification destinations and open the app homepage.
  }
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
    for (const client of windowClients) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        client.navigate(target);
        return client.focus();
      }
    }
    return clients.openWindow(target);
  }));
});
