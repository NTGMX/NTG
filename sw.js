const VERSION = 'ng-app-v1';
const SIN_CONEXION = '/__ng-sin-conexion';

const PAGINA_SIN_CONEXION = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#020617">
<title>NetGamer · Sin conexión</title>
<style>
html,body{margin:0;height:100%;background:#0f172a;color:#e2e8f0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.c{min-height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;text-align:center}
.b{max-width:380px;width:100%}
.i{width:76px;height:76px;margin:0 auto 22px;border-radius:22px;background:linear-gradient(135deg,#a855f7,#4f46e5);display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#fff;box-shadow:0 14px 30px -10px rgba(168,85,247,.85)}
h1{font-size:22px;font-weight:900;color:#fff;margin:0 0 10px}
p{font-size:15px;line-height:1.6;color:#94a3b8;margin:0}
button{margin-top:24px;width:100%;border:0;border-radius:14px;padding:15px;font-size:15px;font-weight:800;color:#fff;background:linear-gradient(135deg,#8b5cf6,#6d28d9);cursor:pointer;font-family:inherit}
small{display:block;margin-top:14px;font-size:12.5px;color:#64748b}
</style>
</head>
<body>
<div class="c"><div class="b">
<div class="i">N</div>
<h1>Sin conexión a internet</h1>
<p>Revisa tu conexión a internet o tus datos móviles y vuelve a intentarlo.</p>
<button type="button" onclick="location.reload()">Reintentar</button>
<small>NetGamer se abrirá solo en cuanto vuelva la conexión.</small>
</div></div>
<script>addEventListener('online',function(){location.reload()});</script>
</body>
</html>`;

self.addEventListener('install', evento => {
  evento.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.put(SIN_CONEXION, new Response(PAGINA_SIN_CONEXION, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const llaves = await caches.keys();
    await Promise.all(llaves.filter(k => k.startsWith('ng-app-') && k !== VERSION).map(k => caches.delete(k)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', evento => {
  const pedido = evento.request;
  if (pedido.mode !== 'navigate' || pedido.method !== 'GET') return;
  if (new URL(pedido.url).origin !== self.location.origin) return;
  evento.respondWith((async () => {
    try {
      const adelantada = await evento.preloadResponse;
      if (adelantada) return adelantada;
      return await fetch(pedido);
    } catch (error) {
      const guardada = await caches.match(SIN_CONEXION);
      return guardada || Response.error();
    }
  })());
});
