// Astra sans réseau : la version en ligne d'abord, la copie gardée sur l'appareil sinon.
const COPIE = "astra-1";
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIE).then((c) => c.addAll(["./", "planetes.js", "manifest.json", "icone-192.png"])));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    // Au bout de 4 s de réseau trop lent, on ouvre la copie.
    fetch(e.request, { signal: AbortSignal.timeout(4000) })
      .then((r) => {
        if (r.ok) {
          const copie = r.clone();
          e.waitUntil(caches.open(COPIE).then((c) => c.put(e.request, copie)).catch(() => {}));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || fetch(e.request)),
  );
});
