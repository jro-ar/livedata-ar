// Guarda la "cáscara" de la app (diseño, código, letras e íconos) para que abra al instante.
// Los datos de audiencia NO pasan por acá: la app los pide siempre frescos (y guarda su propia copia).
const CAJA = "rs-app-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("rs-app-") && k !== CAJA) await caches.delete(k);
  await self.clients.claim();
})()));

const estatico = (u) =>
  // manifest.json e íconos de la app NO se guardan: así el celular siempre ve el ícono vigente (por ejemplo, el de fiestas).
  (u.origin === self.location.origin && /\.(js|css|svg|png|json|woff2?)$/.test(u.pathname) && !u.pathname.endsWith("sw.js") && !/manifest\.json$|\/icono[^/]*$/.test(u.pathname)) ||
  u.hostname === "cdn.jsdelivr.net" || u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com";

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  // La página principal: siempre la última versión; si no hay señal, la guardada.
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(CAJA);
      try { const r = await fetch(req); if (r.ok) c.put("/inicio", r.clone()); return r; }
      catch { return (await c.match("/inicio")) || Response.error(); }
    })());
    return;
  }
  if (!estatico(u)) return;
  // Archivos fijos: se usa la copia guardada al instante y se actualiza por detrás.
  e.respondWith((async () => {
    const c = await caches.open(CAJA);
    const guardada = await c.match(req);
    const nueva = fetch(req).then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => null);
    return guardada || (await nueva) || Response.error();
  })());
});
