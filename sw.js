// Guarda el simulador en el celular para que funcione sin internet.
const CACHE = 'simulacro-saber-20261224-2335';
const VCACHE = 'simulacro-saber-videos-v6'; // videos animados con la voz del profe Jhon
const BCACHE = 'simulacro-saber-bank-v1'; // imágenes de las preguntas de Evaluar para Avanzar
const FILES = ['./', './index.html', './bank.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './pdf.min.js', './pdf.worker.min.js', './qrcode.js', './jsQR.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== VCACHE && k !== BCACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function cacheFirst(name, req){
  return caches.open(name).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true}); if (hit) return hit;
    try { const r = await fetch(req); if (r && r.ok && r.status === 200) c.put(req, r.clone()); return r; }
    catch (x) { return new Response('Sin conexión', {status: 503}); }
  });
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const path = new URL(req.url).pathname;
  if (path.includes('/videos/')) { e.respondWith(cacheFirst(VCACHE, req)); return; }
  if (path.includes('/bank/')) { e.respondWith(cacheFirst(BCACHE, req)); return; }
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key, {ignoreSearch: true});
    const net = fetch(req).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Sin conexión', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
  }));
});
