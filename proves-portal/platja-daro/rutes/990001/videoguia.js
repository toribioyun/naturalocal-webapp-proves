/* Natura Local – «mode videoguia» de l'app de ruta (simulació de la videoguia amb avatar de Castell d'Aro, 03/12/2026).
   Toribio (03/12): «fer la simulació de com seria el prototip a dins de la web app que tenim en el bloc 3».
   genera.py només afegeix aquest fitxer a les rutes que porten `route.videoguia` a data.json; les altres no el carreguen.
   Va després d'app.js (script clàssic): en fa servir les funcions globals i en substitueix dues, arrive i mediaList.
   - Inici: la guia (foto i avís d'IA), els idiomes com a botons i «Coneix la mestra». Un idioma pot tenir només la presentació
     (`presentacions` a data.json, estat 'p'; demo per a Platja d'Aro, O-171, 11/12/2026): en triar-lo, la mestra es presenta en aquell idioma,
     i les parades amb `videoIdiomes` també es veuen en aquell idioma.
   - «Comença» i «Prova-la des de casa» passen primer per la presentació, la primera vegada.
   - En arribar a una parada, «▶ Mira el vídeo» l'obre a pantalla completa; la simulació s'atura i continua quan s'acaba.
   - La descàrrega inclou també la presentació i la foto de la guia. */
'use strict';
(function () {
  const css = `
.vg-guide{margin:16px 0 4px;display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px}
.vg-guide img{width:64px;height:64px;border-radius:50%;object-fit:cover;flex:none;border:3px solid var(--gold)}
.vg-guide strong{display:block;font-size:1rem}
.vg-guide p{margin:2px 0 0;font-size:.86rem;color:var(--muted)}
.vg-ia{display:inline-block;margin-top:6px;font-size:.72rem;font-weight:800;border-radius:999px;padding:3px 9px;background:var(--warn-bg);color:var(--warn-ink)}
.vg-langs h2{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:16px 0 8px}
.vg-langs .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.vg-langs button{padding:10px 8px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink);font-weight:700;display:grid;gap:2px;text-align:center}
.vg-langs button[aria-pressed="true"]{border-color:var(--olive);background:#e5efd2;color:#2f4405}
.vg-langs button:disabled{opacity:.55}
.vg-langs small{font-weight:600;font-size:.72rem}
.vg-lnote{margin:8px 0 0;font-size:.84rem;background:var(--warn-bg);color:var(--warn-ink);border-radius:10px;padding:8px 10px}
.vg-intro{width:100%;margin:14px 0 10px;padding:13px;font-size:1rem;border-radius:12px;border:2px solid var(--gold);background:var(--panel);color:var(--ink);font-weight:800}
.vg-player{position:fixed;inset:0;z-index:40;background:#000;display:flex;align-items:center;justify-content:center}
.vg-player video{width:100%;height:100%;object-fit:contain;background:#000}
.vg-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:linear-gradient(#000a,#0000);z-index:2}
.vg-top span{color:#fff;font-size:.74rem;font-weight:700;background:#0008;border-radius:999px;padding:4px 10px}
.vg-top button{background:#fff;color:#322820;border:0;border-radius:999px;padding:8px 14px;font-weight:800}
.vg-tap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0006;color:#fff;font-size:1.1rem;font-weight:800;border:0;z-index:1}
.vg-tap[hidden]{display:none}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  let VG = null, seenIntro = false, lang = 'ca';
  const intro = () => (VG.presentacions && VG.presentacions[lang]) || VG.presentacio; // presentació en l'idioma triat
  const stopVideo = p => (p.videoIdiomes && p.videoIdiomes[lang]) || p.video[0];      // vídeo de la parada en l'idioma triat, si n'hi ha

  // Full-screen player. With a tap behind it (iPhone needs one to start with sound), it starts by itself.
  function play(src, title, done) {
    const wasSim = !!simTimer; if (wasSim) stopSim();
    hush();
    const box = document.createElement('div');
    box.className = 'vg-player'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title);
    box.innerHTML = `<div class="vg-top"><span>${esc(VG.avis)}</span><button type="button">Tanca ×</button></div>
      <video playsinline controls preload="auto" src="media/${esc(src)}"></video><button class="vg-tap" type="button" hidden>▶ Toca per veure el vídeo</button>`;
    document.body.appendChild(box);
    const v = box.querySelector('video'), tap = box.querySelector('.vg-tap');
    const close = () => { v.pause(); box.remove(); log('Videoguia: tancat ' + title); if (wasSim) startSim(); if (done) done(); };
    box.querySelector('.vg-top button').onclick = close;
    v.onended = close;
    v.onerror = () => { tap.hidden = false; tap.textContent = navigator.onLine ? 'No s\'ha pogut carregar el vídeo' : 'Aquest vídeo necessita connexió o la ruta descarregada'; tap.onclick = close; };
    tap.onclick = () => { tap.hidden = true; v.play(); };
    v.play().catch(() => { tap.hidden = false; });
    log('Videoguia: ' + title);
  }

  // Arriving at a stop: the card says which stop and opens its video.
  arrive = function (i) {
    const p = POIS[i];
    if (NLM.cfg().prox) { buzz([250, 120, 250]); chime(); }
    const t = $('toast'); popIdx = -1; t.className = 'toast';
    t.innerHTML = (p.imgs[0] ? `<img class="t-img" src="media/${esc(p.imgs[0])}" alt="">` : '') + `<span class="t">Has arribat · ${esc(p.theme || 'Parada ' + p.num)}</span><h3>${esc(p.name)}</h3>
      <p>${esc(VG.guia)} t'ho explica en un vídeo.</p><div class="row"><button class="primary grow" id="tOpen">▶ Mira el vídeo</button><button id="tClose">Després, continua caminant</button></div>`;
    t.hidden = false;
    $('tOpen').onclick = () => { t.hidden = true; play(stopVideo(p), p.name); };
    $('tClose').onclick = () => { t.hidden = true; hush(); };
    log('Arribada (videoguia): ' + p.name);
  };
  showTts = () => { $('shActions').innerHTML = ''; }; // the stop's video is the guide's voice: no phone read-out on top of it
  const baseList = mediaList;
  mediaList = () => { const g = D.route.videoguia; return [...new Set([...baseList(), 'media/' + g.presentacio, ...Object.values(g.presentacions || {}).map(f => 'media/' + f), ...POIS.flatMap(p => Object.values(p.videoIdiomes || {})).map(f => 'media/' + f), 'media/' + g.foto])]; };

  function setup() {
    VG = D.route.videoguia;
    document.body.classList.add('vg');
    // idiomes: [codi, nom, estat]; estat true = tota la guia, 'p' = només la presentació (demo, O-171), false = properament
    const etiq = (k, on) => !on ? 'Properament' : on === 'p' ? 'Mostra' : (k === lang ? 'Triat' : 'Tota la guia');
    const langs = VG.idiomes.map(([k, n, on]) => `<button type="button" data-l="${k}" ${on ? `aria-pressed="${k === lang}"` : 'disabled'}>${esc(n)}<small>${etiq(k, on)}</small></button>`).join('');
    ($('startBtn').closest('.cta') || $('startBtn')).insertAdjacentHTML('beforebegin', `
      <div class="vg-guide"><img src="media/${esc(VG.foto)}" alt=""><div><strong>Amb ${esc(VG.guia.toLowerCase())} de l'escola del castell</strong>
        <p>${POIS.filter(p => !isInfo(p)).length} parades. En arribar a cadascuna, t'ho explica en un vídeo.</p><span class="vg-ia">${esc(VG.avis)}</span></div></div>
      <div class="vg-langs"><h2>Idioma de la guia</h2><div class="row">${langs}</div><p class="vg-lnote" id="vgLnote" hidden></p></div>
      <button type="button" class="vg-intro" id="vgIntro">▶ Coneix ${esc(VG.guia.toLowerCase())}</button>`);
    const row = document.querySelector('.vg-langs .row');
    row.onclick = e => { // tria d'idioma: canvia la presentació; les parades continuen en català a la demo
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      lang = b.dataset.l;
      row.querySelectorAll('button:not([disabled])').forEach(x => { x.setAttribute('aria-pressed', x === b); const it = VG.idiomes.find(i => i[0] === x.dataset.l); x.querySelector('small').textContent = etiq(it[0], it[2]); });
      const it = VG.idiomes.find(i => i[0] === lang), note = $('vgLnote');
      note.hidden = it[2] !== 'p';
      const nom = {es: 'castellà', en: 'anglès', fr: 'francès'}[lang] || it[1];
      const fetes = POIS.filter(p => p.videoIdiomes && p.videoIdiomes[lang]).map(p => p.name);
      note.textContent = fetes.length
        ? `Per a aquesta demostració, la presentació de la mestra i la parada «${fetes.join('», «')}» són en ${nom}. Les altres parades són en català; en una videoguia real, totes serien en ${nom}.`
        : `Per a aquesta demostració, només la presentació de la mestra és en ${nom}. Les parades són en català; en una videoguia real, també serien en ${nom}.`;
      log('Videoguia: idioma ' + lang);
    };
    $('vgIntro').onclick = () => { unlockAudio(); seenIntro = true; play(intro(), 'Presentació'); };
    $('startBtn').textContent = 'Comença la passejada';
    if (!D.route.url) $('fitxaLink').hidden = true; // the videoguide has no page on naturalocal.net yet
    for (const id of ['startBtn', 'demoBtn']) { // the first time, the guide introduces herself before the map
      const go = $(id).onclick;
      $(id).onclick = () => { unlockAudio(); if (seenIntro) return go(); seenIntro = true; play(intro(), 'Presentació', go); };
    }
    document.querySelectorAll('.cta-note')[0].textContent = '«Prova-la des de casa» camina sola pel recorregut i obre el vídeo de cada parada, com si hi fossis.';
    log('Mode videoguia');
  }
  (function wait() { if (D && POIS.length && $('poiList').children.length) setup(); else setTimeout(wait, 50); })();
})();
