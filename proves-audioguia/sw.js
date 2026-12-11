// Audioguia web · demo (O-170). L'app i les guies descarregades funcionen sense cobertura.
// Els fitxers de les guies són a guies/<id>/arxius/ i no a media/: així el service worker de l'arrel del lloc
// (ruta del Parc de Mataró), que desa tot el que passa per /media/, no se'ls queda (11/12/2026).
// Còpia de la lògica de portal/codi/ruta/sw.js: primer la memòria cau, i les peticions Range (àudio i vídeo) des del fitxer sencer.
const VERSION = 'ag-20261211b';
const SHELL = 'ag-shell-' + VERSION, MEDIA = 'ag-media';
const SHELL_FILES = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest', 'logo.svg', 'icon-192.png',
  'fonts/raleway-latin.woff2', 'fonts/raleway-latin-ext.woff2', 'guies.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ag-shell-') && x !== SHELL).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/ra-salacot/')) return; // proves de RA: pàgines a part, fora de la memòria de l'audioguia
  e.respondWith((async () => {
    const isShell = req.mode === 'navigate' || /\/(index\.html|app\.js|style\.css)$/.test(url.pathname);
    if (isShell) { // l'app: primer la xarxa (per tenir la versió nova), i la còpia si no hi ha connexió
      try { const r = await fetch(req); if (r.ok) (await caches.open(SHELL)).put(req.mode === 'navigate' ? 'index.html' : req.url, r.clone()); return r; }
      catch { return (await caches.match(req.mode === 'navigate' ? 'index.html' : req.url, {ignoreSearch: true})) || Response.error(); }
    }
    const hit = await caches.match(req.url, {ignoreSearch: true});
    if (hit) return serve(hit, req);
    try {
      if (url.pathname.includes('/arxius/')) { // àudio, vídeo o foto: el fitxer sencer, desat per a la propera vegada
        const r = await fetch(req.url); if (!r.ok) return r;
        await (await caches.open(MEDIA)).put(req.url, r.clone()); return serve(r, req);
      }
      const r = await fetch(req);
      if (r.ok && url.pathname.endsWith('guia.json')) (await caches.open(MEDIA)).put(req.url, r.clone());
      return r;
    } catch { return Response.error(); }
  })());
});
async function serve(full, req) {
  const range = req.headers.get('range');
  if (!range) return full;
  const buf = await full.clone().arrayBuffer(), len = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = m[1] ? Number(m[1]) : m[2] ? Math.max(0, len - Number(m[2])) : 0;
  const end = m[1] && m[2] ? Math.min(Number(m[2]), len - 1) : len - 1;
  if (start >= len) return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${len}`}});
  return new Response(buf.slice(start, end + 1), {status: 206, headers: {'Content-Type': full.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': `bytes ${start}-${end}/${len}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes'}});
}
