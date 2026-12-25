/*
 * Travailleur de fond de PassPay : site installable, page hors ligne et
 * notifications. Rien de personnel n'est gardé : ni les réponses de l'API,
 * ni les pages de commande.
 */
const CACHE = 'passpay-1';
const OFFLINE = '/hors-ligne.html';
const ICON = '/icones/192.png';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([OFFLINE, ICON]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name !== CACHE) await caches.delete(name);
      }
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

// Les fichiers versionnés de Next ne changent jamais : une seule visite suffit.
async function fixedFile(request) {
  const cache = await caches.open(CACHE);
  const known = await cache.match(request);
  if (known) return known;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    const keys = await cache.keys();
    // Les anciennes versions du site laissent la place aux nouvelles.
    if (keys.length > 160) await Promise.all(keys.slice(2, 60).map((key) => cache.delete(key)));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(fixedFile(request));
  } else if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return (await event.preloadResponse) ?? (await fetch(request));
        } catch {
          return (await caches.match(OFFLINE)) ?? Response.error();
        }
      })(),
    );
  }
});

self.addEventListener('push', (event) => {
  let message = {};
  try {
    message = event.data?.json() ?? {};
  } catch {
    // Message illisible : l'alerte s'affiche quand même, sans détail.
  }
  const { title = 'PassPay', body = '', url = '/compte' } = message;
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: ICON,
      badge: '/icones/badge.png',
      lang: 'fr',
      tag: url,
      renotify: true,
      data: { url },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url ?? '/', location.origin);
  if (target.origin !== location.origin) return;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window' });
      const open = windows.find((client) => new URL(client.url).pathname === target.pathname);
      if (open) {
        await open.focus();
        if (open.url !== target.href) await open.navigate(target.href).catch(() => null);
        return;
      }
      await self.clients.openWindow(target.href);
    })(),
  );
});
