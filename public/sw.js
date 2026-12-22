const prefix = "orbita-game-";
const version = prefix + new URL(location.href).searchParams.get("v");
const assets = new Set([
  "/manifest.webmanifest", "/space.svg", "/icon.svg",
  "/apple-touch-icon.png", "/orbita-192.png", "/orbita-512.png",
]);

async function prepare() {
  const response = await fetch("/", { cache: "reload" });
  if (!response.ok || response.redirected) throw Error("Game unavailable");
  const html = await response.clone().text();
  // Usa os nomes e parâmetros dos arquivos que a hospedagem realmente serve.
  const paths = new Set();
  for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:css|js)(?:\?[^"]*)?)"/g)) {
    paths.add(path.replaceAll("&amp;", "&"));
  }
  if (!paths.size) throw Error("Game assets missing");
  const cache = await caches.open(version);
  await cache.addAll([...assets, ...paths].map(url => new Request(url, { cache: "reload" })));
  await cache.put("/", response);
}

self.addEventListener("install", event => {
  // Só ativa uma versão quando todos os arquivos estiverem disponíveis.
  event.waitUntil(prepare());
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
  if (!home && !assets.has(url.pathname) && !url.pathname.startsWith("/_next/static/")) return;
  // Prioriza a configuração atual e usa o pacote íntegro se faltar rede.
  event.respondWith((async () => {
    if (home) {
      try {
        return await fetch(request, {cache:"no-cache"});
      } catch {
        return (await caches.match("/", {cacheName:version})) || Response.error();
      }
    }
    return (await caches.match(request, {cacheName:version, ignoreSearch:true})) || fetch(request);
  })());
});
