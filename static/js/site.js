/* SkyView Achterhoek: gedrag. Alles is extra: zonder dit script staat alle inhoud er ook. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const muis = matchMedia('(hover: hover) and (pointer: fine)').matches;
const klem = (v, a, b) => Math.min(b, Math.max(a, v));

/* Kop, mobiele balk en hoogtemeter volgen het scrollen */
{
  const kop = $('.kop'), balk = $('.mobielbalk'), meter = $('.hoogte'), getal = meter && $('b', meter);
  let vorige = scrollY, bezig = false, rust;
  const werk = () => {
    bezig = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const deel = max > 0 ? klem(scrollY / max, 0, 1) : 0;
    kop.classList.toggle('vast', scrollY > 40);
    balk?.classList.toggle('toon', scrollY > innerHeight * .7);
    kop.style.setProperty('--deel-gelezen', deel);
    if (meter) {
      meter.classList.toggle('toon', scrollY > 120);
      meter.style.setProperty('--daling', deel);
      meter.style.setProperty('--kantel', rustig ? '0deg' : `${klem((scrollY - vorige) / 6, -14, 14)}deg`);
      getal.textContent = deel > .995 ? '0 m' : `${Math.round(120 * (1 - deel))} m`;
      clearTimeout(rust); rust = setTimeout(() => meter.style.setProperty('--kantel', '0deg'), 120);
    }
    vorige = scrollY;
  };
  addEventListener('scroll', () => { if (!bezig) { bezig = true; requestAnimationFrame(werk); } }, { passive: true });
  werk();
}

/* Menu */
{
  const kop = $('.kop'), knop = $('.menuknop'), groep = $('.menu-diensten'), gk = $('button', groep);
  const zet = (open) => { kop.classList.toggle('menu-open', open); document.body.classList.toggle('stil', open); knop.setAttribute('aria-expanded', open); $('.menuknop-tekst').textContent = open ? 'Sluiten' : 'Menu'; };
  knop.addEventListener('click', () => zet(!kop.classList.contains('menu-open')));
  const uit = (open) => { groep.classList.toggle('open', open); gk.setAttribute('aria-expanded', open); };
  if (muis) { groep.addEventListener('pointerenter', () => uit(true)); groep.addEventListener('pointerleave', () => uit(false)); }
  gk.addEventListener('click', (e) => uit(e.detail && muis ? true : !groep.classList.contains('open')));
  groep.addEventListener('focusout', (e) => { if (!groep.contains(e.relatedTarget)) uit(false); });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (groep.classList.contains('open')) { uit(false); gk.focus(); } if (kop.classList.contains('menu-open')) { zet(false); knop.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', () => zet(false));
}

/* Knoppen: vulling start waar de muis binnenkomt */
document.addEventListener('pointerover', (e) => {
  const k = e.target.closest?.('.knop'); if (!k || k.contains(e.relatedTarget)) return;
  const r = k.getBoundingClientRect(); k.style.setProperty('--x', `${e.clientX - r.left}px`); k.style.setProperty('--y', `${e.clientY - r.top}px`);
});

/* Openingsbeeld kijkt met de muis mee, als een gimbal */
{
  const held = $('[data-held]'), beeld = held && $('.held-beeld', held);
  if (held && muis && !rustig) {
    let dx = 0, dy = 0, x = 0, y = 0, loopt = false;
    const stap = () => { x += (dx - x) * .06; y += (dy - y) * .06; beeld.style.setProperty('--px', `${x.toFixed(2)}px`); beeld.style.setProperty('--py', `${y.toFixed(2)}px`); loopt = Math.abs(dx - x) + Math.abs(dy - y) > .1; if (loopt) requestAnimationFrame(stap); };
    held.addEventListener('pointermove', (e) => { dx = (.5 - e.clientX / innerWidth) * innerWidth * .07; dy = (.5 - e.clientY / innerHeight) * innerHeight * .06; if (!loopt) { loopt = true; requestAnimationFrame(stap); } });
  }
}

/* Dienstenkiezer: de foto opent vanaf de regel die je aanwijst */
$$('[data-kiezer]').forEach((k) => {
  const regels = $$('.kiezer-lijst a', k), fotos = $$('.kiezer-podium picture', k), podium = $('.kiezer-podium', k);
  let nu = 0;
  const kies = (i) => {
    if (i === nu) return;
    const r = regels[i].getBoundingClientRect(), p = podium.getBoundingClientRect();
    const start = p.height ? klem((r.top + r.height / 2 - p.top) / p.height * 100, 0, 100) : 50;
    fotos.forEach((f, n) => { f.classList.toggle('onder', n === nu); f.classList.remove('actief'); });
    const f = fotos[i]; f.style.setProperty('--start', `${start}%`); f.style.clipPath = `circle(0 at 0 ${start}%)`; f.getBoundingClientRect(); f.style.clipPath = ''; f.classList.add('actief');
    regels.forEach((a, n) => a.classList.toggle('actief', n === i)); nu = i;
  };
  regels.forEach((a, i) => { a.addEventListener('pointerenter', () => kies(i)); a.addEventListener('focus', () => kies(i)); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $$('img', podium).forEach((im) => { im.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '300px' }).observe(k);
});

/* Loep over een foto op volle resolutie. Staat er direct, scherpt aan zodra de grote foto binnen is,
   en glijdt zelf over het dak tot je hem overneemt. */
$$('[data-loep]').forEach((el) => {
  const glas = $('.loep-glas', el), foto = $('img', el); let px = .5, py = .36, zelf = false, zicht = false, loopt = false;
  const teken = () => {
    const b = el.clientWidth, h = foto.clientHeight, d = glas.offsetWidth - 8, bw = 4000 / Math.min(devicePixelRatio, 1.5), bh = bw * 9 / 16;
    glas.style.setProperty('--lx', `${px * b}px`); glas.style.setProperty('--ly', `${py * h}px`);
    glas.style.backgroundSize = `${bw}px ${bh}px`; glas.style.backgroundPosition = `${d / 2 - px * bw}px ${d / 2 - py * bh}px`;
  };
  const glijd = (t) => { loopt = !zelf && zicht && !rustig; if (!loopt) return; px = .46 + .12 * Math.cos(t / 2600); py = .36 + .07 * Math.sin(t / 1700); teken(); requestAnimationFrame(glijd); };
  const neem = () => { zelf = true; el.classList.add('gebruikt'); };
  const naar = (e) => { neem(); const r = foto.getBoundingClientRect(); px = klem((e.clientX - r.left) / r.width, 0, 1); py = klem((e.clientY - r.top) / r.height, 0, 1); teken(); };
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) naar(e); });
  el.addEventListener('pointerdown', naar);
  el.addEventListener('keydown', (e) => { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!s) return; e.preventDefault(); neem(); px = klem(px + s[0] * .03, 0, 1); py = klem(py + s[1] * .05, 0, 1); teken(); });
  new ResizeObserver(teken).observe(el);
  const toon = (src) => { glas.style.backgroundImage = `url("${src}")`; teken(); el.classList.add('klaar'); };
  const eerst = () => { if (!glas.style.backgroundImage) toon(foto.currentSrc); };
  foto.loading = 'eager'; foto.complete && foto.naturalWidth ? eerst() : foto.addEventListener('load', eerst, { once: true });
  let gehaald = false;
  new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (!zicht) return; if (!loopt) requestAnimationFrame(glijd); if (gehaald) return; gehaald = true; const im = new Image(); im.onload = () => toon(im.src); im.src = el.dataset.loep; }).observe(el);
});

/* Hoogteschuif (vastgoed) en formaatkader (video) */
$$('[data-stijg]').forEach((el) => {
  const i = $('input', el), vlak = $('.stijg-vlak', el); let zelf = false, beurt = 0;
  const zet = () => vlak.style.setProperty('--zoom', 4 ** (1 - i.value / 100));
  const naar = (doel, ms) => { const van = +i.value, t0 = performance.now(), n = ++beurt; if (rustig) { i.value = doel; return zet(); } const f = (t) => { if (n !== beurt) return; const p = klem((t - t0) / ms, 0, 1); i.value = van + (doel - van) * (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2); zet(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  i.step = 'any'; i.addEventListener('input', () => { zelf = true; beurt++; zet(); });
  $$('[data-naar]', el).forEach((k) => k.addEventListener('click', () => { zelf = true; naar(+k.dataset.naar, 1600); }));
  const kijk = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; kijk.disconnect(); setTimeout(() => zelf || naar(55, 2600), 900); }, { threshold: .7 }); kijk.observe(vlak.parentElement);
  zet();
});
$$('[data-kader]').forEach((el) => { const zet = () => { const [b, h] = $('[name=formaat]:checked').value.split(' / '); $('.kader-rand', el).style.width = `${b / h / (16 / 9) * 100}%`; }; $$('[name=formaat]').forEach((i) => i.addEventListener('change', zet)); zet(); });

/* Galerij met lichtbak. Zonder script opent de link gewoon de foto. */
{
  const fotos = $$('[data-galerij] .foto');
  if (fotos.length && 'showModal' in HTMLDialogElement.prototype) {
    const bak = document.createElement('dialog'); bak.className = 'lichtbak'; bak.setAttribute('aria-label', 'Foto vergroot');
    bak.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button class="lb-vorige" type="button" aria-label="Vorige foto">‹</button><button class="lb-volgende" type="button" aria-label="Volgende foto">›</button><button class="lb-dicht" type="button">Sluiten</button>';
    document.body.append(bak); const im = $('img', bak); let i = 0;
    const laad = () => { const a = fotos[i], k = $('img', a); im.src = k.currentSrc || k.src; const groot = new Image(), n = i; groot.onload = () => { if (n === i) im.src = groot.src; }; groot.src = a.href; im.width = a.dataset.w; im.height = a.dataset.h; im.alt = k.alt; $('figcaption', bak).textContent = $('.foto-tekst', a).textContent.trim().replace(/\s+/g, ' '); };
    const ga = (s) => { i = (i + s + fotos.length) % fotos.length; laad(); };
    const wissel = (bron, doe, terug) => { if (rustig || !document.startViewTransition) return doe(); if (!terug) bron.style.viewTransitionName = 'foto'; const t = document.startViewTransition(() => { doe(); bron.style.viewTransitionName = terug ? 'foto' : ''; }); t.finished.finally(() => { bron.style.viewTransitionName = ''; }); };
    fotos.forEach((a, n) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); i = n; wissel($('img', a), () => { laad(); bak.showModal(); }); }));
    const dicht = () => { const k = $('img', fotos[i]); wissel(k, () => bak.close(), true); };
    $('.lb-dicht', bak).onclick = dicht; $('.lb-vorige', bak).onclick = () => ga(-1); $('.lb-volgende', bak).onclick = () => ga(1);
    bak.addEventListener('cancel', (e) => { e.preventDefault(); dicht(); });
    bak.addEventListener('close', () => fotos[i].focus({ preventScroll: true }));
    bak.addEventListener('click', (e) => { if (e.target.tagName === 'FIGURE') dicht(); });
    bak.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') ga(-1); if (e.key === 'ArrowRight') ga(1); });
    let x0; bak.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); bak.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && Math.abs(e.clientX - x0) > 50) ga(e.clientX < x0 ? 1 : -1); });
    if (muis) {
      const v = document.createElement('span'); v.className = 'volger'; v.textContent = 'Vergroot'; v.setAttribute('aria-hidden', 'true'); document.body.append(v);
      $$('[data-galerij]').forEach((g) => { g.addEventListener('pointermove', (e) => { v.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`; v.classList.toggle('aan', !!e.target.closest('.foto')); }); g.addEventListener('pointerleave', () => v.classList.remove('aan')); g.addEventListener('click', () => v.classList.remove('aan')); });
    }
  }
}

/* Kaart: de drone vliegt met een veer naar de plaats die het dichtst bij je muis ligt */
$$('[data-kaart]').forEach((k) => {
  const svg = $('svg', k), route = $('.route', k), drone = $('.kaartdrone', k), kantel = $('.kaartdrone-kantel', k), [naam, uitleg] = $('.kaart-uitleg', k)?.children ?? [];
  const basis = $('.basis', k), ox = +basis.getAttribute('cx'), oy = +basis.getAttribute('cy'), gratis = +k.dataset.gratis, lijst = $$('[data-plaats]');
  if (k.closest('[data-reis]')) return;
  const vlakken = $$('.gemeenten path', k), plaatsen = $$('.plaats', k).map((g) => ({ g, x: +g.dataset.x, y: +g.dataset.y, km: +g.dataset.km, naam: g.dataset.naam }));
  plaatsen.forEach((p) => { const q = svg.createSVGPoint(); q.x = p.x; q.y = p.y; p.vlak = vlakken.find((v) => v.isPointInFill(q)); });
  let x = ox, y = oy, vx = 0, vy = 0, doel = null, loopt = false, vorig = 0, zelf = false, klok, beurt = 0;
  const teken = () => {
    const l = Math.hypot(x - ox, y - oy), bocht = Math.min(l * .16, 40);
    drone.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 26).toFixed(1)})`); kantel.setAttribute('transform', `rotate(${klem(vx * .045, -24, 24).toFixed(1)})`);
    route.setAttribute('d', `M${ox} ${oy}Q${((ox + x) / 2).toFixed(1)} ${((oy + y) / 2 - bocht).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
  };
  const stap = (t) => {
    let dt = Math.min((t - vorig) / 1000, .1); vorig = t;
    for (; dt > 0; dt -= .008) { const s = Math.min(dt, .008); vx += ((doel.x - x) * 38 - vx * 10.5) * s; vy += ((doel.y - y) * 38 - vy * 10.5) * s; x += vx * s; y += vy * s; }
    if (Math.hypot(doel.x - x, doel.y - y) < .3 && Math.hypot(vx, vy) < 2) { x = doel.x; y = doel.y; vx = vy = 0; loopt = false; } else requestAnimationFrame(stap);
    teken();
  };
  const wijs = (p) => {
    if (p === doel) return; doel = p;
    plaatsen.forEach((q) => q.g.classList.toggle('aan', q === p)); vlakken.forEach((v) => v.classList.toggle('aan', v === p.vlak)); lijst.forEach((li) => li.classList.toggle('aan', li.dataset.plaats === p.naam));
    naam.textContent = p.naam; uitleg.textContent = `${p.km} km hemelsbreed.${p.km <= gratis - 5 ? ' Hier rijd ik gratis naartoe.' : ''}`;
    if (rustig) { x = p.x; y = p.y; return teken(); }
    if (!loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(stap); }
  };
  const neem = () => { zelf = true; clearInterval(klok); };
  const naar = (e) => { const r = svg.getBoundingClientRect(), b = svg.viewBox.baseVal, mx = b.x + (e.clientX - r.left) / r.width * b.width, my = b.y + (e.clientY - r.top) / r.height * b.height; neem(); wijs(plaatsen.reduce((a, p) => (Math.hypot(p.x - mx, p.y - my) < Math.hypot(a.x - mx, a.y - my) ? p : a))); };
  svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) naar(e); }); svg.addEventListener('pointerdown', naar);
  lijst.forEach((li) => { const p = plaatsen.find((q) => q.naam === li.dataset.plaats); li.addEventListener('pointerenter', () => { neem(); wijs(p); }); });
  teken();
  if (!rustig) { const ronde = ['Winterswijk', 'Groenlo', 'Lochem', 'Zutphen', 'Doetinchem', 'Dinxperlo'].map((n) => plaatsen.find((p) => p.naam === n)); new IntersectionObserver(([e]) => { clearInterval(klok); if (e.isIntersecting && !zelf) klok = setInterval(() => wijs(ronde[beurt++ % ronde.length]), 2600); }, { threshold: .35 }).observe(svg); }
});

/* Vragen: open en dicht met dezelfde beweging, een tegelijk open per lijst */
$$('.vragen').forEach((l) => {
  const lopend = new WeakMap();
  const zet = (d, open) => {
    const nu = d.getBoundingClientRect().height; lopend.get(d)?.cancel(); d.classList.toggle('sluit', !open); if (open) d.open = true;
    if (rustig) { d.open = open; d.classList.remove('sluit'); return; }
    const kop = $('summary', d).offsetHeight, rand = d.offsetHeight - d.clientHeight, straks = kop + rand + (open ? $('.antwoord', d).offsetHeight : 0);
    const a = d.animate({ height: [`${nu}px`, `${straks}px`] }, { duration: 380, easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'forwards' });
    $('.antwoord', d).animate({ opacity: open ? [0, 1] : [1, 0] }, { duration: open ? 380 : 220, fill: 'forwards' }); lopend.set(d, a);
    a.onfinish = () => { d.open = open; d.classList.remove('sluit'); a.cancel(); lopend.delete(d); };
  };
  l.addEventListener('click', (e) => { const s = e.target.closest('summary'); if (!s) return; e.preventDefault(); const d = s.parentElement, open = !d.open || d.classList.contains('sluit'); if (open) $$('details[open]:not(.sluit)', l).forEach((x) => x !== d && zet(x, false)); zet(d, open); });
});

/* Contactformulier */
{
  const f = $('[data-formulier]');
  if (f) {
    const keus = new URLSearchParams(location.search).get('dienst');
    const r = keus && $$('[name=dienst]', f).find((i) => i.dataset.slug === keus); if (r) r.checked = true;
    try { const plek = sessionStorage.getItem('plek'); if (plek && !f.elements.locatie.value) f.elements.locatie.value = plek; } catch {}
    $('#f-datum').min = new Date().toISOString().slice(0, 10);
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const knop = $('button', f), m = $('.formulier-melding', f), oud = knop.textContent; m.textContent = ''; knop.disabled = true; knop.textContent = 'Versturen…';
      try {
        const a = await fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
        if (!(await a.json()).success) throw 0;
        const ok = document.createElement('div'); ok.className = 'verzonden'; ok.tabIndex = -1; ok.innerHTML = '<h2>Je aanvraag is verstuurd</h2><p>Op werkdagen reageer ik binnen 24 uur. Heb je haast? Bel <a href="tel:+31612385439">06 1238 5439</a>.</p>'; f.replaceWith(ok); ok.focus(); scrollTo({ top: 0 });
      } catch { m.textContent = 'Versturen lukte niet. Probeer het nog eens, of mail naar info@skyviewachterhoek.nl.'; knop.disabled = false; knop.textContent = oud; }
    });
  }
}

/* Reiskaart: dezelfde kaart, maar dan klikbaar en met uitzoomen tot heel Nederland en verder.
   s is de schaal: 1 is de Achterhoek, tekst en drone groeien mee zodat ze op het scherm even groot blijven. */
const reiskaart = (k, lat, lon, opKlik) => {
  const svg = $('svg', k), route = $('.route', k), drone = $('.kaartdrone', k), kantel = $('.kaartdrone-kantel', k), speld = $('.speld', k), basis = $('.basis', k), knop = $('.kaartknop', k);
  const kx = +k.dataset.kx, ky = +k.dataset.ky, ox = +basis.getAttribute('cx'), oy = +basis.getAttribute('cy'), THUIS = [-62, -100, 765], WIJD = [-2800, -2300, 4850], V = 752 / 740;
  const xy = (la, lo) => [ox + (lo - lon) * kx, oy - (la - lat) * ky], steden = $$('.steden > g', k);
  let zicht = THUIS, x = ox, y = oy, helling = 0, loopZ = 0, loopD = 0;
  const teken = () => { const s = zicht[2] / 765; drone.setAttribute('transform', `translate(${x} ${y - 28 * s}) scale(${s})`); kantel.setAttribute('transform', `rotate(${helling})`); };
  const zet = (v) => { zicht = v; const s = v[2] / 765; svg.setAttribute('viewBox', `${v[0]} ${v[1]} ${v[2]} ${v[2] * V}`); svg.style.setProperty('--s', s); k.classList.toggle('ver', s > 1.25); basis.setAttribute('r', 7 * s); steden.forEach((g) => g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${s})`)); if (speld.dataset.x) speld.setAttribute('transform', `translate(${speld.dataset.x} ${speld.dataset.y}) scale(${s})`); teken(); };
  const glijd = (ms, stap) => { if (rustig) return stap(1); const t0 = performance.now(); const f = (t) => { const p = klem((t - t0) / ms, 0, 1); if (stap(p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, p) !== false && p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const kijk = (naar) => { const van = zicht, n = ++loopZ; knop.textContent = naar === THUIS ? 'Verder uitzoomen' : 'Terug naar de Achterhoek'; knop.dataset.thuis = naar === THUIS ? '' : '1'; glijd(1100, (p) => { if (n !== loopZ) return false; const w = van[2] * (naar[2] / van[2]) ** p, q = naar[2] === van[2] ? p : (w - van[2]) / (naar[2] - van[2]); zet(p === 1 ? naar : [van[0] + (naar[0] - van[0]) * q, van[1] + (naar[1] - van[1]) * q, w]); }); };
  const pas = (px, py) => { if (px > -40 && px < 660 && py > -60 && py < 640) return THUIS; const w = Math.max(765, Math.abs(px - ox) * 1.5, Math.abs(py - oy) * 1.5 / V); return [(px + ox) / 2 - w / 2, (py + oy) / 2 - w * V / 2, w]; };
  knop.addEventListener('click', () => kijk(knop.dataset.thuis ? THUIS : WIJD));
  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.plaats'); if (g) return opKlik({ lat: lat - (g.dataset.y - oy) / ky, lon: lon + (g.dataset.x - ox) / kx, a: g.dataset.naam });
    if (!e.target.closest('[data-land]')) return opKlik(null);
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); opKlik({ lat: lat - (p.y - oy) / ky, lon: lon + (p.x - ox) / kx });
  });
  zet(THUIS);
  return {
    ga(la, lo) { const [px, py] = xy(la, lo), vx = x, vy = y, n = ++loopD; route.getAnimations().forEach((a) => a.cancel()); route.setAttribute('d', ''); speld.removeAttribute('hidden'); speld.dataset.x = px; speld.dataset.y = py; kijk(pas(px, py)); glijd(1400, (q, p = 1) => { if (n !== loopD) return false; x = vx + (px - vx) * q; y = vy + (py - vy) * q; helling = Math.sin(p * Math.PI) * klem((px - vx) / 12, -20, 20); teken(); }); },
    weg(punten) { route.setAttribute('d', 'M' + punten.map(([lo, la]) => xy(la, lo).map((v) => v.toFixed(1)).join(' ')).join('L')); if (rustig) return; route.setAttribute('pathLength', 1); route.animate({ strokeDasharray: ['0 1', '1 0'] }, { duration: 1300, easing: 'ease-in-out' }); },
  };
};

/* Reiskosten: adres zoeken via Photon, afstand via OSRM. Valt OSRM weg, dan een schatting. */
{
  const w = $('[data-reis]');
  if (w) {
    const d = w.dataset, lat = +d.lat, lon = +d.lon, inv = $('input', w), lijst = $('ul', w), uit = $('.reis-uitkomst', w);
    const euro = (n) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
    const meld = (t) => { uit.replaceChildren(Object.assign(document.createElement('p'), { textContent: t })); };
    let items = [], op = -1, gekozen = null, wacht, beurt = 0;
    const dicht = () => { lijst.hidden = true; op = -1; inv.setAttribute('aria-expanded', 'false'); inv.removeAttribute('aria-activedescendant'); };
    const zoek = async (q, url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lat=${lat}&lon=${lon}`) => {
      const a = await fetch(url); if (!a.ok) throw 0; const gezien = new Set();
      return (await a.json()).features.filter((f) => ['NL', 'DE'].includes(f.properties.countrycode)).map((f) => { const p = f.properties; return { a: [p.name || p.street, p.housenumber].filter(Boolean).join(' '), b: [p.postcode, p.city || p.town || p.village || p.county].filter(Boolean).join(' '), land: p.countrycode, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }; }).filter((s) => { const k = s.a + s.b; return s.a && !gezien.has(k) && gezien.add(k); });
    };
    const toon = () => { lijst.replaceChildren(...items.map((s, i) => { const li = document.createElement('li'); li.id = `reis-${i}`; li.role = 'option'; li.ariaSelected = String(i === op); li.append(s.a); if (s.b) li.append(Object.assign(document.createElement('small'), { textContent: s.b })); li.onpointerdown = (e) => { e.preventDefault(); kies(s); }; return li; })); lijst.hidden = !items.length; inv.setAttribute('aria-expanded', String(!!items.length)); if (op >= 0) inv.setAttribute('aria-activedescendant', `reis-${op}`); };
    const kies = (s) => { gekozen = s; beurt++; clearTimeout(wacht); inv.value = [s.a, s.b].filter(Boolean).join(', '); dicht(); kaart.ga(s.lat, s.lon); reken(s, beurt); };
    const reken = async (s, n) => {
      $('.kaart-bedrag', w).hidden = true;
      meld('Afstand berekenen…'); let km, lijn, schat = false;
      try { const a = await fetch(`https://router.project-osrm.org/route/v1/driving/${lon},${lat};${s.lon},${s.lat}?overview=simplified&geometries=geojson`); const r = (await a.json()).routes[0]; km = r.distance / 1000; lijn = r.geometry?.coordinates; }
      catch { schat = true; const r = Math.PI / 180, h = Math.sin((s.lat - lat) * r / 2) ** 2 + Math.cos(lat * r) * Math.cos(s.lat * r) * Math.sin((s.lon - lon) * r / 2) ** 2; km = 12742 * Math.asin(Math.sqrt(h)) * 1.3; }
      if (n !== beurt) return; kaart.weg(lijn ?? [[lon, lat], [s.lon, s.lat]]); try { sessionStorage.setItem('plek', inv.value); } catch {}
      const gratis = km <= +d.gratis, rit = km * 2 * +d.km, p = document.createElement('p'), b = document.createElement('b');
      b.textContent = gratis ? 'Gratis' : euro(rit + +d.opstart);
      p.append(b, `${km.toFixed(1).replace('.', ',')} km enkele reis${schat ? ' (geschat)' : ''}. ${gratis ? 'Je zit binnen 15 kilometer.' : `Dat is ${euro(rit)} voor de rit heen en terug, plus ${euro(+d.opstart)} opstart.`}${s.land === 'DE' ? ' In Duitsland bekijk ik eerst welke vliegregels daar gelden.' : ''}`); const chip = $('.kaart-bedrag', w); chip.replaceChildren(b.cloneNode(true), `${km.toFixed(1).replace('.', ',')} km rijden`); chip.hidden = false;
      uit.replaceChildren(p, Object.assign(document.createElement('a'), { className: 'tekstlink', href: '/contact/', textContent: 'Offerte voor deze plek' }));
    };
    /* Klik op de kaart: eerst de speld, dan de naam van de plek erbij zoeken. */
    const kaart = reiskaart($('.kaart', w), lat, lon, async (p) => {
      if (!p) return meld('Kies een plek op het land in Nederland of Duitsland.');
      clearTimeout(wacht); dicht(); const n = ++beurt; kaart.ga(p.lat, p.lon); meld('Plek opzoeken…'); inv.value = p.a ?? ''; let s = { ...p, a: p.a ?? 'Gekozen plek op de kaart', b: '' };
      if (!p.a) { try { const [v] = await zoek('', `https://photon.komoot.io/reverse?lat=${p.lat.toFixed(5)}&lon=${p.lon.toFixed(5)}`); if (v) s = { ...v, lat: p.lat, lon: p.lon }; } catch {} }
      if (n !== beurt) return; gekozen = s; inv.value = [s.a, s.b].filter(Boolean).join(', '); reken(s, n);
    });
    inv.addEventListener('input', () => { gekozen = null; clearTimeout(wacht); const q = inv.value.trim(), n = ++beurt; if (q.length < 3) return dicht(); wacht = setTimeout(async () => { try { const r = await zoek(q); if (n === beurt) { items = r; op = -1; toon(); } } catch { dicht(); } }, 300); });
    inv.addEventListener('keydown', (e) => { if (lijst.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); op = klem(op + (e.key === 'ArrowDown' ? 1 : -1), 0, items.length - 1); toon(); } else if (e.key === 'Enter' && op >= 0) { e.preventDefault(); kies(items[op]); } else if (e.key === 'Escape') dicht(); });
    inv.addEventListener('blur', () => setTimeout(dicht, 120));
    $('form', w).addEventListener('submit', async (e) => { e.preventDefault(); if (gekozen) return kies(gekozen); const q = inv.value.trim(); if (q.length < 3) { meld('Vul eerst een adres of plaats in.'); return inv.focus(); } meld('Adres opzoeken…'); try { const [s] = await zoek(q); s ? kies(s) : meld('Dat adres vind ik niet. Controleer de spelling of neem contact op.'); } catch { meld('Opzoeken lukt nu niet. Bel of mail me, dan reken ik het voor je uit.'); } });
  }
}
