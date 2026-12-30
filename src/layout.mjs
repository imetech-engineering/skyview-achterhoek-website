import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, bedrijf, diensten, umami } from './gegevens.mjs';

const maten = JSON.parse(readFileSync(new URL('./beelden.json', import.meta.url)));
export const versie = (p) => createHash('sha1').update(readFileSync(new URL(`../static/${p}`, import.meta.url))).digest('hex').slice(0, 8);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Responsieve afbeelding: avif met webp als terugval. */
export function beeld(naam, alt, { sizes = '100vw', eager = false, klasse = '', attrs = '' } = {}) {
  const m = maten[naam];
  if (!m) throw new Error(`Onbekend beeld: ${naam}`);
  const set = (ext) => m.b.map((b) => `/img/${naam}-${b}.${ext} ${b}w`).join(', ');
  const mid = m.b[Math.min(1, m.b.length - 1)];
  return `<picture${klasse ? ` class="${klasse}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="/img/${naam}-${mid}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} ${attrs}></picture>`;
}
export const grootste = (naam) => `/img/${naam}-${maten[naam].b.at(-1)}.webp`;
export const beeldMaat = (naam) => maten[naam];

const menu = [['/portfolio/', 'Portfolio'], ['/tarieven/', 'Tarieven'], ['/werkgebied/', 'Werkgebied'], ['/over/', 'Over Ivo']];

function kop(pad) {
  const hier = (h) => (h === pad ? ' aria-current="page"' : '');
  return `<a class="overslaan" href="#inhoud">Naar de inhoud</a>
<header class="kop">
  <a class="kop-logo" href="/" aria-label="SkyView Achterhoek, naar de homepage">
    <img class="logo-licht" src="/logo/logo-licht.webp?v=2" alt="" width="1207" height="300">
    <img class="logo-blauw" src="/logo/logo-blauw.webp?v=2" alt="" width="1207" height="300">
  </a>
  <button class="menuknop" type="button" aria-expanded="false" aria-controls="menu"><span class="menuknop-tekst">Menu</span><i aria-hidden="true"></i></button>
  <nav id="menu" class="menu" aria-label="Hoofdmenu">
    <div class="menu-diensten">
      <button type="button" aria-expanded="false" aria-controls="menu-diensten">Diensten <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>
      <ul id="menu-diensten">${diensten.map((d) => `<li><a href="/${d.slug}/"${hier(`/${d.slug}/`)}>${d.naam}</a></li>`).join('')}</ul>
    </div>
    ${menu.map(([h, t]) => `<a href="${h}"${hier(h)}>${t}</a>`).join('\n    ')}
    <a class="knop" href="/contact/"${hier('/contact/')}>Offerte aanvragen</a>
  </nav>
  <span class="voortgang" aria-hidden="true"></span>
</header>`;
}

function voet(pad) {
  return `<footer class="voet">
  <div class="wrap voet-raster">
    <div class="voet-merk">
      <img src="/logo/logo-licht.webp?v=2" alt="SkyView Achterhoek" width="1207" height="300" loading="lazy">
      <p>Dronefotografie, dakinspecties en video vanuit Aalten.</p>
    </div>
    <nav aria-label="Diensten"><h2>Diensten</h2><ul>${diensten.map((d) => `<li><a href="/${d.slug}/">${d.naam}</a></li>`).join('')}</ul></nav>
    <nav aria-label="Meer informatie"><h2>Meer</h2><ul>${menu.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="/veelgestelde-vragen/">Veelgestelde vragen</a></li></ul></nav>
    <address><h2>Contact</h2>
      <a href="tel:${bedrijf.tel}">${bedrijf.telTekst}</a><br>
      <a href="mailto:${bedrijf.mail}">${bedrijf.mail}</a><br>
      ${bedrijf.straat}<br>${bedrijf.postcode} ${bedrijf.plaats}<br>
      <a href="${bedrijf.linkedin}" rel="noopener">LinkedIn</a>
    </address>
  </div>
  <div class="wrap voet-onder">
    <p>SkyView Achterhoek is een handelsnaam van ${bedrijf.juridisch}. KvK ${bedrijf.kvk}, btw ${bedrijf.btw}</p>
    <ul><li><a href="/privacyverklaring/">Privacy</a></li><li><a href="/algemene-voorwaarden/">Voorwaarden</a></li><li><a href="/disclaimer/">Disclaimer</a></li></ul>
  </div>
</footer>
${pad === '/contact/' ? '' : `<div class="mobielbalk"><a href="tel:${bedrijf.tel}">Bellen</a><a class="knop" href="/contact/">Offerte aanvragen</a></div>`}
<div class="hoogte" aria-hidden="true"><span class="hoogte-lijn"></span><span class="hoogte-drone"><svg viewBox="0 0 48 24" width="48" height="24"><path d="M4 5h14M30 5h14M11 5v4M37 5v4M11 9l8 2M37 9l-8 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="18" y="8" width="12" height="7" rx="3" fill="currentColor"/><circle cx="24" cy="17" r="2.6" fill="currentColor"/></svg><b>120 m</b></span></div>`;
}

export function pagina({ pad, titel, omschrijving, body, schema = [], noindex = false, kruimel }) {
  const url = SITE + pad;
  const graf = [bedrijfSchema(), { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: bedrijf.naam, inLanguage: 'nl-NL', publisher: { '@id': `${SITE}/#bedrijf` } },
    { '@type': 'WebPage', '@id': url, url, name: titel, description: omschrijving, inLanguage: 'nl-NL', isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#bedrijf` } }, ...schema];
  if (kruimel) graf.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: kruimel, item: url }] });
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(omschrijving)}">
${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="${bedrijf.naam}">
<meta property="og:title" content="${esc(titel)}">
<meta property="og:description" content="${esc(omschrijving)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/deelafbeelding.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Watertoren in een Achterhoeks dorp, gefotografeerd met een drone">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#10283a">
<link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css?v=${versie('css/site.css')}">
<script src="/js/site.js?v=${versie('js/site.js')}" defer></script>
${umami ? `<script defer src="${umami.src}" data-website-id="${umami.id}" data-host-url="${umami.host}"></script>` : ''}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graf }).replace(/</g, '\\u003c')}</script>
</head>
<body class="op-foto">
${kop(pad)}
<main id="inhoud">
${body}
</main>
${voet(pad)}
</body>
</html>
`;
}

export function bedrijfSchema() {
  return {
    '@type': ['LocalBusiness', 'ProfessionalService'], '@id': `${SITE}/#bedrijf`, name: bedrijf.naam, legalName: bedrijf.juridisch,
    url: `${SITE}/`, telephone: bedrijf.tel, email: bedrijf.mail, logo: `${SITE}/icon-512.png`, image: `${SITE}/img/deelafbeelding.jpg`,
    description: 'Dronefotografie, dakinspecties, vastgoedfotografie en drone-video in Aalten en de Achterhoek.',
    priceRange: '€149 - €249', vatID: bedrijf.btw,
    identifier: { '@type': 'PropertyValue', name: 'KvK', value: bedrijf.kvk },
    address: { '@type': 'PostalAddress', streetAddress: bedrijf.straat, postalCode: bedrijf.postcode, addressLocality: bedrijf.plaats, addressRegion: 'Gelderland', addressCountry: 'NL' },
    geo: { '@type': 'GeoCoordinates', latitude: bedrijf.lat, longitude: bedrijf.lon },
    areaServed: [{ '@type': 'AdministrativeArea', name: 'Achterhoek' }, ...['Aalten', 'Winterswijk', 'Doetinchem', 'Groenlo', 'Lichtenvoorde', 'Dinxperlo'].map((n) => ({ '@type': 'City', name: n }))],
    founder: { '@type': 'Person', '@id': `${SITE}/over/#ivo`, name: 'Ivo Mengerink', jobTitle: 'Dronepiloot', url: `${SITE}/over/`, sameAs: [bedrijf.linkedin] },
    knowsAbout: ['Dronefotografie', 'Dakinspectie met drone', 'Vastgoedfotografie', 'Drone-video'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Diensten', itemListElement: diensten.map((d) => aanbod(d)) },
  };
}
export const aanbod = (d) => ({
  '@type': 'Offer', url: `${SITE}/${d.slug}/`, itemOffered: { '@type': 'Service', '@id': `${SITE}/${d.slug}/#dienst`, name: d.naam, description: d.kort },
  priceSpecification: { '@type': 'UnitPriceSpecification', price: d.prijs, priceCurrency: 'EUR', valueAddedTaxIncluded: false },
});
export const faqSchema = (lijst) => ({ '@type': 'FAQPage', mainEntity: lijst.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/* Kop van elke binnenpagina: foto of effen avondblauw, met kruimelpad en titel. */
export const icoon = (n) => ({
  bel: '<path d="M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.500 6 8.500-6"/>',
  plek: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
}[n]).replace(/^/, '<svg class="icoon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">') + '</svg>';
export const kopband = ({ kruimel, h1, intro = '', foto, positie = '50% 50%', extra = '', klasse = '' }) => `<section class="kopband ${foto ? 'kopband-foto' : ''} ${klasse}"${foto ? ' data-held' : ''}>
  ${foto ? beeld(foto, '', { eager: true, klasse: 'held-beeld', attrs: `style="object-position:${positie}"` }) : ''}
  <div class="wrap kopband-tekst"><nav class="kruimel" aria-label="Kruimelpad"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">${kruimel}</span></nav>
  <h1>${h1}</h1>${intro ? `<p class="intro">${intro}</p>` : ''}${extra}</div>
</section>`;
