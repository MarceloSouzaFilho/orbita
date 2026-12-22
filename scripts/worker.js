const prefix = "orbita-game-";
const version = prefix + "__VERSION__";
const assets = new Set(/* ASSETS */);

self.addEventListener("install", event => {
  // Só ativa uma versão quando todos os arquivos estiverem disponíveis.
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(["/", ...assets].map(url => new Request(url, {cache:"reload"})))
  ));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  const home = request.mode === "navigate" && url.pathname === "/";
  if (!home && !assets.has(url.pathname)) return;
  // Prioriza a configuração atual e usa o pacote íntegro se faltar rede.
  event.respondWith((async () => {
    if (home) {
      try {
        return await fetch(request, {cache:"no-cache"});
      } catch {
        return (await caches.match("/", {cacheName:version})) || Response.error();
      }
    }
    return (await caches.match(url.pathname, {cacheName:version})) || fetch(request);
  })());
});
