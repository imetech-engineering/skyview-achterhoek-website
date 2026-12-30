import { SITE, WEB3FORMS, bedrijf, diensten, vragen, portfolio, plaatsen, reis, umami, excl, incl } from './gegevens.mjs';
import { readFileSync } from 'node:fs';
import { beeld, grootste, beeldMaat, esc, aanbod, faqSchema, kopband, icoon, versie } from './layout.mjs';

const gemeenten = JSON.parse(readFileSync(new URL('./gemeenten.json', import.meta.url)));

const landen = JSON.parse(readFileSync(new URL('./landen.json', import.meta.url)));

const vraaglijst = (l) => `<div class="vragen">${l.map(([q, a]) => `<details><summary>${q}</summary><div class="antwoord"><p>${a}</p></div></details>`).join('')}</div>`;

const slot = (kop, tekst, dienst = '') => `<section class="slot">
  ${beeld('boerenland-houtwallen-achterhoek', '', { klasse: 'slot-beeld' })}
  <div class="wrap slot-tekst"><h2>${kop}</h2><p>${tekst}</p>
  <p class="knoppen"><a class="knop knop-licht" href="/contact/${dienst ? `?dienst=${dienst}` : ''}">Offerte aanvragen</a><a class="knop knop-lijn" href="tel:${bedrijf.tel}">Bel ${bedrijf.telTekst}</a></p></div>
</section>`;

/* Loep: een echte dronefoto op volle resolutie, te verkennen met muis, vinger of pijltjes. */
const loep = `<figure class="loep" data-loep="/img/boerderij-loep-4000.webp" tabindex="0" role="group" aria-label="Dronefoto met loep. Beweeg de muis, sleep of gebruik de pijltjestoetsen.">
  ${beeld('boerderij-leien-dak', 'Boerderij met een groot leien dak, schuin van boven gefotografeerd met een drone', { sizes: '(min-width: 1000px) 62vw, 100vw' })}
  <span class="loep-glas" aria-hidden="true"></span>
  <span class="loep-hint" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="10" cy="10" r="6.500"/><path d="M15 15l5.500 5.500"/></svg><span class="hint-muis">Beweeg je muis over het dak</span><span class="hint-vinger">Sleep over het dak</span></span>
</figure>`;

/* Kaart van het werkgebied: posities uit coordinaten, afstanden hemelsbreed. */
const rad = Math.PI / 180;
const kaartpunten = plaatsen.map(([naam, lat, lon]) => {
  const y = (lat - bedrijf.lat) * 111.2;
  const x = (lon - bedrijf.lon) * 111.32 * Math.cos(bedrijf.lat * rad);
  return { naam, x, y: -y, km: Math.round(Math.hypot(x, y)) };
}).sort((a, b) => a.km - b.km);
/* Steden die op de uitgezoomde kaart staan, om je te orienteren. */
const steden = [['Aalten', 51.925, 6.581], ['Arnhem', 51.985, 5.899], ['Nijmegen', 51.843, 5.859], ['Enschede', 52.221, 6.894], ['Apeldoorn', 52.211, 5.970], ['Zwolle', 52.517, 6.083], ['Utrecht', 52.091, 5.122], ['Amsterdam', 52.373, 4.893], ['Rotterdam', 51.924, 4.478], ['Den Haag', 52.078, 4.288], ['Eindhoven', 51.441, 5.470], ['Groningen', 53.219, 6.567], ['Leeuwarden', 53.201, 5.800], ['Maastricht', 50.851, 5.691], ['Den Bosch', 51.690, 5.304], ['Middelburg', 51.499, 3.611], ['Münster', 51.961, 7.626], ['Essen', 51.456, 7.012], ['Osnabrück', 52.280, 8.047], ['Keulen', 50.938, 6.960]];
const maakKaart = (rekenen) => {
  const s = 14, ox = 420, oy = 440;
  const links = ['Doetinchem', 'Terborg', 'Ulft', 'Vorden', 'Zutphen', "'s-Heerenberg", 'Zelhem', 'Borculo'];
  const g = reis.gratisKm;
  const kx = 111.32 * Math.cos(bedrijf.lat * rad) * s, ky = 111.2 * s;
  return `<div class="kaart${rekenen ? ' reiskaart' : ''}" data-kaart${rekenen ? ` data-js="/js/kaart.js?v=${versie('js/kaart.js')}"` : ''} data-gratis="${g}" data-kx="${kx.toFixed(3)}" data-ky="${ky}">
  <svg viewBox="${rekenen ? '-62 -100 765 777' : '-60 -95 740 752'}" role="img" aria-label="${rekenen ? 'Kaart waarop je een plek kunt aanklikken. Met het adresveld kan hetzelfde.' : `Kaart van de Achterhoek met de afstand vanaf Aalten naar ${kaartpunten.length} plaatsen`}">${rekenen ? `
    <g class="landen"><g class="be">${landen.be.map((d) => `<path d="${d}"/>`).join('')}</g><g data-land>${landen.de.map((d) => `<path d="${d}"/>`).join('')}</g><g class="nl" data-land>${landen.nl.map((d) => `<path d="${d}"/>`).join('')}</g></g>` : ''}
    <g class="gemeenten" data-land>${Object.values(gemeenten).map((d) => `<path d="${d}"/>`).join('')}</g>
    ${rekenen ? '' : `<circle class="ring" cx="${ox}" cy="${oy}" r="${g * s}"/><text class="ringtekst" x="${ox + 4}" y="${oy - g * s - 9}" text-anchor="middle">${g} km</text>`}
    <path class="route" d=""/>
    ${kaartpunten.map((p) => { const X = (ox + p.x * s).toFixed(0), Y = (oy + p.y * s).toFixed(0), l = links.includes(p.naam);
      return `<g class="plaats" data-km="${p.km}" data-naam="${esc(p.naam)}" data-x="${X}" data-y="${Y}"><circle class="golf" cx="${X}" cy="${Y}" r="6"/><circle class="stip" cx="${X}" cy="${Y}" r="5"/><text x="${+X + (l ? -12 : p.naam === 'Aalten' ? 28 : 12)}" y="${+Y + 5}"${l ? ' text-anchor="end"' : ''}>${esc(p.naam)}</text></g>`; }).join('\n    ')}
    ${rekenen ? `<g class="steden">${steden.map(([n, la, lo]) => `<g data-x="${(ox + (lo - bedrijf.lon) * kx).toFixed(0)}" data-y="${(oy - (la - bedrijf.lat) * ky).toFixed(0)}"><circle r="4"/><text x="9" y="5">${n}</text></g>`).join('')}</g><g class="speld" hidden><circle class="golf" r="6"/><circle class="stip" r="6"/></g>` : ''}
    <circle class="basis" cx="${ox}" cy="${oy}" r="7"/>
    <g class="kaartdrone" transform="translate(${ox} ${oy})"><g class="kaartdrone-kantel"><circle r="21"/><path d="M-13-5h9M4-5h9M-8.500-5v3M8.500-5v3M-8.500-2l5 2M8.500-2l-5 2" fill="none" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-3" width="10" height="6" rx="2.500"/><circle class="lens" cy="4.500" r="2.200"/></g></g>
  </svg>
  ${rekenen ? '<div class="kaart-balk"><p class="kaart-bedrag" aria-hidden="true" hidden></p><button class="kaartknop" type="button">Verder uitzoomen</button></div>' : '<p class="kaart-uitleg"><b>Aalten</b><span>Wijs een plaats aan en ik vlieg erheen.</span></p>'}
</div>`;
};
const kaart = maakKaart(false);

const stappen = `<ol class="stappen">
  <li><h3>Je vertelt wat je nodig hebt</h3><p>Locatie, soort opdracht en de datum die je in gedachten hebt.</p></li>
  <li><h3>Ik controleer de locatie</h3><p>Ik kijk of ik er mag vliegen, kies een moment met goed weer en stuur een offerte met een vaste prijs.</p></li>
  <li><h3>Ik vlieg</h3><p>Meestal ben ik binnen een uur klaar. Je mag er gerust bij zijn.</p></li>
  <li><h3>Je krijgt de beelden</h3><p>Bewerkt en digitaal, binnen 24 tot 48 uur na de vlucht.</p></li>
</ol>`;

const home = {
  pad: '/',
  titel: 'Dronefotografie en dakinspecties | SkyView Achterhoek',
  omschrijving: 'Dronefotografie, dakinspecties en drone-video in Aalten en de Achterhoek. Vaste prijzen vanaf €149 excl. btw, bewerkte beelden binnen 24 tot 48 uur.',
  schema: [faqSchema(vragen.slice(0, 5))],
  body: `<section class="held" data-held>
  ${beeld('watertoren-dorp-achterhoek', 'Watertoren met groen koperen dak boven een Achterhoeks dorp, gefotografeerd met een drone', { eager: true, klasse: 'held-beeld' })}
  <div class="held-tekst wrap">
    <h1>Dronefotografie en dakinspecties in de Achterhoek</h1>
    <p>Ik ben Ivo, dronepiloot uit Aalten. Ik fotografeer daken, huizen, bedrijven en landschap vanuit de lucht, voor een vaste prijs.</p>
    <p class="knoppen"><a class="knop" href="/contact/">Offerte aanvragen</a><a class="knop knop-lijn" href="/portfolio/">Bekijk het werk</a></p>
  </div>
</section>

<section class="deel wrap" id="diensten">
  <h2>Waar kan ik je mee helpen?</h2>
  <div class="kiezer" data-kiezer>
    <ul class="kiezer-lijst">${diensten.map((d, i) => `<li><a href="/${d.slug}/" data-i="${i}"${i ? '' : ' class="actief"'}>
      ${beeld(d.foto, '', { sizes: '100vw', klasse: 'kiezer-mobiel' })}
      <span class="kiezer-naam">${d.naam}</span><span class="kiezer-kort">${d.kort}</span><span class="kiezer-prijs">${excl(d.prijs)} excl. btw</span></a></li>`).join('')}</ul>
    <div class="kiezer-podium" aria-hidden="true">${diensten.map((d, i) => beeld(d.foto, '', { sizes: '50vw', klasse: i ? '' : 'actief' })).join('')}</div>
  </div>
</section>

<section class="loepdeel">
  <div class="wrap loepdeel-raster">
    <div><h2>Eén foto, elke lei op het dak</h2>
    <p>Dit is een gewone dronefoto. Beweeg de loep over het dak en je ziet welke leien los liggen.</p>
    <p>Zo werkt een dakinspectie ook: ik vlieg een paar minuten, jij bekijkt het dak daarna rustig op je scherm.</p>
    <p><a class="tekstlink" href="/dakinspectie/">Meer over dakinspecties</a></p></div>
    ${loep}
  </div>
</section>

<section class="deel wrap">
  <div class="kopregel"><h2>Gemaakt in de Achterhoek</h2><a class="tekstlink" href="/portfolio/">Bekijk alle foto's</a></div>
  ${galerij(portfolio.filter((p) => p.regio).slice(0, 5), 'galerij-home')}
</section>

<section class="deel deel-mist"><div class="wrap">
  <h2>Van aanvraag tot foto's</h2>
  ${stappen}
</div></section>

<section class="deel wrap ivo">
  <picture><source type="image/avif" srcset="/img/ivo-mengerink-480.avif 480w, /img/ivo-mengerink-900.avif 900w" sizes="(min-width: 800px) 34vw, 100vw"><img src="/img/ivo-mengerink-900.webp" width="900" height="1200" loading="lazy" alt="Ivo Mengerink, dronepiloot van SkyView Achterhoek"></picture>
  <div><h2>Je belt met degene die vliegt</h2>
  <p>Ik vlieg sinds 2022 en heb de Europese vliegbewijzen A1/A3 en A2. Mijn achtergrond is werktuigbouw. Dat helpt als ik naar een dak of gebouw kijk.</p>
  <p>Je hebt van de eerste vraag tot de laatste foto met mij te maken.</p>
  <p><a class="tekstlink" href="/over/">Lees meer over mij</a></p></div>
</section>

<section class="deel deel-nacht"><div class="wrap werkgebied-raster">
  <div><h2>Door heel de Achterhoek</h2><p>Ik vertrek vanuit Aalten. Binnen ${reis.gratisKm} kilometer rijd ik gratis, en verderop reken ik een vast bedrag per kilometer.</p><p><a class="tekstlink" href="/werkgebied/">Bekijk het werkgebied</a></p></div>
  ${kaart}
</div></section>

<section class="deel wrap vraagdeel"><div><h2>Goed om te weten</h2><p><a class="tekstlink" href="/veelgestelde-vragen/">Alle vragen en antwoorden</a></p></div>${vraaglijst(vragen.slice(0, 5))}</section>
${slot('Wat wil jij van boven zien?', 'Vertel me waar het is en wat je nodig hebt. Op werkdagen reageer ik binnen 24 uur.')}`,
};

function galerij(lijst, klasse = '') {
  return `<div class="galerij ${klasse}" data-galerij>${lijst.map((p) => { const m = beeldMaat(p.foto); return `<a class="foto ${p.vorm}" href="${grootste(p.foto)}" data-w="${m.w}" data-h="${m.h}">
    ${beeld(p.foto, p.alt, { sizes: p.vorm ? '(min-width: 800px) 60vw, 100vw' : '(min-width: 800px) 40vw, 100vw' })}
    <span class="foto-tekst"><b>${p.tekst}</b><span class="vh">, </span>${p.datum}</span></a>`; }).join('')}</div>`;
}

const dienstPagina = (d) => ({
  pad: `/${d.slug}/`, titel: d.titel, omschrijving: d.omschrijving, kruimel: d.naam,
  schema: [{ '@type': 'Service', '@id': `${SITE}/${d.slug}/#dienst`, name: d.naam, serviceType: d.naam, description: d.omschrijving, provider: { '@id': `${SITE}/#bedrijf` }, areaServed: { '@type': 'AdministrativeArea', name: 'Achterhoek' }, offers: aanbod(d), image: SITE + grootste(d.foto) }, faqSchema(d.vragen)],
  body: `${kopband({ kruimel: d.naam, h1: d.h1, intro: d.intro, foto: d.kopfoto ?? d.foto, positie: d.positie, klasse: 'kopband-dienst',
    extra: `<p class="knoppen"><a class="knop" href="/contact/?dienst=${d.slug}">Offerte aanvragen</a><a class="knop knop-lijn" href="tel:${bedrijf.tel}">Bel ${bedrijf.telTekst}</a></p>` })}
<div class="wrap feiten-rand"><dl class="feiten">
  <div><dt>Vaste prijs</dt><dd><b>${excl(d.prijs)}</b> excl. btw<small>${incl(d.prijs)} incl. btw</small></dd></div>
  <div><dt>Oplevering</dt><dd><b>24 tot 48 uur</b><small>na de vlucht, digitaal</small></dd></div>
  <div><dt>Reiskosten</dt><dd><b>Gratis</b><small>binnen ${reis.gratisKm} km van Aalten</small></dd></div>
</dl></div>
<section class="deel wrap krijgdeel">
  <div><h2>Dit krijg je</h2><ul class="krijgt">${d.krijgt.map((k) => `<li>${k}</li>`).join('')}</ul></div>
  <aside class="let-op"><h2>${d.goedOm.kop}</h2><p>${d.goedOm.tekst}</p></aside>
</section>
${proef[d.slug]()}
${d.keuze ? `<section class="deel wrap tweeluik">${d.keuze.map(([k, t]) => `<div><h2>${k}</h2><p>${t}</p></div>`).join('')}</section>` : ''}
<section class="deel deel-mist"><div class="wrap"><h2>Voor wie</h2><dl class="voorwie">${d.voorWie.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl></div></section>
<section class="deel wrap"><h2>Zo gaat het</h2>${stappen}</section>
<section class="deel deel-mist"><div class="wrap vraagdeel"><div><h2>Vragen over ${d.naam.toLowerCase()}</h2><p><a class="tekstlink" href="/veelgestelde-vragen/">Alle vragen</a></p></div>${vraaglijst(d.vragen)}</div></section>
<section class="deel wrap"><h2>Andere diensten</h2><ul class="andere">${diensten.filter((x) => x !== d).map((x) => `<li><a href="/${x.slug}/">${beeld(x.foto, '', { sizes: '(min-width: 800px) 33vw, 100vw' })}<span><b>${x.naam}</b>${x.kort}</span></a></li>`).join('')}</ul></section>
${slot('Zullen we een moment prikken?', 'Stuur het adres en de datum die je in gedachten hebt. Je krijgt een offerte met een vaste prijs.', d.slug)}`,
});

/* Per dienst een eigen proefje met echte foto's: zelf ervaren wat je krijgt. */
const proef = {
  dakinspectie: () => `<section class="loepdeel"><div class="wrap loepdeel-raster"><div><h2>Bekijk zelf hoe scherp het is</h2><p>Dit is een gewone dronefoto. Onder de loep zie je losse leien, de hoekkeper en de goot.</p></div>${loep}</div></section>`,
  vastgoedfotografie: () => `<section class="loepdeel"><div class="wrap loepdeel-raster"><div><h2>Van huis tot ligging</h2><p>Van dichtbij zie je het huis, het dak en de tuin. Ga hoger en je ziet waar het staat: de straat, het groen en de rest van het dorp.</p></div>
    <div class="stijg" data-stijg><div class="stijg-beeld"><div class="stijg-vlak">${beeld('woonwijk-winter-achterhoek', 'Een vrijstaand blok nieuwbouwwoningen, met steeds meer van het dorp eromheen in beeld', { sizes: '(min-width: 1000px) 140vw, 200vw' })}${beeld('huis-van-dichtbij', '', { sizes: '(min-width: 1000px) 62vw, 100vw', klasse: 'stijg-huis' })}</div></div>
    <button type="button" data-naar="0">Het huis</button><input id="stijg" type="range" min="0" max="100" value="0" aria-label="Van het huis naar de hele buurt"><button type="button" data-naar="100">De buurt</button></div></div></section>`,
  luchtfotografie: () => `<section class="deel deel-nacht"><div class="wrap"><div class="kopregel"><h2>Uit de Achterhoek, vanuit de lucht</h2><a class="tekstlink" href="/portfolio/">Hele portfolio</a></div>${galerij(portfolio.filter((p) => p.regio && p.foto !== 'boerenland-houtwallen-achterhoek').slice(0, 4))}</div></section>`,
  'drone-video': () => `<section class="loepdeel"><div class="wrap loepdeel-raster"><div><h2>Eén plek, drie kaders</h2><p>Een reel vraagt een ander beeld dan je website. Kies een formaat en zie wat er in het kader valt.</p>
    <div class="keuzes formaten" role="group" aria-label="Formaat">${[['16 / 9', 'Website, liggend'], ['1 / 1', 'Bericht, vierkant'], ['9 / 16', 'Reel, staand']].map(([v, t], i) => `<label><input type="radio" name="formaat" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></div>
    <div class="kader" data-kader>${beeld('vaart-zonsondergang-achterhoek', 'Vaart in de Achterhoek bij lage zon, met een uitsnede voor het gekozen videoformaat', { sizes: '(min-width: 1000px) 62vw, 100vw' })}<span class="kader-rand" aria-hidden="true"></span></div></div></section>`,
};

const portfolioPagina = {
  pad: '/portfolio/', kruimel: 'Portfolio',
  titel: 'Portfolio: dronefoto\'s uit de Achterhoek | SkyView',
  omschrijving: 'Dronefoto\'s van SkyView Achterhoek: dorpen, boerenland, watertorens en water in de Achterhoek, en landschap uit het buitenland. Alles zelf gevlogen.',
  schema: [{ '@type': 'ImageGallery', name: 'Dronefoto\'s van SkyView Achterhoek', image: portfolio.map((p) => ({ '@type': 'ImageObject', contentUrl: SITE + grootste(p.foto), name: p.tekst, description: p.alt, creator: { '@id': `${SITE}/over/#ivo` }, copyrightNotice: bedrijf.naam, creditText: 'Ivo Mengerink, SkyView Achterhoek', acquireLicensePage: `${SITE}/contact/`, license: `${SITE}/disclaimer/` })) }],
  body: `${kopband({ kruimel: 'Portfolio', h1: 'Dronefoto\'s', intro: 'Alles hier heb ik zelf gevlogen en gefotografeerd. Klik op een foto om hem groot te bekijken.', foto: 'watertoren-achterhoek', positie: '50% 35%' })}
<section class="deel wrap"><h2>In de Achterhoek</h2>${galerij(portfolio.filter((p) => p.regio))}</section>
<section class="deel deel-mist"><div class="wrap"><h2>In het buitenland</h2><p class="intro">Gemaakt op reis. Geen opdrachten, wel goed om te zien wat er kan.</p>${galerij(portfolio.filter((p) => !p.regio))}</div></section>
${slot('Zoiets van jouw plek?', 'Vertel me waar het is. Ik denk mee over de hoek en het beste moment van de dag.')}`,
};

const tarieven = {
  pad: '/tarieven/', kruimel: 'Tarieven',
  titel: 'Tarieven dronefotografie en dakinspectie | SkyView',
  omschrijving: 'Vaste prijzen voor dronefotografie in de Achterhoek: luchtfoto\'s €149, dakinspectie €169, vastgoed €199 en drone-video €249, exclusief btw.',
  schema: [{ '@type': 'OfferCatalog', name: 'Tarieven', itemListElement: diensten.map(aanbod) }],
  body: `${kopband({ kruimel: 'Tarieven', h1: 'Wat kost dronefotografie?', intro: `Je betaalt een vaste prijs per opdracht, van ${excl(149)} tot ${excl(249)} exclusief btw. Vliegen, bewerken en aanleveren zit erbij in.`, foto: 'woonwijk-winter-achterhoek' })}
<section class="wrap deel"><div class="tabelrand"><table class="prijzen"><caption class="vh">Tarieven per dienst</caption><thead><tr><th scope="col">Dienst</th><th scope="col">Wat je krijgt</th><th scope="col">Excl. btw</th><th scope="col">Incl. btw</th></tr></thead>
<tbody>${diensten.map((d) => `<tr><th scope="row"><a href="/${d.slug}/">${d.naam}</a></th><td>${d.krijgt[0]}. ${d.krijgt[1]}.</td><td data-l="Excl. btw"><b>${excl(d.prijs)}</b></td><td data-l="Incl. btw">${incl(d.prijs)}</td></tr>`).join('')}</tbody></table></div></section>
<section class="deel deel-mist"><div class="wrap"><h2>Bijkomende kosten</h2><dl class="extra">
    <div><dt>Reiskosten</dt><dd>Gratis binnen ${reis.gratisKm} km van Aalten. Daarbuiten €0,35 per km, heen en terug.</dd></div>
    <div><dt>Opstartkosten buiten ${reis.gratisKm} km</dt><dd>€${reis.opstart}, eenmalig per opdracht.</dd></div>
    <div><dt>Extra nabewerking of spoed</dt><dd>€60 per uur, altijd vooraf besproken.</dd></div>
  </dl><p class="klein">Bedragen exclusief btw.</p></div></section>
<section class="deel deel-nacht" id="reiskosten"><div class="wrap reisdeel" data-reis data-lat="${bedrijf.lat}" data-lon="${bedrijf.lon}" data-gratis="${reis.gratisKm}" data-km="${reis.perKm}" data-opstart="${reis.opstart}">
  <div><h2>Bereken je reiskosten</h2><p>Vul je adres in, of zoom in en klik je eigen huis aan. Verder weg dan de Achterhoek mag ook.</p>
  <div class="reis">
    <form novalidate><label for="reis-adres">Adres of plaats</label>
      <div class="reis-veld"><input id="reis-adres" type="text" autocomplete="off" spellcheck="false" placeholder="Bijvoorbeeld Markt 1, Doetinchem" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="reis-lijst"><button class="knop" type="submit">Bereken</button><ul id="reis-lijst" role="listbox" aria-label="Gevonden adressen" hidden></ul></div>
    </form>
    <div class="reis-uitkomst" role="status" aria-live="polite"><p>Kies een plek en je ziet direct wat de rit kost.</p></div>
    <p class="klein">De kaart en de berekening gebruiken OpenFreeMap, PDOK, Photon en OSRM. Het bedrag is een indicatie, exclusief btw.</p>
  </div></div>
  ${maakKaart(true)}
</div></section>
${slot('Weet je al wat je nodig hebt?', 'Stuur je opdracht door. Je krijgt binnen 24 uur op werkdagen een offerte.')}`,
};

const werkgebied = {
  pad: '/werkgebied/', kruimel: 'Werkgebied',
  titel: 'Werkgebied: drone in Aalten en de Achterhoek | SkyView',
  omschrijving: 'SkyView Achterhoek vliegt in Aalten, Winterswijk, Doetinchem, Groenlo, Lichtenvoorde en de rest van de Achterhoek. Geen reiskosten binnen 15 km.',
  body: `${kopband({ kruimel: 'Werkgebied', h1: 'Dronefotograaf in de hele Achterhoek', intro: `Ik vertrek vanaf de Vierde Broekdijk in Aalten. Binnen ${reis.gratisKm} kilometer over de weg betaal je geen reiskosten.`, foto: 'boerenland-houtwallen-achterhoek' })}
<section class="deel deel-nacht deel-nacht-na"><div class="wrap werkgebied-raster">${kaart}
<div><h2>Afstand per plaats</h2><p>Hemelsbreed gemeten. Voor de reiskosten telt de afstand over de weg, die <a href="/tarieven/#reiskosten">bereken je hier</a>.</p>
<ul class="plaatslijst">${kaartpunten.map((p) => `<li data-plaats="${esc(p.naam)}">${esc(p.naam)} <span>${p.km} km</span></li>`).join('')}</ul></div></div></section>
<section class="deel wrap tweeluik"><div><h2>Staat je plaats er niet bij?</h2><p>Vraag het gerust. Ook buiten de Achterhoek kom ik langs, en over de grens in Duitsland bekijk ik eerst welke regels daar gelden.</p></div>
<div><h2>Mag ik er vliegen?</h2><p>Niet overal is vliegen toegestaan. Ik controleer elke locatie voordat ik een offerte stuur, dus je betaalt nooit voor een vlucht die niet mag.</p><p><a class="tekstlink" href="/drone-regels-achterhoek/">Waar mag je vliegen in de Achterhoek?</a></p></div></section>
${slot('Waar mag ik voor je vliegen?', 'Stuur de locatie door, dan kijk ik of en wanneer het kan.')}`,
};

const faq = {
  pad: '/veelgestelde-vragen/', kruimel: 'Veelgestelde vragen',
  titel: 'Veelgestelde vragen over dronefotografie | SkyView',
  omschrijving: 'Antwoorden over vliegen met een drone in de Achterhoek: waar het mag, wat het kost, slecht weer, privacy van buren, levertijd en reiskosten.',
  schema: [faqSchema([...vragen, ...diensten.flatMap((d) => d.vragen)])],
  body: `${kopband({ kruimel: 'Veelgestelde vragen', h1: 'Veelgestelde vragen', intro: `Staat je vraag er niet bij? Bel me op <a href="tel:${bedrijf.tel}">${bedrijf.telTekst}</a>.`, foto: 'zonnestralen-boerenland-achterhoek' })}
<section class="deel wrap vraagdeel"><div><h2>Vliegen en afspraken</h2><p><a class="tekstlink" href="/drone-regels-achterhoek/">Droneregels in de Achterhoek</a></p></div>${vraaglijst(vragen)}</section>
${diensten.map((d) => `<section class="deel wrap vraagdeel deel-krap"><div><h2>${d.naam}</h2><p><a class="tekstlink" href="/${d.slug}/">Naar de pagina</a></p></div>${vraaglijst(d.vragen)}</section>`).join('\n')}
${slot('Nog een vraag?', 'Bel of stuur een bericht. Meedenken kost niets.')}`,
};

/* Uitleg met bronnen. Klopt een regel niet meer, pas dan ook `gecontroleerd` aan. */
const gecontroleerd = '2026-12-30';
const regels = {
  pad: '/drone-regels-achterhoek/', kruimel: 'Droneregels',
  titel: 'Waar mag je met een drone vliegen in de Achterhoek?',
  omschrijving: 'Droneregels voor de Achterhoek: natuurgebieden bij Winterswijk en Borculo, bebouwing, hoogte, privacy en wat je zelf kunt nakijken voor je vliegt.',
  schema: [{ '@type': 'Article', headline: 'Waar mag je met een drone vliegen in de Achterhoek?', datePublished: '2026-12-30', dateModified: gecontroleerd, inLanguage: 'nl-NL', author: { '@id': `${SITE}/over/#ivo` }, publisher: { '@id': `${SITE}/#bedrijf` }, mainEntityOfPage: `${SITE}/drone-regels-achterhoek/`, image: SITE + grootste('boerenland-houtwallen-achterhoek') }],
  body: `${kopband({ kruimel: 'Droneregels', h1: 'Waar mag je met een drone vliegen in de Achterhoek?', intro: 'Op veel plekken in de Achterhoek mag je vliegen, zolang je je aan de regels van de Open categorie houdt. De grote uitzondering is beschermde natuur, en die ligt hier vaak dichterbij dan je denkt.', foto: 'boerenland-houtwallen-achterhoek' })}
<section class="deel wrap vraagdeel"><h2>De basisregels</h2><ul class="krijgt"><li>Je vliegt niet hoger dan 120 meter boven de grond.</li><li>Je houdt de drone zelf in het zicht.</li><li>Je vliegt nooit boven een mensenmenigte.</li><li>Heeft je drone een camera, dan moet je je als eigenaar registreren. Dat geldt ook onder de 250 gram, behalve voor speelgoed.</li><li>Komt er ander vliegverkeer aan, dan land je meteen.</li></ul></section>
<section class="deel deel-nacht"><div class="wrap natuurdeel"><div><h2>Natuurgebieden in de Achterhoek</h2><p>De Achterhoek heeft vijf Natura 2000-gebieden waar dit speelt: het Korenburgerveen, Willinks Weust, Bekendelle en het Wooldse Veen rond Winterswijk, en het Stelkampsveld bij Borculo.</p><p>Wie voor de lol vliegt, mag volgens de provincie Gelderland niet in of boven die gebieden komen, en ook niet binnen 100 meter eromheen. Hetzelfde geldt voor het Gelders Natuurnetwerk en de Groene Ontwikkelingszone. Daar vallen ook stukken buitengebied onder die er niet als natuurgebied uitzien. Blijf ook weg bij rustgebieden voor ganzen en weidevogels.</p><p>In het broedseizoen, van 15 maart tot en met 15 augustus, vraagt de provincie recreatieve vliegers om minstens 50 meter hoog te vliegen en 30 meter afstand te houden van mensen en dieren.</p></div>
  ${beeld('zonnestralen-boerenland-achterhoek', 'Boerenland in de Achterhoek met zonnestralen door de wolken, gefotografeerd met een drone', { sizes: '(min-width: 961px) 45vw, 100vw' })}</div></section>
<section class="deel deel-mist"><div class="wrap regelkaarten"><div><h2>Vliegen voor een opdracht</h2><p>Voor een losse zakelijke vlucht in zo'n gebied moet de piloot gecertificeerd zijn en vooraf overleggen met de provincie. Ligt je huis, erf of bedrijf in zo'n zone, dan kan een vlucht dus meer voorbereiding vragen. Geef het adres daarom ruim van tevoren door.</p></div><div><h2>Boven een dorp of woonwijk</h2><p>Dat hangt af van het gewicht en de klasse van de drone. Met een lichte drone van minder dan 250 gram mag je dichter bij huizen vliegen dan met een zware. Voor foto's en dakinspecties gebruik ik daarom de <a href="/over/">DJI Mini 2</a>.</p></div><div><h2>De buren en hun privacy</h2><p>Een drone met camera valt onder dezelfde privacyregels als elke andere camera. Film mensen alleen als ze dat goedvinden. Bij een opdracht richt ik op jouw pand en maak ik herkenbare personen en kentekens onherkenbaar.</p></div></div></section>
<section class="deel wrap vraagdeel"><h2>Zelf een plek controleren</h2><div><p>Kijk vlak voor je vlucht op een actuele dronekaart, want tijdelijke vliegverboden komen er soms op het laatste moment bij. Kijk daarnaast bij de provincie of de plek in beschermde natuur ligt.</p>
<ul class="bronnen"><li><a href="https://www.rijksoverheid.nl/themas/verkeer-en-vervoer/drone/regels-voor-vliegen-met-drones" rel="noopener">Rijksoverheid: regels voor vliegen met drones</a></li><li><a href="https://www.gelderland.nl/vergunningen/recreatief-en-professioneel-dronegebruik" rel="noopener">Provincie Gelderland: recreatief en professioneel dronegebruik</a></li><li><a href="https://www.natura2000.nl/gebieden/gelderland" rel="noopener">Natura 2000-gebieden in Gelderland</a></li></ul></div>
<h2>Liever laten vliegen?</h2><div><p>Dan zoek ik dit voor je uit, voordat je een offerte krijgt. Bekijk ook het <a href="/werkgebied/">werkgebied</a> en de <a href="/tarieven/">tarieven</a>.</p><p class="klein">Bronnen geraadpleegd op 30 december 2026. Regels veranderen, dus de officiële bronnen gaan altijd voor.</p></div></section>
${slot('Twijfel je of het mag?', 'Stuur me het adres. Ik kijk of er gevlogen mag worden en wat daarvoor nodig is.')}`,
};

const over = {
  pad: '/over/', kruimel: 'Over Ivo',
  titel: 'Ivo Mengerink, dronepiloot in Aalten | SkyView',
  omschrijving: 'Ivo Mengerink uit Aalten vliegt sinds 2022 met drones en heeft de Europese vliegbewijzen A1/A3 en A2. Hij is de piloot achter SkyView Achterhoek.',
  schema: [{ '@type': 'ProfilePage', mainEntity: { '@type': 'Person', '@id': `${SITE}/over/#ivo`, name: 'Ivo Mengerink', jobTitle: 'Dronepiloot', image: `${SITE}/img/ivo-mengerink-900.webp`, worksFor: { '@id': `${SITE}/#bedrijf` }, sameAs: [bedrijf.linkedin], hasCredential: ['EU-vliegbewijs A1/A3', 'EU-vliegbewijs A2'].map((n) => ({ '@type': 'EducationalOccupationalCredential', name: n })) } }],
  body: `<section class="over-kop"><div class="wrap ivo ivo-groot">
  <picture><source type="image/avif" srcset="/img/ivo-mengerink-480.avif 480w, /img/ivo-mengerink-900.avif 900w" sizes="(min-width: 800px) 40vw, 100vw"><img src="/img/ivo-mengerink-900.webp" width="900" height="1200" fetchpriority="high" alt="Ivo Mengerink, dronepiloot van SkyView Achterhoek"></picture>
  <div><nav class="kruimel" aria-label="Kruimelpad"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Over Ivo</span></nav><h1>Ik ben Ivo Mengerink</h1><p class="intro">Dronepiloot uit Aalten en de persoon achter SkyView Achterhoek.</p>
  <p>Sinds 2022 vlieg ik met een eigen drone, eerst als hobby en vooral om te fotograferen. In 2025 haalde ik de Europese vliegbewijzen A1/A3 en A2, zodat ik ook opdrachten kan vliegen. SkyView Achterhoek is daar het vervolg op.</p>
  <p>Ik kom uit de werktuigbouw en werk daarnaast als engineer bij mijn eigen bedrijf, <a href="https://imetech.nl" rel="noopener">IMeTech Engineering</a>. Ik ben gewend om precies te kijken, en dat doe ik vanuit de lucht ook.</p>
  <p>Bel je, dan krijg je mij. Ik vlieg zelf, ik bewerk de foto's zelf en ik lever ze zelf aan.</p>
  <p class="knoppen"><a class="knop" href="/contact/">Neem contact op</a><a class="tekstlink" href="${bedrijf.linkedin}" rel="noopener">Ivo op LinkedIn</a></p></div>
</div></section>
<section class="deel deel-mist"><div class="wrap"><h2>Waar ik mee vlieg</h2><div class="drones">
<article>${beeld('dji-mini-2', 'DJI Mini 2 in de lucht boven een grasveld', { sizes: '(min-width: 961px) 45vw, 100vw' })}<div><h3>DJI Mini 2</h3><p>Voor foto's en dakinspecties. Hij weegt minder dan 250 gram en is stil, en mag daardoor dichter bij bebouwing vliegen dan zwaardere drones.</p><p class="fotobron">Foto: <a href="https://commons.wikimedia.org/wiki/File:DJI_Mini_2_in_flight.jpg" rel="noopener">Robert Myers</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/au/" rel="noopener">CC BY-SA 3.0 AU</a>, bijgesneden</p></div></article>
<article>${beeld('dji-neo-2', 'DJI Neo 2 van voren in de lucht, met de camera en sensoren zichtbaar', { sizes: '(min-width: 961px) 45vw, 100vw' })}<div><h3>DJI Neo 2</h3><p>Voor video. Hij kan een persoon of voertuig volgen en maakt vloeiende beelden van dichtbij.</p><p class="fotobron">Foto: <a href="https://commons.wikimedia.org/wiki/File:DJI_NEO_2_in_flight.jpg" rel="noopener">BAVhah</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a>, bijgesneden</p></div></article></div></div></section>
${slot('Kennismaken?', 'Bel me of stuur een bericht. Op werkdagen reageer ik binnen 24 uur.')}`,
};

const contact = {
  pad: '/contact/', kruimel: 'Contact',
  titel: 'Offerte aanvragen voor dronefoto\'s | SkyView Achterhoek',
  omschrijving: 'Vraag een offerte aan voor dronefotografie, een dakinspectie of drone-video in de Achterhoek. Op werkdagen reactie binnen 24 uur.',
  schema: [{ '@type': 'ContactPage', url: `${SITE}/contact/` }],
  body: `${kopband({ kruimel: 'Contact', h1: 'Offerte aanvragen', intro: 'Vertel kort wat je nodig hebt. Op werkdagen reageer ik binnen 24 uur.', foto: 'watertoren-dorp-achterhoek', positie: '50% 42%' })}
<section class="wrap contact deel">
  <address class="contactwegen">
    <a href="tel:${bedrijf.tel}">${icoon('bel')}<span><b>Bellen</b>${bedrijf.telTekst}</span></a>
    <a href="mailto:${bedrijf.mail}">${icoon('mail')}<span><b>Mailen</b>${bedrijf.mail}</span></a>
    <a href="https://www.google.com/maps/search/?api=1&amp;query=Vierde+Broekdijk+1%2C+7122+JD+Aalten" rel="noopener">${icoon('plek')}<span><b>Bezoek op afspraak</b>${bedrijf.straat}<br>${bedrijf.postcode} ${bedrijf.plaats}</span></a>
  </address>
  <form class="formulier" data-formulier action="https://api.web3forms.com/submit" method="post">
    <input type="hidden" name="access_key" value="${WEB3FORMS}"><input type="hidden" name="subject" value="Offerteaanvraag via skyviewachterhoek.nl"><input type="hidden" name="from_name" value="Website SkyView Achterhoek">
    <input class="vh" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <fieldset><legend>Waar gaat het om?</legend><div class="keuzes">${[...diensten.map((d) => [d.slug, d.naam]), ['anders', 'Iets anders']].map(([v, n]) => `<label><input type="radio" name="dienst" value="${n}" data-slug="${v}" required><span>${n}</span></label>`).join('')}</div></fieldset>
    <div class="veld-breed veld plekveld" data-reis data-lat="${bedrijf.lat}" data-lon="${bedrijf.lon}" data-gratis="${reis.gratisKm}" data-km="${reis.perKm}" data-opstart="${reis.opstart}"><label for="f-locatie">Adres of plaats van de opdracht</label>
      <div class="reis-veld"><input id="f-locatie" name="locatie" required type="text" autocomplete="off" spellcheck="false" placeholder="Bijvoorbeeld Markt 1, Doetinchem" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="reis-lijst"><ul id="reis-lijst" role="listbox" aria-label="Gevonden adressen" hidden></ul></div>
      <p class="klein">Of klik de plek aan op de kaart. Zoom in tot je het huis ziet.</p>
      ${maakKaart(true)}
      <div class="reis-uitkomst" role="status" aria-live="polite"><p>Kies je een plek, dan zie je meteen de reiskosten.</p></div>
      <input type="hidden" name="kaartlink"><input type="hidden" name="reiskosten_indicatie">
    </div>
    <div class="veld"><label for="f-datum">Gewenste datum <small>(mag leeg)</small></label><input id="f-datum" name="gewenste_datum" type="date"></div>
    <div class="veld veld-breed"><label for="f-bericht">Wat wil je laten vastleggen?</label><textarea id="f-bericht" name="message" rows="5" required></textarea></div>
    <div class="veld"><label for="f-naam">Naam</label><input id="f-naam" name="name" type="text" autocomplete="name" required></div>
    <div class="veld"><label for="f-mail">E-mailadres</label><input id="f-mail" name="email" type="email" autocomplete="email" required></div>
    <div class="veld"><label for="f-tel">Telefoonnummer <small>(mag leeg)</small></label><input id="f-tel" name="phone" type="tel" autocomplete="tel"></div>
    <div class="veld-breed"><button class="knop" type="submit">Aanvraag versturen</button><p class="formulier-melding" role="status" aria-live="polite"></p><p class="klein">Ik gebruik je gegevens alleen om te reageren. Lees de <a href="/privacyverklaring/">privacyverklaring</a>.</p></div>
  </form>
</section>
<section class="deel deel-mist"><div class="wrap vestiging"><div><h2>Hier vertrek ik</h2><p>${bedrijf.straat}<br>${bedrijf.postcode} ${bedrijf.plaats}</p><p>Ik kom naar jou toe, dus langskomen hoeft niet. Wil je toch even overleggen, dan kan dat op afspraak.</p>
  <p class="knoppen"><a class="knop" href="https://www.google.com/maps/dir/?api=1&amp;destination=Vierde+Broekdijk+1%2C+7122+JD+Aalten" rel="noopener">Plan je route</a><a class="tekstlink" href="/werkgebied/">Bekijk het werkgebied</a></p></div>
  <div class="vestigingkaart" data-vestiging data-js="/js/kaart.js?v=${versie('js/kaart.js')}" data-lat="${bedrijf.lat}" data-lon="${bedrijf.lon}"></div>
</div></section>`,
};

/* Elke kop links met de tekst ernaast, zodat een brede pagina niet half leeg blijft. De inleiding gaat naar de kopband. */
const juridisch = (pad, naam, omschrijving, inhoud) => ({ pad, kruimel: naam, titel: `${naam} | SkyView Achterhoek`, omschrijving, body: `${kopband({ kruimel: naam, h1: naam, intro: inhoud.match(/<p class="intro">(.*?)<\/p>/s)?.[1] })}<article class="wrap juridisch">${inhoud.replace(/<p class="intro">.*?<\/p>/s, '').trim().split(/(?=<h2>)/).map((d) => `<section>${d.trim().replace('</h2>', '</h2><div>')}</div></section>`).join('')}</article>` });
const gegevens = `<h2>Contact</h2><p>SkyView Achterhoek, handelsnaam van ${bedrijf.juridisch}<br>${bedrijf.straat}, ${bedrijf.postcode} ${bedrijf.plaats}<br>KvK ${bedrijf.kvk}, btw ${bedrijf.btw}<br><a href="mailto:${bedrijf.mail}">${bedrijf.mail}</a>, <a href="tel:${bedrijf.tel}">${bedrijf.telTekst}</a></p>`;

const privacy = juridisch('/privacyverklaring/', 'Privacyverklaring', 'Welke gegevens SkyView Achterhoek verwerkt, waarom, hoe lang en welke rechten je hebt.', `
<p class="intro">Deze verklaring geldt voor SkyView Achterhoek, een handelsnaam van ${bedrijf.juridisch}.</p>
<h2>Welke gegevens</h2><ul><li>Naam, e-mailadres en telefoonnummer als je contact opneemt.</li><li>De inhoud van je bericht en de locatie van de opdracht.</li><li>Gegevens die nodig zijn voor de offerte, uitvoering en factuur.</li><li>Beelden die ik tijdens een opdracht maak. Herkenbare personen en kentekens vermijd ik of maak ik onherkenbaar.</li></ul>
<h2>Waarvoor en op welke grondslag</h2><ul><li>Je aanvraag beantwoorden en de opdracht uitvoeren: uitvoering van een overeenkomst.</li><li>Administratie bijhouden: wettelijke verplichting.</li><li>De website veilig laten werken: gerechtvaardigd belang.</li></ul>
<h2>Cookies en bezoekersanalyse</h2>${umami ? '<p>Deze website plaatst geen cookies. Ik tel bezoeken met Umami op een eigen server. Daarbij worden geen cookies gebruikt en ben je niet over meerdere dagen te volgen.</p>' : '<p>Deze website plaatst geen cookies en gebruikt geen bezoekersanalyse.</p>'}
<h2>Diensten van derden</h2><ul><li>Het contactformulier wordt verwerkt door Web3Forms en komt daarna per e-mail bij mij binnen.</li><li>De kaart bij de reiskosten en op de contactpagina komt van OpenFreeMap (gegevens van OpenStreetMap). De luchtfoto komt van PDOK, een dienst van de Nederlandse overheid. Komt de kaart in beeld of zet je de luchtfoto aan, dan ontvangt die dienst je IP-adres en welk stuk kaart je bekijkt. Dat is technisch nodig om de kaart te tonen.</li><li>Een adres zoeken of een plek aanklikken gaat via Photon (Komoot), de afstand via OSRM. Wat je invult of aanklikt gaat alleen naar die diensten als je ze gebruikt. De gekozen plek blijft in je browser staan tot je het tabblad sluit, zodat het offerteformulier hem kan overnemen. Verstuur je het formulier, dan krijg ik de plek mee.</li><li>Lettertypen en afbeeldingen komen van de website zelf.</li></ul><p>Ik verkoop je gegevens niet.</p>
<h2>Bewaartermijn</h2><p>Ik bewaar gegevens niet langer dan nodig is voor het doel, tenzij de wet een langere termijn voorschrijft.</p>
<h2>Je rechten</h2><p>Je mag je gegevens inzien, laten corrigeren, laten verwijderen, laten beperken of overdragen. Stuur een bericht naar <a href="mailto:${bedrijf.mail}">${bedrijf.mail}</a>. Ik reageer binnen vier weken. Kom je er met mij niet uit, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.</p>${gegevens}`);

const voorwaarden = juridisch('/algemene-voorwaarden/', 'Algemene voorwaarden', 'De algemene voorwaarden van IMeTech Engineering, van toepassing op alle opdrachten van SkyView Achterhoek.', `
<p class="intro">Op alle opdrachten van SkyView Achterhoek gelden de algemene voorwaarden van ${bedrijf.juridisch}. Ze gelden vanaf het moment dat je een offerte aanvaardt of een opdracht bevestigt.</p>
<h2>Volledige tekst</h2><p><a class="tekstlink" href="/files/algemene-voorwaarden-2025.pdf">Algemene voorwaarden 2025 (pdf)</a></p><p><a class="tekstlink" href="/files/terms-and-conditions-2025.pdf" hreflang="en">Terms and conditions 2025 (pdf, Engels)</a></p>${gegevens}`);

const disclaimer = juridisch('/disclaimer/', 'Disclaimer', 'Over de informatie en het beeldmateriaal op de website van SkyView Achterhoek.', `
<h2>Informatie op deze website</h2><p>Ik houd de informatie zo goed mogelijk actueel, maar je kunt er geen rechten aan ontlenen. Levertijden en specificaties zijn indicatief. De prijs in je offerte is leidend.</p>
<h2>Offertes</h2><p>Offertes zijn vrijblijvend, tenzij we iets anders afspreken. Een opdracht komt tot stand na schriftelijke bevestiging.</p>
<h2>Beeldmateriaal</h2><p>Alle foto's die vanuit de lucht zijn genomen heb ik zelf gemaakt. De twee foto's van de drones zelf, op de pagina Over Ivo, zijn van andere makers; hun naam en licentie staan erbij. Foto's van buiten de Achterhoek staan apart in het portfolio. Overnemen mag alleen met toestemming. De kaart van het werkgebied gebruikt gemeentegrenzen van CBS en Kadaster (CC BY 4.0) en landsgrenzen van Natural Earth. De inzoombare kaart gebruikt OpenStreetMap via OpenFreeMap en OpenMapTiles, en luchtfoto's van Beeldmateriaal.nl via PDOK (CC BY 4.0).</p>
<h2>Vliegen volgens de regels</h2><p>Ik vlieg volgens de Europese droneregels in de Open categorie, met de vliegbewijzen A1/A3 en A2. Per opdracht controleer ik vooraf of er op de locatie beperkingen gelden.</p>
<h2>Volledige tekst</h2><p><a class="tekstlink" href="/files/disclaimer-2025.pdf">Disclaimer 2025 (pdf)</a></p>${gegevens}`);

const nietGevonden = { pad: '/404.html', noindex: true, titel: 'Pagina niet gevonden | SkyView Achterhoek', omschrijving: 'Deze pagina bestaat niet.', body: `${kopband({ kruimel: 'Niet gevonden', h1: 'Deze pagina is niet gevonden', intro: 'Misschien is het adres verkeerd getypt.', foto: 'zonnestralen-boerenland-achterhoek', klasse: 'kopband-hoog', extra: '<p class="knoppen"><a class="knop" href="/">Naar de homepage</a><a class="knop knop-lijn" href="/contact/">Contact</a></p>' })}` };

export const paginas = [home, ...diensten.map(dienstPagina), portfolioPagina, tarieven, werkgebied, regels, faq, over, contact, privacy, voorwaarden, disclaimer, nietGevonden];
