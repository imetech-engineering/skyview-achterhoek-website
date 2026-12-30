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
  /* De drone is ook een schuif: slepen, op de balk klikken of naar een onderdeel springen. Met het toetsenbord scroll je gewoon. */
  if (meter && muis) {
    const drone = $('.hoogte-drone', meter), naam = Object.assign(document.createElement('span'), { className: 'hoogte-naam' }), RAND = 1.7 * parseFloat(getComputedStyle(document.documentElement).fontSize); meter.append(naam);
    let stops = [], sleep = false, greep = 0;
    const max = () => document.documentElement.scrollHeight - innerHeight, plek = (deel) => `calc(${RAND}px + ${deel} * (100% - ${2 * RAND}px))`;
    const zoekStops = () => {
      let laatst = -1; const hoog = meter.clientHeight - 2 * RAND; stops.forEach((s) => s.el.remove());
      stops = $$('main h2').filter((h) => h.offsetParent && !h.closest('dialog, article, form, .antwoord')).map((h) => ({ tekst: h.textContent.trim(), y: Math.min(max(), Math.max(0, (h.closest('section') ?? h).getBoundingClientRect().top + scrollY - 60)) })).filter((s) => { const p = s.y / max() * hoog; if (p < 24 || p > hoog - 4 || (laatst >= 0 && p - laatst < 20)) return false; laatst = p; return true; });
      stops.forEach((s) => { s.el = Object.assign(document.createElement('span'), { className: 'hoogte-stop' }); s.el.style.top = plek(s.y / max()); drone.before(s.el); });
    };
    const zeg = (t, deel) => { naam.classList.toggle('aan', !!t); if (t) { naam.textContent = t; naam.style.top = plek(deel); } };
    const deelBij = (y) => { const r = meter.getBoundingClientRect(); return klem((y - r.top - RAND) / (r.height - 2 * RAND), 0, 1); };
    const stopBij = (e) => stops.find((s) => s.el === e.target);
    meter.addEventListener('pointerenter', () => { if (!sleep) zoekStops(); });
    meter.addEventListener('pointerleave', () => { if (!sleep) zeg(''); });
    meter.addEventListener('pointerdown', (e) => {
      if (e.button) return; e.preventDefault(); const s = stopBij(e);
      if (!drone.contains(e.target)) { scrollTo({ top: s ? s.y : deelBij(e.clientY) * max(), behavior: rustig ? 'instant' : 'smooth' }); return; }
      const r = drone.getBoundingClientRect(); greep = e.clientY - (r.top + r.height / 2); sleep = true; meter.classList.add('sleept'); meter.setPointerCapture(e.pointerId);
    });
    meter.addEventListener('pointermove', (e) => {
      if (!sleep) { const s = stopBij(e); return zeg(s ? s.tekst : drone.contains(e.target) ? 'Sleep om te scrollen' : '', s ? s.y / max() : deelBij(e.clientY)); }
      const d = deelBij(e.clientY - greep); scrollTo({ top: d * max(), behavior: 'instant' }); const hier = stops.filter((s) => s.y <= d * max() + 4).pop(); stops.forEach((s) => s.el.classList.toggle('hier', s === hier)); zeg(hier?.tekst ?? 'Bovenaan', d);
    });
    const klaar = () => { if (!sleep) return; sleep = false; meter.classList.remove('sleept'); stops.forEach((s) => s.el.classList.remove('hier')); zeg(''); };
    meter.addEventListener('pointerup', klaar); meter.addEventListener('pointercancel', klaar);
    addEventListener('load', zoekStops); let na; addEventListener('resize', () => { clearTimeout(na); na = setTimeout(zoekStops, 200); });
  }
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
    fotos.forEach((a, n) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); i = n; wissel($('img', a), () => { laad(); bak.showModal(); }); history.pushState({ foto: 1 }, ''); }));
    /* De terugknop sluit eerst de foto. Sluiten gaat daarom via de geschiedenis. */
    const dicht = () => (history.state?.foto ? history.back() : bak.close());
    addEventListener('popstate', () => { if (bak.open) wissel($('img', fotos[i]), () => bak.close(), true); });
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
    $('#f-datum').min = new Date().toISOString().slice(0, 10);
    /* Eigen meldingen onder het veld, in het Nederlands en zolang het niet klopt. */
    f.noValidate = true;
    const tekst = { dienst: 'Kies waar het om gaat.', locatie: 'Vul een adres of plaats in, of klik de plek aan op de kaart.', message: 'Schrijf kort op wat je wilt laten vastleggen.', name: 'Vul je naam in.', email: 'Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.nl.', gewenste_datum: 'Kies een datum vanaf vandaag.' };
    const fout = (v) => {
      const mis = !v.validity.valid || (v.required && v.type !== 'radio' && !v.value.trim()), id = `fout-${v.name}`, oud = document.getElementById(id), vak = v.closest('.reis-veld') ?? (v.type === 'radio' ? v.closest('.keuzes') : v);
      if (!mis) { oud?.remove(); v.removeAttribute('aria-invalid'); v.removeAttribute('aria-describedby'); return false; }
      if (!oud) vak.after(Object.assign(document.createElement('p'), { id, className: 'veldfout', textContent: tekst[v.name] ?? 'Controleer dit veld.' }));
      v.setAttribute('aria-invalid', 'true'); v.setAttribute('aria-describedby', id); return true;
    };
    const velden = () => [...f.elements].filter((v, i, a) => v.willValidate && v.name in tekst && a.findIndex((x) => x.name === v.name) === i);
    ['input', 'change'].forEach((s) => f.addEventListener(s, (e) => { if (e.target.name && document.getElementById(`fout-${e.target.name}`)) fout(velden().find((v) => v.name === e.target.name)); }));
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const mis = velden().filter(fout); if (mis.length) { mis[0].focus({ preventScroll: true }); (mis[0].closest('fieldset') ?? mis[0]).scrollIntoView({ block: 'center', behavior: rustig ? 'instant' : 'smooth' }); return; }
      const knop = $('[type=submit]', f), m = $('.formulier-melding', f), oud = knop.textContent; m.textContent = ''; knop.disabled = true; knop.textContent = 'Versturen…';
      try {
        const a = await fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries([...new FormData(f)].filter(([, v]) => v))) });
        if (!(await a.json()).success) throw 0;
        const ok = document.createElement('div'); ok.className = 'verzonden'; ok.tabIndex = -1; ok.innerHTML = '<h2>Je aanvraag is verstuurd</h2><p>Op werkdagen reageer ik binnen 24 uur. Heb je haast? Bel <a href="tel:+31612385439">06 1238 5439</a>.</p>'; f.replaceWith(ok); try { sessionStorage.removeItem('plek'); } catch {} ok.focus({ preventScroll: true }); ok.scrollIntoView({ block: 'center', behavior: 'instant' });
      } catch {
        /* Niets kwijt: de mail staat klaar met alles wat er is ingevuld. */
        const w = f.elements, regels = [['Dienst', w.dienst.value], ['Plek', w.locatie.value], ['Kaart', w.kaartlink.value], ['Reiskosten', w.reiskosten_indicatie.value], ['Datum', w.gewenste_datum.value], ['Telefoon', w.phone.value], ['Naam', w.name.value]].filter(([, v]) => v).map(([n, v]) => `${n}: ${v}`);
        m.replaceChildren('Versturen lukte niet. Probeer het nog eens, of ', Object.assign(document.createElement('a'), { href: `mailto:info@skyviewachterhoek.nl?subject=${encodeURIComponent('Offerteaanvraag')}&body=${encodeURIComponent([w.message.value, '', ...regels].join('\r\n'))}`, textContent: 'mail je aanvraag' }), '. Wat je hebt ingevuld, staat er dan al in.'); knop.disabled = false; knop.textContent = oud; }
    });
  }
}

/* Doe iets zodra een element bijna in beeld is */
const bijna = (el, doe) => { const o = new IntersectionObserver((r) => { if (r.some((x) => x.isIntersecting)) { o.disconnect(); doe(); } }, { rootMargin: '400px' }); o.observe(el); };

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
    wis() { loopD++; route.getAnimations().forEach((a) => a.cancel()); route.setAttribute('d', ''); speld.setAttribute('hidden', ''); delete speld.dataset.x; x = ox; y = oy; helling = 0; teken(); },
    ga(la, lo) { const [px, py] = xy(la, lo), vx = x, vy = y, n = ++loopD; route.getAnimations().forEach((a) => a.cancel()); route.setAttribute('d', ''); speld.removeAttribute('hidden'); speld.dataset.x = px; speld.dataset.y = py; kijk(pas(px, py)); glijd(1400, (q, p = 1) => { if (n !== loopD) return false; x = vx + (px - vx) * q; y = vy + (py - vy) * q; helling = Math.sin(p * Math.PI) * klem((px - vx) / 12, -20, 20); teken(); }); },
    weg(punten) { route.setAttribute('d', 'M' + punten.map(([lo, la]) => xy(la, lo).map((v) => v.toFixed(1)).join(' ')).join('L')); if (rustig) return; route.setAttribute('pathLength', 1); route.animate({ strokeDasharray: ['0 1', '1 0'] }, { duration: 1300, easing: 'ease-in-out' }); },
  };
};

/* Een plek kiezen, bij de reiskosten en in het offerteformulier: adres zoeken of omzetten via Photon, afstand via OSRM.
   Valt OSRM weg, dan een schatting. De getekende kaart staat er meteen; de inzoombare kaart komt er overheen zodra je in de buurt bent. */
$$('[data-reis]').forEach((w) => {
  const d = w.dataset, lat = +d.lat, lon = +d.lon, inv = $('input', w), lijst = $('ul', w), uit = $('.reis-uitkomst', w), formulier = w.closest('[data-formulier]'), k = $('.kaart', w), chip = $('.kaart-bedrag', w); let knop = $('.kaartknop', w);
  const euro = (n) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
  const meld = (t) => { uit.replaceChildren(Object.assign(document.createElement('p'), { textContent: t })); };
  let items = [], op = -1, gekozen = null, wacht, beurt = 0, route = null, echt = null;
  const dicht = () => { lijst.hidden = true; op = -1; inv.setAttribute('aria-expanded', 'false'); inv.removeAttribute('aria-activedescendant'); };
  const zoek = async (q, url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lat=${lat}&lon=${lon}`) => {
    const a = await fetch(url); if (!a.ok) throw 0; const gezien = new Set(), alles = (await a.json()).features, hier = alles.filter((f) => ['NL', 'DE'].includes(f.properties.countrycode));
    const r = hier.map((f) => { const p = f.properties; const huis = p.street && p.housenumber, oord = [p.postcode, p.city || p.town || p.village || p.county].filter(Boolean).join(' '); return { a: huis ? `${p.street} ${p.housenumber}` : [p.name || p.street, p.housenumber].filter(Boolean).join(' '), b: [huis && p.name, oord].filter(Boolean).join(', '), land: p.countrycode, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }; }).filter((s) => { const k = s.a + s.b; return s.a && !gezien.has(k) && gezien.add(k); });
    r.buiten = alles.length > 0 && !hier.length; return r;
  };
  const toon = () => { lijst.replaceChildren(...items.map((s, i) => { const li = document.createElement('li'); li.id = `${lijst.id}-${i}`; li.role = 'option'; li.ariaSelected = String(i === op); li.append(s.a); if (s.b) li.append(Object.assign(document.createElement('small'), { textContent: s.b })); li.onpointerdown = (e) => { e.preventDefault(); kies(s); }; return li; })); lijst.hidden = !items.length; inv.setAttribute('aria-expanded', String(!!items.length)); if (op >= 0) inv.setAttribute('aria-activedescendant', `${lijst.id}-${op}`); };
  const vul = (s, kosten = '') => { if (!formulier) return; formulier.elements.kaartlink.value = s ? `https://www.google.com/maps/search/?api=1&query=${s.lat.toFixed(6)},${s.lon.toFixed(6)}` : ''; formulier.elements.reiskosten_indicatie.value = kosten; };
  const begin = uit.textContent.trim(), wis = () => { if (gekozen) { (echt ?? getekend).wis(); chip.hidden = true; if (echt) knop.hidden = true; } gekozen = null; route = null; vul(null); meld(begin); };
  const ga = (s, soort) => { const nabij = (echt ?? getekend).ga(s.lat, s.lon, soort); if (echt) { knop.hidden = false; zetKnop(!!nabij); } };
  let dichtbij = false; const zetKnop = (v) => { dichtbij = v; knop.textContent = v ? 'Hele route' : 'Zoom in op de plek'; };
  const kies = (s) => { gekozen = s; beurt++; clearTimeout(wacht); inv.value = [s.a, s.b].filter(Boolean).join(', '); dicht(); vul(s); ga(s, 'adres'); reken(s, beurt); };
  const reken = async (s, n) => {
    chip.hidden = true; route = null; meld('Afstand berekenen…'); let km, lijn, schat = false;
    try { const a = await fetch(`https://router.project-osrm.org/route/v1/driving/${lon},${lat};${s.lon},${s.lat}?overview=${Math.hypot(s.lon - lon, s.lat - lat) < .8 ? 'full' : 'simplified'}&geometries=geojson`); const r = (await a.json()).routes[0]; km = r.distance / 1000; lijn = r.geometry?.coordinates; }
    catch { schat = true; const r = Math.PI / 180, h = Math.sin((s.lat - lat) * r / 2) ** 2 + Math.cos(lat * r) * Math.cos(s.lat * r) * Math.sin((s.lon - lon) * r / 2) ** 2; km = 12742 * Math.asin(Math.sqrt(h)) * 1.3; }
    if (n !== beurt) return; route = lijn ?? [[lon, lat], [s.lon, s.lat]]; (echt ?? getekend).weg(route, s.land); try { sessionStorage.setItem('plek', JSON.stringify({ ...s, tekst: inv.value })); } catch {}
    /* Reken met de afgeronde kilometers die je ook ziet, dan klopt de optelsom op de cent. */
    km = Math.round(km * 10) / 10;
    const gratis = km <= +d.gratis, opstart = +d.opstart, rit = Math.round(km * 2 * +d.km * 100) / 100, totaal = gratis ? 'Gratis' : euro(rit + opstart), geteld = (n) => n.toFixed(1).replace('.', ','), afstand = `${geteld(km)} km enkele reis${schat ? ' (geschat)' : ''}`, tag = (t, tekst, klasse = '') => Object.assign(document.createElement(t), { textContent: tekst, className: klasse });
    vul(s, gratis ? `Gratis, ${afstand}` : `${totaal} excl. btw. Rit heen en terug: ${geteld(km * 2)} km x ${euro(+d.km)} = ${euro(rit)}. Opstartkosten: ${euro(opstart)}. Afstand: ${afstand}.`);
    chip.replaceChildren(tag('b', totaal), afstand); if (!gratis) chip.append(tag('span', `waarvan ${euro(opstart).replace(',00', '')} opstartkosten`)); chip.hidden = false;
    const kop = tag('p', gratis ? `${afstand}. Je zit binnen ${d.gratis} kilometer, dus je betaalt geen reiskosten.` : `reiskosten excl. btw, ${afstand}`); kop.prepend(tag('b', totaal));
    const delen = [kop];
    if (!gratis) { const som = tag('dl', '', 'reis-som'); [[`Rit heen en terug, ${geteld(km * 2)} km × ${euro(+d.km)}`, rit], ['Opstartkosten, eenmalig per opdracht', opstart]].forEach(([wat, n]) => { const r = document.createElement('div'); r.append(tag('dt', wat), tag('dd', euro(n))); som.append(r); }); delen.push(som); }
    if (s.land === 'DE') delen.push(tag('p', 'In Duitsland bekijk ik eerst welke vliegregels daar gelden.'));
    delen.push(formulier ? tag('p', 'Klopt de plek niet precies? Versleep de speld.', 'klein') : Object.assign(tag('a', 'Offerte voor deze plek', 'tekstlink'), { href: '/contact/' }));
    uit.replaceChildren(...delen);
  };
  /* Klik op de kaart: eerst de speld, dan het adres erbij zoeken. */
  const klik = async (p) => {
    const buiten = 'Kies een plek op het land in Nederland of Duitsland.'; if (!p) return meld(buiten);
    clearTimeout(wacht); dicht(); const n = ++beurt; let s = { ...p, a: p.a ?? 'Gekozen plek op de kaart', b: '' }; gekozen = s; ga(s, 'klik'); meld('Plek opzoeken…'); inv.value = p.a ?? '';
    if (!p.a) { try { const r = await zoek('', `https://photon.komoot.io/reverse?lat=${p.lat.toFixed(6)}&lon=${p.lon.toFixed(6)}`); if (n !== beurt) return; if (r.buiten) { wis(); return meld(buiten); } if (r[0]) s = { ...r[0], lat: p.lat, lon: p.lon }; } catch {} }
    if (n !== beurt) return; gekozen = s; inv.value = [s.a, s.b].filter(Boolean).join(', '); vul(s); inv.dispatchEvent(new Event('change', { bubbles: true })); reken(s, n);
  };
  const getekend = reiskaart(k, lat, lon, klik);
  inv.addEventListener('input', () => { wis(); clearTimeout(wacht); const q = inv.value.trim(), n = ++beurt; if (q.length < 3) return dicht(); wacht = setTimeout(async () => { try { const r = await zoek(q); if (n === beurt) { items = r; op = -1; toon(); if (!r.length) meld(r.buiten ? 'Kies een plek in Nederland of Duitsland.' : formulier ? 'Dit adres vind ik niet op de kaart. Klik de plek aan, of laat het zo staan en verstuur je aanvraag gewoon.' : 'Dit adres vind ik niet. Controleer de spelling of klik de plek aan op de kaart.'); } } catch { dicht(); } }, 300); });
  inv.addEventListener('keydown', (e) => { if (lijst.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); op = klem(op + (e.key === 'ArrowDown' ? 1 : -1), 0, items.length - 1); toon(); } else if (e.key === 'Enter') { e.preventDefault(); kies(items[Math.max(op, 0)]); } else if (e.key === 'Escape') dicht(); });
  inv.addEventListener('blur', () => setTimeout(() => { dicht(); if (formulier && items.length && !gekozen && inv.value.trim().length > 2) meld('Kies je adres uit de lijst of klik het aan op de kaart, dan zie je de reiskosten.'); }, 150));
  if (!formulier) $('form', w).addEventListener('submit', async (e) => { e.preventDefault(); if (gekozen) return kies(gekozen); const q = inv.value.trim(); if (q.length < 3) { meld('Vul eerst een adres of plaats in.'); return inv.focus(); } meld('Adres opzoeken…'); try { const [s] = await zoek(q); s ? kies(s) : meld('Dat adres vind ik niet. Controleer de spelling of neem contact op.'); } catch { meld('Opzoeken lukt nu niet. Bel of mail me, dan reken ik het voor je uit.'); } });
  /* Een gekozen plek gaat mee van de reiskosten naar het formulier, en staat er nog als je terugkomt. */
  if (!inv.value) { try { const s = JSON.parse(sessionStorage.getItem('plek')); if (s?.lat) { gekozen = s; inv.value = s.tekst; vul(s); getekend.ga(s.lat, s.lon); reken(s, ++beurt); } } catch {} }
  bijna(k, async () => {
    try {
      const { echteKaart } = await import(k.dataset.js), doel = document.createElement('div'); doel.className = 'echtekaart'; k.append(doel);
      const g = (x, y) => [lon + (x - 420) / +k.dataset.kx, lat - (y - 440) / +k.dataset.ky];
      const m = await echteKaart(doel, { lat, lon, grens: [g(-20, 640), g(660, -60)], opKlik: klik, drone: $('.kaartdrone-kantel', k).innerHTML }).catch((e) => { doel.remove(); throw e; });
      echt = m; k.classList.add('is-echt'); knop.hidden = !gekozen; const nieuw = knop.cloneNode(true); knop.replaceWith(nieuw); knop = nieuw; zetKnop(false); knop.addEventListener('click', () => { dichtbij ? echt.heleRoute() : echt.naarPlek(); zetKnop(!dichtbij); });
      if (gekozen) { ga(gekozen, 'adres'); if (route) echt.weg(route, gekozen.land); }
    } catch { /* geen WebGL of kaartdienst: de getekende kaart blijft werken */ }
  });
});

/* Vestigingsplaats bij de contactgegevens */
$$('[data-vestiging]').forEach((v) => bijna(v, async () => { try { const { echteKaart } = await import(v.dataset.js); await echteKaart(v, { lat: +v.dataset.lat, lon: +v.dataset.lon, zoom: 13.6 }); v.classList.add('klaar'); } catch { v.replaceChildren(); } }));
