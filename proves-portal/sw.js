// Service worker of the portal (O-033). VERSION is set by portal/scripts/genera.py (hash of the app files).
// It is at the root of the site, so its scope covers every destination: it only answers for the portal's own files,
// and leaves the rest to each destination's and route's own worker (or to the network).
const VERSION = '192186ae10-p6';
const SHELL = 'tpnlp-shell-' + VERSION, SEEN = 'tpnlp-vist';
const SHELL_FILES = ['./', 'index.html', 'portal.js', 'portal.css', 'style.css', 'manifest.webmanifest', 'icones.js', 'filtre.js', 'idiomes.js', 'menu.js', 'icon-192.png', 'icon-512.png',
  'logo.svg', 'logo-clar.svg', 'fulla.svg', 'fonts/raleway-latin.woff2', 'fonts/raleway-latin-ext.woff2', 'cerca.json'];
const TILE_HOST = 'geoserveis.icgc.cat', TILE_SAVE_MAX_Z = 12; // ICGC Base Map (D-182 (2)): only the tiles seen, never a bulk download
const ROOT = new URL('./', self.location).pathname;
const OWN = new Set(SHELL_FILES.map(f => new URL(f, self.location).pathname));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    // also the caches of the app that was at the root before the portal (Parc de Mataró, nl-…; now in parc-mataro/ with nlpm-…)
    keys.filter(k => (k.startsWith('tpnlp-shell-') && k !== SHELL) || k.startsWith('tpnl-shell-') || k === 'tpnl-rutes').map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url), tile = url.hostname === TILE_HOST;
  if (req.method !== 'GET') return;
  // the route tracks by cells (P6, 04/12/2026): from the network, so they are never stale; the last copy seen, without connection
  if (url.origin === location.origin && url.pathname.startsWith(ROOT + 'cel/')) {
    const net = fetch(req).then(async res => { if (res.ok) await (await caches.open(SEEN)).put(req.url, res.clone()); return res; });
    const saved = () => caches.match(req.url, {ignoreSearch: true, cacheName: SEEN});
    // poor coverage: after 4 s the saved copy, if there is one (the network still refreshes it), as the destination does
    const slow = new Promise(r => setTimeout(r, 4000)).then(saved).then(hit => hit || net);
    e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
    return;
  }
  if (!tile && (url.origin !== location.origin || !OWN.has(url.pathname))) return; // a destination, a route, a photo: not ours
  e.respondWith((async () => {
    const hit = await caches.match(req.url, {ignoreSearch: true, cacheName: tile ? SEEN : SHELL});
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (tile && res.ok && Number(url.pathname.split('/').slice(-3)[0]) <= TILE_SAVE_MAX_Z) (await caches.open(SEEN)).put(req.url, res.clone());
      return res;
    } catch (err) {
      return hit || Response.error();
    }
  })());
});
