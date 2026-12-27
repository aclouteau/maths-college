// Garde une copie des pages déjà ouvertes. Le réseau passe toujours en premier : une correction mise à jour est vue tout de suite.
const NOM = "matiere-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(NOM).then((k) => k.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || Response.error())));
});
