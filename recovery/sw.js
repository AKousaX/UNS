// Emergency network-only replacement. Keep at the original worker URL.
const ROOT = new URL('./', self.location.href);
const PREFIX = 'uns-shell:' + ROOT.pathname + ':';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX)) await caches.delete(key);
  }
  // Deliberately remain registered, with no fetch handler. A later normal
  // release can replace this worker. Never reload an active game forcibly.
})()));
