/* De inzoombare kaart: straten, dorpen en huizen in Nederland, Duitsland en verder, in de kleuren van de site.
   Kaartgegevens: OpenStreetMap via OpenFreeMap. Luchtfoto: PDOK (alleen Nederland).
   Wordt pas geladen als de kaart bijna in beeld is. Lukt dat niet, dan blijft de getekende kaart staan. */
import * as ml from './maplibre/maplibre-gl.mjs';

const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./maplibre/maplibre-gl.css', import.meta.url); const cssKlaar = new Promise((r) => { css.onload = css.onerror = r; }); document.head.prepend(css);

const O = { source: 'osm' };
const dikte = (...z) => ['interpolate', ['exponential', 1.4], ['zoom'], ...z];
const vloei = (...z) => ['interpolate', ['linear'], ['zoom'], ...z];
const klasse = (...k) => ['match', ['get', 'class'], k, true, false];
const naam = ['coalesce', ['get', 'name:nl'], ['get', 'name']];
const tekst = (id, laag, filter, min, grootte, kleur, meer = {}) => ({ id, type: 'symbol', ...O, 'source-layer': laag, minzoom: min, ...(filter && { filter }), layout: { 'text-field': naam, 'text-font': [meer.vet ? 'Noto Sans Bold' : 'Noto Sans Regular'], 'text-size': grootte, 'text-max-width': 8, 'text-padding': 4, ...meer.layout }, paint: { 'text-color': kleur, 'text-halo-color': 'rgba(11,30,45,.85)', 'text-halo-width': 1.6 } });
const lijn = (id, filter, min, kleur, breed) => ({ id, type: 'line', ...O, 'source-layer': 'transportation', minzoom: min, filter, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': kleur, 'line-width': breed } });
const vlak = (id, laag, filter, min, kleur) => ({ id, type: 'fill', ...O, 'source-layer': laag, minzoom: min, ...(filter && { filter }), paint: { 'fill-color': kleur } });

const stijl = () => ({
  version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
    luchtfoto: { type: 'raster', tiles: ['https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/{z}/{x}/{y}.jpeg'], tileSize: 256, minzoom: 6, maxzoom: 20, bounds: [3.2, 50.7, 7.25, 53.6], attribution: 'Luchtfoto: <a href="https://www.beeldmateriaal.nl/">Beeldmateriaal.nl</a> / PDOK' },
    route: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
  },
  layers: [
    { id: 'land', type: 'background', paint: { 'background-color': '#18374d' } },
    vlak('bebouwd', 'landuse', klasse('residential', 'suburb', 'neighbourhood', 'commercial', 'industrial', 'retail'), 8, '#23506e'),
    vlak('bos', 'landcover', klasse('wood'), 7, '#1a4349'),
    vlak('gras', 'landuse', klasse('pitch', 'cemetery', 'playground', 'stadium'), 13, '#1d4a50'),
    vlak('water', 'water', null, 0, '#0b1e2d'),
    { id: 'beek', type: 'line', ...O, 'source-layer': 'waterway', minzoom: 9, paint: { 'line-color': '#0b1e2d', 'line-width': dikte(9, .6, 14, 1.8, 18, 6) } },
    vlak('huizen', 'building', null, 13, '#3b7197'),
    { id: 'huisrand', type: 'line', ...O, 'source-layer': 'building', minzoom: 15, paint: { 'line-color': '#5d95bd', 'line-width': 1 } },
    { id: 'gemeentegrens', type: 'line', ...O, 'source-layer': 'boundary', minzoom: 8, maxzoom: 13, filter: ['all', ['>=', ['get', 'admin_level'], 4], ['<=', ['get', 'admin_level'], 8]], paint: { 'line-color': '#10283a', 'line-width': 1.6 } },
    { id: 'landsgrens', type: 'line', ...O, 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': '#a8d4fb', 'line-opacity': .45, 'line-width': 1.4, 'line-dasharray': [4, 3] } },
    lijn('pad', klasse('path', 'track'), 14, '#33607f', dikte(14, .6, 18, 3)),
    lijn('spoor', klasse('rail'), 11, '#4d7289', dikte(11, .6, 18, 3)),
    lijn('straatje', klasse('service'), 14, '#4d7fa3', dikte(14, .6, 18, 7)),
    lijn('straat', klasse('minor'), 11.5, '#5f93b8', dikte(11.5, .3, 14, 2, 18, 13)),
    lijn('weg', klasse('secondary', 'tertiary'), 8.5, '#6a9fc4', dikte(8.5, .4, 12, 1.8, 18, 17)),
    lijn('hoofdweg', klasse('primary', 'trunk'), 7, '#7fb1d4', dikte(7, .5, 12, 2.4, 18, 19)),
    lijn('snelweg', klasse('motorway'), 5, '#8dbde0', dikte(5, .6, 12, 3.4, 18, 22)),
    { id: 'luchtfoto', type: 'raster', source: 'luchtfoto', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 250 } },
    { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffc46b', 'line-width': vloei(7, 3, 14, 5), 'line-opacity': vloei(14, 1, 15.5, 0) } },
    { id: 'huisnummer', type: 'symbol', ...O, 'source-layer': 'housenumber', minzoom: 16.5, layout: { 'text-field': ['get', 'housenumber'], 'text-font': ['Noto Sans Bold'], 'text-size': vloei(17, 11, 19, 15), 'text-padding': 1 }, paint: { 'text-color': '#fff', 'text-halo-color': 'rgba(11,30,45,.9)', 'text-halo-width': 1.6 } },
    tekst('straatnaam', 'transportation_name', klasse('minor', 'service', 'track', 'path', 'secondary', 'tertiary', 'primary', 'trunk'), 13.5, vloei(14, 11, 18, 14), '#e4eef6', { layout: { 'symbol-placement': 'line', 'text-max-angle': 30 } }),
    tekst('buurt', 'place', klasse('hamlet', 'suburb', 'neighbourhood', 'quarter', 'isolated_dwelling'), 11, vloei(11, 11, 15, 14), '#b9d2e5'),
    tekst('dorp', 'place', klasse('village'), 8.2, vloei(8.2, 11.5, 13, 16), '#dce8f1'),
    tekst('stadje', 'place', klasse('town'), 6.5, vloei(7, 12, 9, 14, 13, 19), '#fff', { vet: true }),
    tekst('stad', 'place', klasse('city'), 4, vloei(5, 12, 9, 16, 13, 22), '#fff', { vet: true }),
  ],
});

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const knop = (naam, doe) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = naam; b.addEventListener('click', doe); return b; };
const taal = { 'NavigationControl.ZoomIn': 'Inzoomen', 'NavigationControl.ZoomOut': 'Uitzoomen', 'AttributionControl.ToggleAttribution': 'Bronnen tonen of verbergen', 'Map.Title': 'Kaart', 'Marker.Title': 'Plek op de kaart', 'CooperativeGesturesHandler.WindowsHelpText': 'Klik op de kaart, of houd Ctrl ingedrukt om te zoomen met scrollen', 'CooperativeGesturesHandler.MacHelpText': 'Klik op de kaart, of houd ⌘ ingedrukt om te zoomen met scrollen', 'CooperativeGesturesHandler.MobileHelpText': 'Gebruik twee vingers om de kaart te bewegen' };

/* doel: het element dat de kaart vult. grens: het beginbeeld. opKlik: ontbreekt bij een kaart die alleen iets laat zien. */
export const echteKaart = async (doel, { lat, lon, grens, zoom, opKlik, drone }) => {
  await cssKlaar;
  const thuis = [lon, lat], duur = (ms) => (rustig ? 0 : ms);
  const map = new ml.Map({ container: doel, style: stijl(), ...(grens ? { bounds: grens } : { center: thuis, zoom }), minZoom: 5, maxZoom: 19.5, maxBounds: [[-6, 46], [20, 58]], locale: taal, cooperativeGestures: true, dragRotate: false, pitchWithRotate: false, touchPitch: false, attributionControl: { compact: true }, fadeDuration: 150 });
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  await new Promise((goed, fout) => { map.once('load', goed); setTimeout(() => fout(new Error('kaart')), 15000); }).catch((e) => { map.remove(); throw e; });
  map.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');

  /* Eerst aanraken of klikken, dan pas vangt de kaart scrollen en vegen. Zo blijf je op de pagina nooit hangen. */
  const vast = () => map.cooperativeGestures.disable(), los = () => map.cooperativeGestures.enable();
  doel.addEventListener('click', vast); doel.addEventListener('mouseleave', los);
  document.addEventListener('pointerdown', (e) => { if (!doel.contains(e.target)) los(); });

  /* Kaart of luchtfoto: alleen deze knoppen wisselen, zoomen verandert de keuze niet. */
    const lucht = (aan) => { map.setLayoutProperty('luchtfoto', 'visibility', aan ? 'visible' : 'none'); kiezer.children[0].ariaPressed = String(!aan); kiezer.children[1].ariaPressed = String(aan); };
  const kiezer = document.createElement('div'); kiezer.className = 'kaartkiezer'; kiezer.role = 'group'; kiezer.ariaLabel = 'Soort kaart'; kiezer.append(knop('Kaart', () => lucht(false)), knop('Luchtfoto', () => lucht(true))); doel.append(kiezer); lucht(false);

  const SPELD = '<div class="kaartspeld"><svg viewBox="0 0 30 40" width="30" height="40" aria-hidden="true"><path d="M15 39C15 39 28 24 28 14a13 13 0 0 0-26 0c0 10 13 25 13 25z"/><circle cx="15" cy="14" r="5"/></svg></div>';
  if (!opKlik) { new ml.Marker({ element: el(SPELD), anchor: 'bottom' }).setLngLat(thuis).addTo(map); return { map }; }
  new ml.Marker({ element: el('<div class="kaartbasis"></div>') }).setLngLat(thuis).addTo(map);

  const vlieger = new ml.Marker({ element: el(`<div class="kaartvlieger"><svg viewBox="-22 -22 44 44" width="42" height="42" aria-hidden="true">${drone}</svg></div>`), offset: [0, -34] }).setLngLat(thuis).addTo(map), kantel = vlieger.getElement().firstChild;
  const speld = new ml.Marker({ element: el(SPELD), anchor: 'bottom', draggable: true });
  const bron = map.getSource('route'); let loop = 0, punten = null, plek = null, route = false;
  const toonRoute = (p) => bron.setData(p?.length > 1 ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p } } : { type: 'FeatureCollection', features: [] });
  const opgeven = (p) => opKlik({ lat: p.lat, lon: p.lng });
  speld.on('dragend', () => opgeven(speld.getLngLat())); map.on('click', (e) => opgeven(e.lngLat));
  const naarPlek = () => { route = false; map.flyTo({ center: [plek.lon, plek.lat], zoom: 18.2, duration: duur(2600), essential: true }); };
  /* Even wachten: komt de route meteen achter de plek aan, dan is het een beweging in plaats van twee over elkaar. */
  let straks; const heleRoute = () => { route = true; clearTimeout(straks); straks = setTimeout(pasRoute, 30); };
  const pasRoute = () => { if (!route) return; const smal = doel.clientWidth < 520, b = new ml.LngLatBounds(thuis, thuis); (punten ?? []).concat([[plek.lon, plek.lat]]).forEach((p) => b.extend(p)); map.fitBounds(b, { padding: { top: smal ? 118 : Math.min(145, doel.clientHeight * .33), bottom: smal ? 142 : Math.min(125, doel.clientHeight * .27), left: 45, right: 45 }, maxZoom: 14, duration: duur(1500), essential: true }); };
  return {
    map, naarPlek, heleRoute,
    /* gekozen: 'adres' via het zoekveld of 'klik' op de kaart */
    ga(la, lo, soort) {
      const n = ++loop, van = vlieger.getLngLat(), t0 = performance.now(), D = duur(1500) || 1, vorige = plek; plek = { lat: la, lon: lo }; punten = null; toonRoute(null);
      speld.setLngLat([lo, la]).addTo(map);
      /* Na het kiezen zie je de hele route. Schuif je de speld alleen een stukje op, dan blijft het beeld staan. */
      const bijstellen = soort === 'klik' && vorige && map.getZoom() > 14 && new ml.LngLat(lo, la).distanceTo(new ml.LngLat(vorige.lon, vorige.lat)) < 300;
      if (bijstellen) route = false;
      else heleRoute();
      const schuin = Math.max(-20, Math.min(20, (lo - van.lng) * 60));
      const stap = (t) => { if (n !== loop) return; const p = Math.min(1, (t - t0) / D), q = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; vlieger.setLngLat([van.lng + (lo - van.lng) * q, van.lat + (la - van.lat) * q]); vlieger.setOffset([0, van.lng === lon && van.lat === lat ? -34 - 32 * q : -66]); kantel.style.rotate = `${Math.sin(p * Math.PI) * schuin}deg`; if (p < 1) requestAnimationFrame(stap); }; requestAnimationFrame(stap);
      return bijstellen;
    },
    /* De plek geldt niet meer: speld en route weg, drone terug naar Aalten. */
    wis() { loop++; clearTimeout(straks); plek = punten = null; route = false; toonRoute(null); speld.remove(); vlieger.setLngLat(thuis).setOffset([0, -34]); kantel.style.rotate = '0deg'; },
    weg(p, land) {
      const buiten = land === 'DE', fotoknop = kiezer.children[1]; if (buiten) lucht(false); fotoknop.disabled = buiten; fotoknop.title = buiten ? 'De luchtfoto is er alleen voor Nederland' : '';
      punten = p; if (route) heleRoute(); const n = loop, t0 = performance.now(); if (rustig) return toonRoute(p);
      const stap = (t) => { if (n !== loop) return; const d = Math.min(1, (t - t0) / 1100); toonRoute(p.slice(0, Math.max(2, Math.ceil(p.length * d)))); if (d < 1) requestAnimationFrame(stap); }; requestAnimationFrame(stap);
    },
  };
};
