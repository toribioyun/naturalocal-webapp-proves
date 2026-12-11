// Audioguia web · demo de Natura Local (O-170, 10/12/2026).
// Una guia per lloc (?g=<id>), punts numerats (?g=<id>&p=<n>), idioma, teclat, llista, mapa (exterior),
// locució amb la pantalla bloquejada (Media Session), text, fotos, vídeo, realitat augmentada (model-viewer)
// i descàrrega per anar sense cobertura (sw.js). Dades: guies/<id>/guia.json, fetes per ../prepara.py.
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const LANGS = {ca: 'Català', es: 'Castellano', en: 'English', fr: 'Français'};
const T = {
  ca: {homeTitle: 'Audioguia web · demo', homeIntro: 'Cada lloc té la seva guia. A l’entrada hi ha un QR: s’escaneja i s’obre la guia, sense instal·lar res.',
    qrTitle: 'Els QR de la demo', qrIntro: 'Un QR per a l’entrada de cada guia i un per a cada punt. Porten a l’adreça de proves, que encara no està publicada.',
    chooseLang: 'Tria l’idioma', howListen: 'Com s’escolta', listen1: 'Amb els teus auriculars, connectats al mòbil com sempre (Bluetooth o cable).',
    listen2: 'Si no en portes, a la taquilla et poden donar uns auriculars de cable.', listen3: 'O amb l’altaveu del mòbil i baix, o llegint el text de cada punt.',
    start: 'Comença la visita', dl: 'Descarrega la guia', dlMb: 'uns {mb} MB', dlDone: '✓ Guia descarregada: funciona sense cobertura', dlAgain: 'Torna a descarregar',
    dlNo: 'Aquest navegador no pot guardar la guia: funciona només amb connexió.', dlPart: 'Descarregant… {p} %', dlErr: 'No s’ha pogut acabar la descàrrega. Torna-ho a provar amb connexió.',
    dlHint: 'Recomanat si dins el lloc hi ha poca cobertura.', tabPad: 'Teclat', tabList: 'Llista', tabMap: 'Mapa',
    padHint: 'Escriu el número que veus al costat de cada peça o parada.', noPoint: 'No hi ha cap punt amb aquest número', credits: 'Crèdits',
    mapNote: 'El punt blau és on ets (si dones permís d’ubicació).', listenBtn: '▶ Escolta', pauseBtn: '❚❚ Pausa', textBtn: 'Text', videoBtn: 'Vídeo', raBtn: 'Realitat augmentada',
    prev: '‹ Anterior', next: 'Següent ›', close: 'Tanca', audioOnlyCa: 'La locució d’aquesta demo només és en català. En aquest idioma ja hi ha la pantalla; al producte, la locució i el text també hi serien.',
    raLoad: 'Carregant el model 3D…', raBtnAr: 'Mira’l al teu voltant', raHint: 'Gira’l amb el dit. Amb «Mira’l al teu voltant», el mòbil el posa damunt el terra o la taula amb la càmera.',
    raNo: 'Aquest mòbil no pot obrir la càmera en RA des del navegador; el model es pot girar igualment.', min: 'min', heard: 'escoltat', near: 'Ets a prop del punt {n}'},
  es: {homeTitle: 'Audioguía web · demo', homeIntro: 'Cada lugar tiene su guía. En la entrada hay un QR: se escanea y se abre la guía, sin instalar nada.',
    qrTitle: 'Los QR de la demo', qrIntro: 'Un QR para la entrada de cada guía y uno para cada punto.', chooseLang: 'Elige el idioma', howListen: 'Cómo se escucha',
    listen1: 'Con tus auriculares, conectados al móvil como siempre (Bluetooth o cable).', listen2: 'Si no llevas, en la taquilla te pueden dar unos auriculares de cable.',
    listen3: 'O con el altavoz del móvil, bajo, o leyendo el texto de cada punto.', start: 'Empieza la visita', dl: 'Descarga la guía', dlMb: 'unos {mb} MB',
    dlDone: '✓ Guía descargada: funciona sin cobertura', dlAgain: 'Vuelve a descargar', dlNo: 'Este navegador no puede guardar la guía.', dlPart: 'Descargando… {p} %',
    dlErr: 'No se ha podido terminar la descarga.', dlHint: 'Recomendado si dentro hay poca cobertura.', tabPad: 'Teclado', tabList: 'Lista', tabMap: 'Mapa',
    padHint: 'Escribe el número que ves junto a cada pieza o parada.', noPoint: 'No hay ningún punto con este número', credits: 'Créditos',
    mapNote: 'El punto azul es donde estás.', listenBtn: '▶ Escucha', pauseBtn: '❚❚ Pausa', textBtn: 'Texto', videoBtn: 'Vídeo', raBtn: 'Realidad aumentada',
    prev: '‹ Anterior', next: 'Siguiente ›', close: 'Cerrar', audioOnlyCa: 'En esta demo, la locución y el texto solo están en catalán. En el producto estarían en cada idioma.',
    raLoad: 'Cargando el modelo 3D…', raBtnAr: 'Míralo a tu alrededor', raHint: 'Gíralo con el dedo. Con «Míralo a tu alrededor», el móvil lo coloca sobre el suelo o la mesa.',
    raNo: 'Este móvil no puede abrir la cámara en RA desde el navegador.', min: 'min', heard: 'escuchado', near: 'Estás cerca del punto {n}'},
  en: {homeTitle: 'Web audio guide · demo', homeIntro: 'Each site has its own guide. Scan the QR code at the entrance and the guide opens, nothing to install.',
    qrTitle: 'Demo QR codes', qrIntro: 'One QR code for each guide entrance and one for each stop.', chooseLang: 'Choose your language', howListen: 'How to listen',
    listen1: 'With your own headphones, connected to your phone as usual (Bluetooth or cable).', listen2: 'If you have none, ask for wired headphones at the ticket desk.',
    listen3: 'Or use the phone speaker at low volume, or read the text of each stop.', start: 'Start the visit', dl: 'Download the guide', dlMb: 'about {mb} MB',
    dlDone: '✓ Guide downloaded: works offline', dlAgain: 'Download again', dlNo: 'This browser cannot save the guide.', dlPart: 'Downloading… {p} %',
    dlErr: 'The download could not finish.', dlHint: 'Recommended if coverage inside is poor.', tabPad: 'Keypad', tabList: 'List', tabMap: 'Map',
    padHint: 'Type the number shown next to each exhibit or stop.', noPoint: 'There is no stop with this number', credits: 'Credits',
    mapNote: 'The blue dot is where you are.', listenBtn: '▶ Listen', pauseBtn: '❚❚ Pause', textBtn: 'Text', videoBtn: 'Video', raBtn: 'Augmented reality',
    prev: '‹ Previous', next: 'Next ›', close: 'Close', audioOnlyCa: 'In this demo the narration and text are in Catalan only. The product would have them in every language.',
    raLoad: 'Loading the 3D model…', raBtnAr: 'View it around you', raHint: 'Turn it with your finger. “View it around you” places it on the floor or a table through the camera.',
    raNo: 'This phone cannot open AR from the browser.', min: 'min', heard: 'heard', near: 'You are near stop {n}'},
  fr: {homeTitle: 'Audioguide web · démo', homeIntro: 'Chaque lieu a son guide. Scannez le QR code à l’entrée et le guide s’ouvre, sans rien installer.',
    qrTitle: 'Les QR codes de la démo', qrIntro: 'Un QR code par entrée de guide et un par étape.', chooseLang: 'Choisissez la langue', howListen: 'Comment écouter',
    listen1: 'Avec vos écouteurs, connectés au téléphone comme d’habitude (Bluetooth ou câble).', listen2: 'Sinon, demandez des écouteurs filaires à l’accueil.',
    listen3: 'Ou avec le haut-parleur à faible volume, ou en lisant le texte de chaque étape.', start: 'Commencer la visite', dl: 'Télécharger le guide', dlMb: 'environ {mb} Mo',
    dlDone: '✓ Guide téléchargé : fonctionne hors ligne', dlAgain: 'Télécharger à nouveau', dlNo: 'Ce navigateur ne peut pas enregistrer le guide.', dlPart: 'Téléchargement… {p} %',
    dlErr: 'Le téléchargement n’a pas pu se terminer.', dlHint: 'Conseillé si la couverture est faible à l’intérieur.', tabPad: 'Clavier', tabList: 'Liste', tabMap: 'Carte',
    padHint: 'Tapez le numéro indiqué à côté de chaque pièce ou étape.', noPoint: 'Aucune étape avec ce numéro', credits: 'Crédits',
    mapNote: 'Le point bleu indique où vous êtes.', listenBtn: '▶ Écouter', pauseBtn: '❚❚ Pause', textBtn: 'Texte', videoBtn: 'Vidéo', raBtn: 'Réalité augmentée',
    prev: '‹ Précédent', next: 'Suivant ›', close: 'Fermer', audioOnlyCa: 'Dans cette démo, la narration et le texte sont seulement en catalan. Le produit les aurait dans chaque langue.',
    raLoad: 'Chargement du modèle 3D…', raBtnAr: 'Le voir autour de vous', raHint: 'Tournez-le avec le doigt. « Le voir autour de vous » le pose au sol ou sur une table grâce à la caméra.',
    raNo: 'Ce téléphone ne peut pas ouvrir la RA depuis le navigateur.', min: 'min', heard: 'écouté', near: 'Vous êtes près de l’étape {n}'},
};
let G = null, lang = 'ca', cur = null, padBuf = '';
const q = new URLSearchParams(location.search);
const gid = q.get('g');
const base = () => `guies/${G.id}/`;
const t = (k, v = {}) => (T[lang][k] || T.ca[k] || k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
const L = o => (o && (o[lang] || o.ca)) || '';
const heard = () => JSON.parse(localStorage.getItem('ag-heard-' + (G && G.id)) || '[]');
const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

function i18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $('langBtn').textContent = lang.toUpperCase();
}
function show(v) {
  ['vHome', 'vStart', 'vGuide', 'vPoint'].forEach(x => $(x).hidden = x !== v);
  $('back').hidden = v === 'vHome' || v === 'vStart';
  $('langBtn').hidden = !G || v === 'vStart';
  window.scrollTo(0, 0);
}

/* ---------- inici sense guia ---------- */
async function home() {
  lang = (localStorage.getItem('ag-lang') || navigator.language || 'ca').slice(0, 2); if (!T[lang]) lang = 'ca';
  i18n(); show('vHome');
  const d = await (await fetch('guies.json')).json();
  $('homeList').innerHTML = d.guies.map(g => `<a class="card" href="?g=${g.id}"><img src="${g.portada}" alt=""><div><small>${esc(g.tipus === 'interior' ? 'Interior · museu' : 'Exterior · recorregut')} · ${esc(g.lloc)}</small><h2>${esc(L(g.nom))}</h2><p class="muted">${esc(L(g.subtitol))} · ${g.punts} punts</p></div></a>`).join('');
  $('qrList').innerHTML = d.guies.map(g => `<figure><img src="qr/${g.id}.png" alt=""><figcaption><b>${esc(L(g.nom))}</b><br>Entrada</figcaption></figure>` +
    Array.from({length: g.punts}, (_, i) => `<figure><img src="qr/${g.id}-${i + 1}.png" alt="" loading="lazy"><figcaption>${esc(L(g.nom))} · punt ${i + 1}</figcaption></figure>`).join('')).join('');
}

/* ---------- portada de la guia ---------- */
async function load() {
  G = await (await fetch(`guies/${gid}/guia.json`)).json();
  lang = localStorage.getItem('ag-lang-' + G.id) || localStorage.getItem('ag-lang') || (navigator.language || 'ca').slice(0, 2);
  if (!G.idiomes.includes(lang)) lang = 'ca';
  document.title = 'Audioguia · ' + L(G.nom);
  buildGuide();
  const p = Number(q.get('p'));
  if (p && G.punts.some(x => x.n === p) && localStorage.getItem('ag-lang-' + G.id)) { i18n(); openPoint(p, true); }
  else start();
}
function start() {
  i18n(); show('vStart');
  $('stImg').src = base() + G.portada; $('stLloc').textContent = G.lloc; $('stNom').textContent = L(G.nom); $('stSub').textContent = L(G.subtitol);
  $('stDemo').hidden = !G.demo_avis; $('stDemo').textContent = L(G.demo_avis);
  $('stIa').textContent = L(G.avis_ia); $('stPeu').textContent = G.portada_peu || '';
  langButtons($('langs'));
  dlState();
}
function langButtons(box) {
  box.innerHTML = G.idiomes.map(l => `<button data-l="${l}" aria-pressed="${l === lang}">${LANGS[l]}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; setLang(b.dataset.l); };
  $('langNote').hidden = G.idiomes_audio.includes(lang); $('langNote').textContent = t('audioOnlyCa');
}
function setLang(l) {
  lang = l; localStorage.setItem('ag-lang-' + G.id, l); localStorage.setItem('ag-lang', l);
  i18n(); langButtons($('langs')); langButtons($('langs2')); dlState(); buildGuide();
  if (!$('vPoint').hidden && cur) renderPoint(cur);
}
$('startBtn').onclick = () => { localStorage.setItem('ag-lang-' + G.id, lang); const p = Number(q.get('p')); p ? openPoint(p) : guide(); };
$('langBtn').onclick = () => { langButtons($('langs2')); $('langSheet').hidden = false; };
$('langClose').onclick = () => $('langSheet').hidden = true;
$('langSheet').onclick = e => { if (e.target.id === 'langSheet') $('langSheet').hidden = true; };

/* ---------- guia: teclat, llista, mapa ---------- */
function buildGuide() {
  const h = heard();
  $('pList').innerHTML = G.punts.map(p => `<li class="${h.includes(p.n) ? 'done' : ''}"><button data-n="${p.n}"><span class="n">${p.n}</span><img src="${base() + p.imatges[0].src}" alt="" loading="lazy"><span class="t"><b>${esc(L(p.titol))}</b><small>${Math.max(1, Math.round(p.durada / 60))} ${t('min')}${p.video ? ' · ' + t('videoBtn') : ''}${p.ra ? ' · RA' : ''}${h.includes(p.n) ? ' · ✓ ' + t('heard') : ''}</small></span></button></li>`).join('');
  $('pList').onclick = e => { const b = e.target.closest('button'); if (b) openPoint(+b.dataset.n); };
  $('credits').innerHTML = G.credits.map(c => `<li>${esc(c)}</li>`).join('');
  $('tabMap').hidden = G.tipus !== 'exterior';
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '▶'];
  $('keypad').innerHTML = keys.map(k => `<button data-k="${k}" class="${k === '▶' ? 'go' : ''}" aria-label="${k === '⌫' ? 'Esborra' : k === '▶' ? 'Obre' : k}">${k}</button>`).join('');
  $('keypad').onclick = e => { const b = e.target.closest('button'); if (b) key(b.dataset.k); };
}
function key(k) {
  if (k === '⌫') padBuf = padBuf.slice(0, -1);
  else if (k === '▶') { const p = G.punts.find(x => x.n === Number(padBuf)); if (p) { padBuf = ''; openPoint(p.n); } else $('padName').textContent = t('noPoint'); return; }
  else if (padBuf.length < 3) padBuf += k;
  $('padNum').textContent = padBuf || '–';
  const p = G.punts.find(x => x.n === Number(padBuf));
  $('padName').textContent = padBuf ? (p ? L(p.titol) : t('noPoint')) : '';
}
document.addEventListener('keydown', e => { if (!$('vGuide').hidden && !$('tPad').hidden && /^[0-9]$|Backspace|Enter/.test(e.key)) key(e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? '▶' : e.key); });
function guide(tab) {
  show('vGuide'); buildGuide(); tabTo(tab || sessionStorage.getItem('ag-tab') || 'pad');
  history.replaceState(null, '', `?g=${G.id}`);
}
function tabTo(tab) {
  if (tab === 'map' && G.tipus !== 'exterior') tab = 'pad';
  sessionStorage.setItem('ag-tab', tab);
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  $('tPad').hidden = tab !== 'pad'; $('tList').hidden = tab !== 'list'; $('tMap').hidden = tab !== 'map';
  if (tab === 'map') map();
}
document.querySelector('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) tabTo(b.dataset.tab); };
$('back').onclick = () => { if (!$('vPoint').hidden) guide(); else start(); };

/* ---------- mapa (només exterior; Leaflet es carrega quan cal) ---------- */
let M = null;
function loadScript(src) { return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
async function map() {
  if (M) { setTimeout(() => M.invalidateSize(), 50); return; }
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
  try { await loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'); } catch { $('map').textContent = 'Mapa no disponible sense connexió.'; return; }
  M = L_.map('map'); L_.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, attribution: '© OpenStreetMap'}).addTo(M);
  if (G.ruta) L_.polyline(G.ruta, {color: '#e8590c', weight: 4, dashArray: '6 6'}).addTo(M);
  const b = [];
  G.punts.filter(p => p.pos).forEach(p => {
    b.push(p.pos);
    L_.marker(p.pos, {icon: L_.divIcon({className: '', html: `<span class="pnum" style="width:32px;height:32px;font-size:1rem;box-shadow:0 1px 4px #0006">${p.n}</span>`, iconSize: [32, 32], iconAnchor: [16, 16]})})
      .addTo(M).on('click', () => openPoint(p.n));
  });
  M.fitBounds(b, {padding: [40, 40], maxZoom: 18});
  if (navigator.geolocation) navigator.geolocation.watchPosition(pos => {
    const ll = [pos.coords.latitude, pos.coords.longitude];
    if (!M._me) M._me = L_.circleMarker(ll, {radius: 8, color: '#fff', weight: 3, fillColor: '#1e88e5', fillOpacity: 1}).addTo(M); else M._me.setLatLng(ll);
    const near = G.punts.find(p => p.pos && M.distance(ll, p.pos) < 25 && !heard().includes(p.n));
    $('padName').textContent = near && !padBuf ? t('near', {n: near.n}) : $('padName').textContent;
  }, () => {}, {enableHighAccuracy: true});
}
const L_ = new Proxy({}, {get: (_, k) => window.L[k]});

/* ---------- punt ---------- */
function openPoint(n, fromQr) {
  const p = G.punts.find(x => x.n === n); if (!p) return guide();
  cur = p; show('vPoint'); renderPoint(p);
  history.replaceState(null, '', `?g=${G.id}&p=${n}`);
  setAudio(p, !fromQr);
}
function renderPoint(p) {
  const imgs = p.imatges;
  $('gal').innerHTML = imgs.map((im, i) => `<figure><img src="${base() + im.src}" alt="" ${i ? 'loading="lazy"' : ''}><span class="cnt">${i + 1}/${imgs.length}</span><figcaption>${im.peu ? `<b>${esc(im.peu)}</b> ` : ''}${esc(im.credit)}</figcaption></figure>`).join('');
  $('ptNum').textContent = p.n; $('ptTitle').textContent = L(p.titol);
  const acts = [`<button id="aPlay" class="primary">${audio.paused || audio.dataset.n != p.n ? t('listenBtn') : t('pauseBtn')}</button>`, `<button id="aText" aria-pressed="false">${t('textBtn')}</button>`];
  if (p.video) acts.push(`<button id="aVideo" aria-pressed="false">🎬 ${t('videoBtn')}</button>`);
  if (p.ra) acts.push(`<button id="aRa" aria-pressed="false">🧊 ${t('raBtn')}</button>`);
  $('ptActions').innerHTML = acts.join('');
  $('ptText').hidden = $('ptVideo').hidden = $('ptRa').hidden = true; $('ptVideo').innerHTML = $('ptRa').innerHTML = '';
  const txt = p.text[lang] || p.text.ca;
  $('ptText').innerHTML = (p.text[lang] ? '' : `<p class="miss">${t('audioOnlyCa')}</p>`) + txt.map(x => `<p><b>${esc(x.veu)}</b>${esc(x.text)}</p>`).join('');
  $('aPlay').onclick = () => { if (audio.dataset.n != p.n) setAudio(p, true); else audio.paused ? audio.play() : audio.pause(); };
  $('aText').onclick = e => toggle(e.target, 'ptText');
  if (p.video) $('aVideo').onclick = e => { toggle(e.target, 'ptVideo'); if (!$('ptVideo').hidden) video(p); else $('ptVideo').innerHTML = ''; };
  if (p.ra) $('aRa').onclick = e => { toggle(e.target, 'ptRa'); if (!$('ptRa').hidden) ra(p); else $('ptRa').innerHTML = ''; };
  const i = G.punts.indexOf(p);
  $('prevBtn').disabled = i === 0; $('nextBtn').disabled = i === G.punts.length - 1;
  $('prevBtn').onclick = () => openPoint(G.punts[i - 1].n); $('nextBtn').onclick = () => openPoint(G.punts[i + 1].n);
}
function toggle(btn, id) { const on = $(id).hidden; $(id).hidden = !on; btn.setAttribute('aria-pressed', on); }
function video(p) {
  audio.pause();
  $('ptVideo').innerHTML = `<video class="${p.video.vertical ? 'vert' : ''}" src="${base() + p.video.src}" poster="${base() + p.video.poster}" controls playsinline preload="metadata"></video><p class="small muted">${esc(L(p.video.peu))}</p>`;
  const v = $('ptVideo').querySelector('video'); v.onplay = () => audio.pause(); v.play().catch(() => {});
}
let mvLoaded = null;
async function ra(p) {
  $('ptRa').innerHTML = `<p class="small muted">${t('raLoad')}</p>`;
  if (!customElements.get('model-viewer')) {
    mvLoaded = mvLoaded || new Promise((ok, ko) => { const s = document.createElement('script'); s.type = 'module'; s.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    try { await mvLoaded; await customElements.whenDefined('model-viewer'); } catch { $('ptRa').innerHTML = `<p class="miss">${t('raNo')}</p>`; return; }
  }
  $('ptRa').innerHTML = `<div style="position:relative"><model-viewer src="${base() + p.ra.glb}" alt="${esc(L(p.ra.titol))}" ar ar-modes="webxr scene-viewer quick-look" ar-scale="fixed" camera-controls auto-rotate ${p.ra.orbit ? `camera-orbit="${p.ra.orbit}"` : ''} shadow-intensity="1" exposure="1.1" touch-action="pan-y"><button slot="ar-button" class="ar-btn">📱 ${t('raBtnAr')}</button></model-viewer></div><p><b>${esc(L(p.ra.titol))}</b></p><p class="small muted">${esc(L(p.ra.avis))}</p><p class="small muted" id="raHint">${t('raHint')}</p>`;
  const mv = $('ptRa').querySelector('model-viewer');
  mv.addEventListener('load', () => { if (!mv.canActivateAR) $('raHint').textContent = t('raNo'); });
}

/* ---------- reproductor (segueix sonant amb la pantalla bloquejada) ---------- */
const audio = $('audio');
function setAudio(p, play) {
  const src = base() + (p.audio[lang] || p.audio.ca);
  if (audio.dataset.n != p.n || !audio.src.endsWith(src)) { audio.src = src; audio.dataset.n = p.n; audio.playbackRate = Number($('plRate').dataset.r || 1); }
  $('player').hidden = false; $('plTitle').textContent = `${p.n} · ${L(p.titol)}`;
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({title: `${p.n}. ${L(p.titol)}`, artist: L(G.nom), album: 'Natura Local',
      artwork: [{src: new URL(base() + p.imatges[0].src, location.href).href, sizes: '1200x750', type: 'image/jpeg'}]});
  }
  if (play) audio.play().catch(() => {});
}
const upd = () => {
  $('plPlay').textContent = audio.paused ? '▶' : '❚❚';
  const b = $('aPlay'); if (b && cur && audio.dataset.n == cur.n) b.textContent = audio.paused ? t('listenBtn') : t('pauseBtn');
};
audio.addEventListener('play', upd); audio.addEventListener('pause', upd);
audio.addEventListener('timeupdate', () => {
  if (!seeking) $('plSeek').value = audio.duration ? 100 * audio.currentTime / audio.duration : 0;
  $('plCur').textContent = fmt(audio.currentTime); $('plDur').textContent = fmt(audio.duration);
  if ('mediaSession' in navigator && audio.duration && navigator.mediaSession.setPositionState)
    try { navigator.mediaSession.setPositionState({duration: audio.duration, position: audio.currentTime, playbackRate: audio.playbackRate}); } catch {}
});
audio.addEventListener('ended', () => {
  const n = Number(audio.dataset.n), h = heard(); if (!h.includes(n)) { h.push(n); localStorage.setItem('ag-heard-' + G.id, JSON.stringify(h)); }
  upd(); buildGuide();
});
let seeking = false;
$('plSeek').oninput = () => { seeking = true; $('plCur').textContent = fmt(audio.duration * $('plSeek').value / 100); };
$('plSeek').onchange = () => { audio.currentTime = audio.duration * $('plSeek').value / 100; seeking = false; };
$('plPlay').onclick = () => audio.paused ? audio.play() : audio.pause();
$('plBack').onclick = () => audio.currentTime = Math.max(0, audio.currentTime - 10);
$('plRate').onclick = () => { const r = {1: 1.25, 1.25: 1.5, 1.5: 0.85, 0.85: 1}[$('plRate').dataset.r || 1]; $('plRate').dataset.r = r; audio.playbackRate = r; $('plRate').textContent = r + '×'; };
$('plTitle').onclick = () => { if (audio.dataset.n) openPoint(Number(audio.dataset.n)); };
if ('mediaSession' in navigator) {
  const step = d => { const i = G.punts.findIndex(x => x.n == audio.dataset.n) + d; if (G.punts[i]) { cur = G.punts[i]; if (!$('vPoint').hidden) openPoint(cur.n); else setAudio(cur, true); } };
  [['play', () => audio.play()], ['pause', () => audio.pause()], ['seekbackward', () => audio.currentTime -= 10], ['seekforward', () => audio.currentTime += 10],
   ['previoustrack', () => step(-1)], ['nexttrack', () => step(1)]].forEach(([a, f]) => { try { navigator.mediaSession.setActionHandler(a, f); } catch {} });
}

/* ---------- descàrrega per anar sense cobertura ---------- */
const MEDIA = 'ag-media';
function dlFiles() {
  const f = [`guies/${G.id}/guia.json`];
  G.punts.forEach(p => {
    f.push(base() + (p.audio[lang] || p.audio.ca)); p.imatges.forEach(i => f.push(base() + i.src));
    if (p.video) f.push(base() + p.video.src); if (p.ra) f.push(base() + p.ra.glb);
  });
  return [...new Set(f)];
}
async function dlState() {
  const mb = Math.round((G.mb_audio || 0) + (G.mb_video || 0));
  if (!('caches' in window)) { $('dlBtn').disabled = true; $('dlState').textContent = t('dlNo'); return; }
  const c = await caches.open(MEDIA), files = dlFiles(); let have = 0;
  for (const f of files) if (await c.match(f)) have++;
  $('dlBar').style.width = (100 * have / files.length) + '%';
  if (have === files.length) { $('dlBtn').textContent = t('dlDone'); $('dlState').textContent = ''; }
  else { $('dlBtn').textContent = `⬇ ${t('dl')} (${t('dlMb', {mb})})`; $('dlState').textContent = t('dlHint'); }
}
$('dlBtn').onclick = async () => {
  const files = dlFiles(), c = await caches.open(MEDIA); $('dlBtn').disabled = true;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  let done = 0, err = 0;
  for (const f of files) {
    try { if (!(await c.match(f))) { const r = await fetch(f, {cache: 'reload'}); if (!r.ok) throw 0; await c.put(f, r); } } catch { err++; }
    done++; $('dlBar').style.width = (100 * done / files.length) + '%'; $('dlState').textContent = t('dlPart', {p: Math.round(100 * done / files.length)});
  }
  $('dlBtn').disabled = false; if (err) $('dlState').textContent = t('dlErr'); else dlState();
};

/* ---------- arrencada ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
(gid ? load() : home()).catch(e => { document.body.insertAdjacentHTML('beforeend', `<p class="miss pad">No s’ha pogut obrir la guia (${esc(e.message)}).</p>`); });
