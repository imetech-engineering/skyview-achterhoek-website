import { SITE, WEB3FORMS, bedrijf, diensten, vragen, portfolio, plaatsen, reis, umami, excl, incl } from './gegevens.mjs';
import { beeld, grootste, beeldMaat, esc, aanbod, faqSchema } from './layout.mjs';

const vraaglijst = (l) => `<div class="vragen">${l.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

const slot = (kop, tekst, dienst = '') => `<section class="slot">
  ${beeld('boerenland-houtwallen-achterhoek', '', { klasse: 'slot-beeld' })}
  <div class="wrap slot-tekst"><h2>${kop}</h2><p>${tekst}</p>
  <p class="knoppen"><a class="knop knop-licht" href="/contact/${dienst ? `?dienst=${dienst}` : ''}">Offerte aanvragen</a><a class="knop knop-lijn" href="tel:${bedrijf.tel}">Bel ${bedrijf.telTekst}</a></p></div>
</section>`;

const prijsregel = (d) => `<b>${excl(d.prijs)}</b> excl. btw <span>${incl(d.prijs)} incl. btw</span>`;

/* Loep: een echte dronefoto op volle resolutie, te verkennen met muis, vinger of pijltjes. */
const loep = `<figure class="loep" data-loep="/img/boerderij-loep-4000.webp" tabindex="0" role="group" aria-label="Dronefoto met loep. Beweeg de muis, sleep of gebruik de pijltjestoetsen.">
  ${beeld('boerderij-leien-dak', 'Boerderij met een groot leien dak, schuin van boven gefotografeerd met een drone', { sizes: '(min-width: 1000px) 62vw, 100vw' })}
  <span class="loep-glas" aria-hidden="true"></span>
</figure>`;

/* Kaart van het werkgebied: posities uit coordinaten, afstanden hemelsbreed. */
const rad = Math.PI / 180;
const kaartpunten = plaatsen.map(([naam, lat, lon]) => {
  const y = (lat - bedrijf.lat) * 111.2;
  const x = (lon - bedrijf.lon) * 111.32 * Math.cos(bedrijf.lat * rad);
  return { naam, x, y: -y, km: Math.round(Math.hypot(x, y)) };
}).sort((a, b) => a.km - b.km);
const kaart = (() => {
  const s = 14, ox = 420, oy = 440;
  const links = ['Doetinchem', 'Terborg', 'Ulft', 'Winterswijk', 'Vorden', 'Zutphen', "'s-Heerenberg", 'Zelhem', 'Borculo'];
  return `<div class="kaart" data-kaart>
  <svg viewBox="-70 0 740 600" role="img" aria-label="Kaart van het werkgebied rond Aalten, met een cirkel van 15 kilometer">
    <circle class="ring" cx="${ox}" cy="${oy}" r="${30 * s}"/><circle class="ring ring-gratis" cx="${ox}" cy="${oy}" r="${15 * s}"/>
    <text class="ringtekst" x="${ox - 15 * s * .62 + 12}" y="${oy - 15 * s * .78 + 12}">15 km</text><text class="ringtekst" x="${ox - 30 * s * .62 + 14}" y="${oy - 30 * s * .78 + 14}">30 km</text>
    <line class="route" x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy}"/>
    ${kaartpunten.map((p) => { const X = (ox + p.x * s).toFixed(0), Y = (oy + p.y * s).toFixed(0), l = links.includes(p.naam);
      return `<g class="plaats" data-km="${p.km}" data-naam="${esc(p.naam)}" data-x="${X}" data-y="${Y}"><circle class="raak" cx="${X}" cy="${Y}" r="20"/><circle class="stip" cx="${X}" cy="${Y}" r="5"/><text x="${+X + (l ? -11 : 11)}" y="${+Y + 5}"${l ? ' text-anchor="end"' : ''}>${esc(p.naam)}</text></g>`; }).join('\n    ')}
    <circle class="basis" cx="${ox}" cy="${oy}" r="8"/>
  </svg>
  <p class="kaart-uitleg" aria-live="polite">Wijs een plaats aan voor de afstand vanaf mijn vertrekpunt in Aalten.</p>
</div>`;
})();

const stappen = `<ol class="stappen">
  <li><h3>Je vertelt wat je nodig hebt</h3><p>Locatie, soort opdracht en de datum die je in gedachten hebt.</p></li>
  <li><h3>Ik controleer de locatie</h3><p>Ik kijk of ik er mag vliegen, kies een moment met goed weer en stuur een offerte met een vaste prijs.</p></li>
  <li><h3>Ik vlieg</h3><p>Meestal ben ik binnen een uur klaar. Je mag er gerust bij zijn.</p></li>
  <li><h3>Je krijgt de beelden</h3><p>Bewerkt en digitaal, binnen 24 tot 48 uur na de vlucht.</p></li>
</ol>`;

const home = {
  pad: '/', donker: true,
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

<section class="deel deel-koper"><div class="wrap werkgebied-raster">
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
  body: `<section class="wrap dienstkop">
  <div><h1>${d.h1}</h1><p class="intro">${d.intro}</p>
  <p class="prijs">${prijsregel(d)}</p>
  <p class="knoppen"><a class="knop" href="/contact/?dienst=${d.slug}">Offerte aanvragen</a></p></div>
  <figure>${beeld(d.foto, d.fotoAlt, { eager: true, sizes: '(min-width: 900px) 55vw, 100vw' })}<figcaption>${d.fotoTekst}</figcaption></figure>
</section>
${d.slug === 'dakinspectie' ? `<section class="loepdeel"><div class="wrap loepdeel-raster"><div><h2>Bekijk zelf hoe scherp het is</h2><p>Beweeg de loep over deze dronefoto. Je ziet losse leien, de hoekkeper en de goot.</p></div>${loep}</div></section>` : ''}
<section class="deel wrap tweeluik">
  <div><h2>Dit krijg je</h2><ul class="krijgt">${d.krijgt.map((k) => `<li>${k}</li>`).join('')}</ul></div>
  <div><h2>${d.goedOm.kop}</h2><p>${d.goedOm.tekst}</p></div>
</section>
<section class="deel deel-mist"><div class="wrap"><h2>Voor wie</h2><dl class="voorwie">${d.voorWie.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl></div></section>
<section class="deel wrap"><h2>Zo gaat het</h2>${stappen}</section>
<section class="deel wrap vraagdeel"><div><h2>Vragen over ${d.naam.toLowerCase()}</h2></div>${vraaglijst(d.vragen)}</section>
<section class="deel wrap andere"><h2>Andere diensten</h2><ul>${diensten.filter((x) => x !== d).map((x) => `<li><a href="/${x.slug}/"><b>${x.naam}</b> ${x.kort}</a></li>`).join('')}</ul></section>
${slot('Zullen we een moment prikken?', 'Stuur het adres en de datum die je in gedachten hebt. Je krijgt een offerte met een vaste prijs.', d.slug)}`,
});

const portfolioPagina = {
  pad: '/portfolio/', kruimel: 'Portfolio',
  titel: 'Portfolio: dronefoto\'s uit de Achterhoek | SkyView',
  omschrijving: 'Dronefoto\'s van SkyView Achterhoek: dorpen, boerenland, watertorens en water in de Achterhoek, en landschap uit het buitenland. Alles zelf gevlogen.',
  schema: [{ '@type': 'ImageGallery', name: 'Dronefoto\'s van SkyView Achterhoek', image: portfolio.map((p) => ({ '@type': 'ImageObject', contentUrl: SITE + grootste(p.foto), name: p.tekst, description: p.alt, creator: { '@id': `${SITE}/over/#ivo` }, copyrightNotice: bedrijf.naam, creditText: 'Ivo Mengerink, SkyView Achterhoek', acquireLicensePage: `${SITE}/contact/`, license: `${SITE}/disclaimer/` })) }],
  body: `<section class="wrap paginakop"><h1>Dronefoto's</h1><p class="intro">Alles hier heb ik zelf gevlogen en gefotografeerd. Klik op een foto om hem groot te bekijken.</p></section>
<section class="deel wrap deel-krap"><h2>In de Achterhoek</h2>${galerij(portfolio.filter((p) => p.regio))}</section>
<section class="deel wrap"><h2>In het buitenland</h2><p class="intro">Gemaakt op reis. Geen opdrachten, wel goed om te zien wat er kan.</p>${galerij(portfolio.filter((p) => !p.regio))}</section>
${slot('Zoiets van jouw plek?', 'Vertel me waar het is. Ik denk mee over de hoek en het beste moment van de dag.')}`,
};

const tarieven = {
  pad: '/tarieven/', kruimel: 'Tarieven',
  titel: 'Tarieven dronefotografie en dakinspectie | SkyView',
  omschrijving: 'Vaste prijzen voor dronefotografie in de Achterhoek: luchtfoto\'s €149, dakinspectie €169, vastgoed €199 en drone-video €249, exclusief btw.',
  schema: [{ '@type': 'OfferCatalog', name: 'Tarieven', itemListElement: diensten.map(aanbod) }],
  body: `<section class="wrap paginakop"><h1>Wat kost dronefotografie?</h1><p class="intro">Je betaalt een vaste prijs per opdracht, van ${excl(149)} tot ${excl(249)} exclusief btw. Vliegen, bewerken en aanleveren zit erbij in.</p></section>
<section class="wrap deel-krap"><div class="tabelrand"><table class="prijzen"><caption class="vh">Tarieven per dienst</caption><thead><tr><th scope="col">Dienst</th><th scope="col">Wat je krijgt</th><th scope="col">Excl. btw</th><th scope="col">Incl. btw</th></tr></thead>
<tbody>${diensten.map((d) => `<tr><th scope="row"><a href="/${d.slug}/">${d.naam}</a></th><td>${d.krijgt[0]}. ${d.krijgt[1]}.</td><td data-l="Excl. btw"><b>${excl(d.prijs)}</b></td><td data-l="Incl. btw">${incl(d.prijs)}</td></tr>`).join('')}</tbody></table></div></section>
<section class="deel wrap tweeluik">
  <div><h2>Bijkomende kosten</h2><dl class="extra">
    <div><dt>Reiskosten</dt><dd>Gratis binnen ${reis.gratisKm} km van Aalten. Daarbuiten €0,35 per km, heen en terug.</dd></div>
    <div><dt>Opstart buiten ${reis.gratisKm} km</dt><dd>€${reis.opstart}, eenmalig per opdracht.</dd></div>
    <div><dt>Extra nabewerking of spoed</dt><dd>€60 per uur, altijd vooraf besproken.</dd></div>
  </dl><p>Bedragen exclusief btw.</p></div>
  <div class="reis" data-reis data-lat="${bedrijf.lat}" data-lon="${bedrijf.lon}" data-gratis="${reis.gratisKm}" data-km="${reis.perKm}" data-opstart="${reis.opstart}">
    <h2>Bereken je reiskosten</h2>
    <form novalidate><label for="reis-adres">Adres of plaats</label>
      <div class="reis-veld"><input id="reis-adres" type="text" autocomplete="off" spellcheck="false" placeholder="Bijvoorbeeld Markt 1, Doetinchem" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="reis-lijst"><button class="knop" type="submit">Bereken</button><ul id="reis-lijst" role="listbox" aria-label="Gevonden adressen" hidden></ul></div>
    </form>
    <div class="reis-uitkomst" role="status" aria-live="polite"><p>Vul een plaats in en je ziet direct wat de rit kost.</p></div>
    <p class="klein">Je invoer gaat naar OpenStreetMap-diensten (Photon en OSRM) om de afstand te berekenen. Het bedrag is een indicatie, exclusief btw.</p>
  </div>
</section>
${slot('Weet je al wat je nodig hebt?', 'Stuur je opdracht door. Je krijgt binnen 24 uur op werkdagen een offerte.')}`,
};

const werkgebied = {
  pad: '/werkgebied/', kruimel: 'Werkgebied',
  titel: 'Werkgebied: drone in Aalten en de Achterhoek | SkyView',
  omschrijving: 'SkyView Achterhoek vliegt in Aalten, Winterswijk, Doetinchem, Groenlo, Lichtenvoorde en de rest van de Achterhoek. Geen reiskosten binnen 15 km.',
  body: `<section class="wrap paginakop"><h1>Dronefotograaf in de hele Achterhoek</h1><p class="intro">Ik vertrek vanaf de Vierde Broekdijk in Aalten. Binnen ${reis.gratisKm} kilometer over de weg betaal je geen reiskosten.</p></section>
<section class="deel-koper deel"><div class="wrap werkgebied-raster">${kaart}
<div><h2>Afstand per plaats</h2><p>Hemelsbreed gemeten. Voor de reiskosten telt de afstand over de weg, die <a href="/tarieven/">bereken je hier</a>.</p>
<ul class="plaatslijst">${kaartpunten.map((p) => `<li>${esc(p.naam)} <span>${p.km} km</span></li>`).join('')}</ul></div></div></section>
<section class="deel wrap tweeluik"><div><h2>Staat je plaats er niet bij?</h2><p>Vraag het gerust. Ook buiten de Achterhoek kom ik langs, en over de grens in Duitsland bekijk ik eerst welke regels daar gelden.</p></div>
<div><h2>Mag ik er vliegen?</h2><p>Niet overal is vliegen toegestaan. Ik controleer elke locatie voordat ik een offerte stuur, dus je betaalt nooit voor een vlucht die niet mag.</p></div></section>
${slot('Waar mag ik voor je vliegen?', 'Stuur de locatie door, dan kijk ik of en wanneer het kan.')}`,
};

const faq = {
  pad: '/veelgestelde-vragen/', kruimel: 'Veelgestelde vragen',
  titel: 'Veelgestelde vragen over dronefotografie | SkyView',
  omschrijving: 'Antwoorden over vliegen met een drone in de Achterhoek: waar het mag, wat het kost, slecht weer, privacy van buren, levertijd en reiskosten.',
  schema: [faqSchema([...vragen, ...diensten.flatMap((d) => d.vragen)])],
  body: `<section class="wrap paginakop"><h1>Veelgestelde vragen</h1><p class="intro">Staat je vraag er niet bij? Bel me op <a href="tel:${bedrijf.tel}">${bedrijf.telTekst}</a>.</p></section>
<section class="deel wrap vraagdeel deel-krap"><div><h2>Vliegen en afspraken</h2></div>${vraaglijst(vragen)}</section>
${diensten.map((d) => `<section class="deel wrap vraagdeel deel-krap"><div><h2>${d.naam}</h2><p><a class="tekstlink" href="/${d.slug}/">Naar de pagina</a></p></div>${vraaglijst(d.vragen)}</section>`).join('\n')}
${slot('Nog een vraag?', 'Bel of stuur een bericht. Meedenken kost niets.')}`,
};

const over = {
  pad: '/over/', kruimel: 'Over Ivo',
  titel: 'Ivo Mengerink, dronepiloot in Aalten | SkyView',
  omschrijving: 'Ivo Mengerink uit Aalten vliegt sinds 2022 met drones en heeft de Europese vliegbewijzen A1/A3 en A2. Hij is de piloot achter SkyView Achterhoek.',
  schema: [{ '@type': 'ProfilePage', mainEntity: { '@type': 'Person', '@id': `${SITE}/over/#ivo`, name: 'Ivo Mengerink', jobTitle: 'Dronepiloot', image: `${SITE}/img/ivo-mengerink-900.webp`, worksFor: { '@id': `${SITE}/#bedrijf` }, sameAs: [bedrijf.linkedin], hasCredential: ['EU-vliegbewijs A1/A3', 'EU-vliegbewijs A2'].map((n) => ({ '@type': 'EducationalOccupationalCredential', name: n })) } }],
  body: `<section class="wrap ivo ivo-groot">
  <picture><source type="image/avif" srcset="/img/ivo-mengerink-480.avif 480w, /img/ivo-mengerink-900.avif 900w" sizes="(min-width: 800px) 40vw, 100vw"><img src="/img/ivo-mengerink-900.webp" width="900" height="1200" fetchpriority="high" alt="Ivo Mengerink, dronepiloot van SkyView Achterhoek"></picture>
  <div><h1>Ik ben Ivo Mengerink</h1><p class="intro">Dronepiloot uit Aalten en de persoon achter SkyView Achterhoek.</p>
  <p>Sinds 2022 vlieg ik met een eigen drone, eerst als hobby en vooral om te fotograferen. In 2025 haalde ik de Europese vliegbewijzen A1/A3 en A2, zodat ik ook opdrachten kan vliegen. SkyView Achterhoek is daar het vervolg op.</p>
  <p>Ik kom uit de werktuigbouw en werk daarnaast als engineer bij mijn eigen bedrijf, <a href="https://imetech.nl" rel="noopener">IMeTech Engineering</a>. Ik ben gewend om precies te kijken, en dat doe ik vanuit de lucht ook.</p>
  <p>Bel je, dan krijg je mij. Ik vlieg zelf, ik bewerk de foto's zelf en ik lever ze zelf aan.</p>
  <p class="knoppen"><a class="knop" href="/contact/">Neem contact op</a><a class="tekstlink" href="${bedrijf.linkedin}" rel="noopener">Ivo op LinkedIn</a></p></div>
</section>
<section class="deel deel-mist"><div class="wrap"><h2>Waar ik mee vlieg</h2><dl class="voorwie voorwie-2">
<div><dt>DJI Mini 2</dt><dd>Voor foto's en dakinspecties. Hij weegt minder dan 250 gram en is stil, en mag daardoor dichter bij bebouwing vliegen dan zwaardere drones.</dd></div>
<div><dt>DJI Neo 2</dt><dd>Voor video. Hij kan een persoon of voertuig volgen en maakt vloeiende beelden van dichtbij.</dd></div></dl></div></section>
${slot('Kennismaken?', 'Bel me of stuur een bericht. Op werkdagen reageer ik binnen 24 uur.')}`,
};

const contact = {
  pad: '/contact/', kruimel: 'Contact',
  titel: 'Offerte aanvragen voor dronefoto\'s | SkyView Achterhoek',
  omschrijving: 'Vraag een offerte aan voor dronefotografie, een dakinspectie of drone-video in de Achterhoek. Op werkdagen reactie binnen 24 uur.',
  schema: [{ '@type': 'ContactPage', url: `${SITE}/contact/` }],
  body: `<section class="wrap contact">
  <div><h1>Offerte aanvragen</h1><p class="intro">Vertel kort wat je nodig hebt. Op werkdagen reageer ik binnen 24 uur.</p>
  <address>
    <p><b>Bellen</b><br><a href="tel:${bedrijf.tel}">${bedrijf.telTekst}</a></p>
    <p><b>Mailen</b><br><a href="mailto:${bedrijf.mail}">${bedrijf.mail}</a></p>
    <p><b>Bezoek op afspraak</b><br>${bedrijf.straat}<br>${bedrijf.postcode} ${bedrijf.plaats}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=Vierde+Broekdijk+1%2C+7122+JD+Aalten" rel="noopener">Open in Google Maps</a></p>
  </address></div>
  <form class="formulier" data-formulier action="https://api.web3forms.com/submit" method="post">
    <input type="hidden" name="access_key" value="${WEB3FORMS}"><input type="hidden" name="subject" value="Offerteaanvraag via skyviewachterhoek.nl"><input type="hidden" name="from_name" value="Website SkyView Achterhoek">
    <input class="vh" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <fieldset><legend>Waar gaat het om?</legend><div class="keuzes">${[...diensten.map((d) => [d.slug, d.naam]), ['anders', 'Iets anders']].map(([v, n]) => `<label><input type="radio" name="dienst" value="${n}" data-slug="${v}" required><span>${n}</span></label>`).join('')}</div></fieldset>
    <div class="veld"><label for="f-locatie">Adres of plaats van de opdracht</label><input id="f-locatie" name="locatie" type="text" required></div>
    <div class="veld"><label for="f-datum">Gewenste datum <small>(mag leeg)</small></label><input id="f-datum" name="gewenste_datum" type="date"></div>
    <div class="veld veld-breed"><label for="f-bericht">Wat wil je laten vastleggen?</label><textarea id="f-bericht" name="message" rows="5" required></textarea></div>
    <div class="veld"><label for="f-naam">Naam</label><input id="f-naam" name="name" type="text" autocomplete="name" required></div>
    <div class="veld"><label for="f-mail">E-mailadres</label><input id="f-mail" name="email" type="email" autocomplete="email" required></div>
    <div class="veld"><label for="f-tel">Telefoonnummer <small>(mag leeg)</small></label><input id="f-tel" name="phone" type="tel" autocomplete="tel"></div>
    <div class="veld-breed"><button class="knop" type="submit">Aanvraag versturen</button><p class="formulier-melding" role="status" aria-live="polite"></p><p class="klein">Ik gebruik je gegevens alleen om te reageren. Lees de <a href="/privacyverklaring/">privacyverklaring</a>.</p></div>
  </form>
</section>`,
};

const juridisch = (pad, naam, omschrijving, inhoud) => ({ pad, kruimel: naam, titel: `${naam} | SkyView Achterhoek`, omschrijving, body: `<article class="wrap juridisch"><h1>${naam}</h1>${inhoud}</article>` });
const gegevens = `<h2>Contact</h2><p>SkyView Achterhoek, handelsnaam van ${bedrijf.juridisch}<br>${bedrijf.straat}, ${bedrijf.postcode} ${bedrijf.plaats}<br>KvK ${bedrijf.kvk}, btw ${bedrijf.btw}<br><a href="mailto:${bedrijf.mail}">${bedrijf.mail}</a>, <a href="tel:${bedrijf.tel}">${bedrijf.telTekst}</a></p>`;

const privacy = juridisch('/privacyverklaring/', 'Privacyverklaring', 'Welke gegevens SkyView Achterhoek verwerkt, waarom, hoe lang en welke rechten je hebt.', `
<p class="intro">Deze verklaring geldt voor SkyView Achterhoek, een handelsnaam van ${bedrijf.juridisch}.</p>
<h2>Welke gegevens</h2><ul><li>Naam, e-mailadres en telefoonnummer als je contact opneemt.</li><li>De inhoud van je bericht en de locatie van de opdracht.</li><li>Gegevens die nodig zijn voor de offerte, uitvoering en factuur.</li><li>Beelden die ik tijdens een opdracht maak. Herkenbare personen en kentekens vermijd ik of maak ik onherkenbaar.</li></ul>
<h2>Waarvoor en op welke grondslag</h2><ul><li>Je aanvraag beantwoorden en de opdracht uitvoeren: uitvoering van een overeenkomst.</li><li>Administratie bijhouden: wettelijke verplichting.</li><li>De website veilig laten werken: gerechtvaardigd belang.</li></ul>
<h2>Cookies en bezoekersanalyse</h2>${umami ? '<p>Deze website plaatst geen cookies. Ik tel bezoeken met Umami op een eigen server. Daarbij worden geen cookies gebruikt en ben je niet over meerdere dagen te volgen.</p>' : '<p>Deze website plaatst geen cookies en gebruikt geen bezoekersanalyse.</p>'}
<h2>Diensten van derden</h2><ul><li>Het contactformulier wordt verwerkt door Web3Forms en komt daarna per e-mail bij mij binnen.</li><li>De reiskostenberekening gebruikt Photon (Komoot) en OSRM. Wat je daar invult gaat alleen naar die diensten als je de berekening gebruikt. Ik bewaar die invoer niet.</li><li>Lettertypen en afbeeldingen komen van de website zelf.</li></ul><p>Ik verkoop je gegevens niet.</p>
<h2>Bewaartermijn</h2><p>Ik bewaar gegevens niet langer dan nodig is voor het doel, tenzij de wet een langere termijn voorschrijft.</p>
<h2>Je rechten</h2><p>Je mag je gegevens inzien, laten corrigeren, laten verwijderen, laten beperken of overdragen. Stuur een bericht naar <a href="mailto:${bedrijf.mail}">${bedrijf.mail}</a>. Ik reageer binnen vier weken. Kom je er met mij niet uit, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.</p>${gegevens}`);

const voorwaarden = juridisch('/algemene-voorwaarden/', 'Algemene voorwaarden', 'De algemene voorwaarden van IMeTech Engineering, van toepassing op alle opdrachten van SkyView Achterhoek.', `
<p class="intro">Op alle opdrachten van SkyView Achterhoek gelden de algemene voorwaarden van ${bedrijf.juridisch}. Ze gelden vanaf het moment dat je een offerte aanvaardt of een opdracht bevestigt.</p>
<p><a class="tekstlink" href="/files/algemene-voorwaarden-2025.pdf">Algemene voorwaarden 2025 (pdf)</a></p><p><a class="tekstlink" href="/files/terms-and-conditions-2025.pdf" hreflang="en">Terms and conditions 2025 (pdf, Engels)</a></p>${gegevens}`);

const disclaimer = juridisch('/disclaimer/', 'Disclaimer', 'Over de informatie en het beeldmateriaal op de website van SkyView Achterhoek.', `
<h2>Informatie op deze website</h2><p>Ik houd de informatie zo goed mogelijk actueel, maar je kunt er geen rechten aan ontlenen. Levertijden en specificaties zijn indicatief. De prijs in je offerte is leidend.</p>
<h2>Offertes</h2><p>Offertes zijn vrijblijvend, tenzij we iets anders afspreken. Een opdracht komt tot stand na schriftelijke bevestiging.</p>
<h2>Beeldmateriaal</h2><p>Alle dronefoto's op deze website heb ik zelf gemaakt. Foto's van buiten de Achterhoek staan apart in het portfolio. Overnemen mag alleen met toestemming.</p>
<h2>Vliegen volgens de regels</h2><p>Ik vlieg volgens de Europese droneregels in de Open categorie, met de vliegbewijzen A1/A3 en A2. Per opdracht controleer ik vooraf of er op de locatie beperkingen gelden.</p>
<h2>Volledige tekst</h2><p><a class="tekstlink" href="/files/disclaimer-2025.pdf">Disclaimer 2025 (pdf)</a></p>${gegevens}`);

const nietGevonden = { pad: '/404.html', noindex: true, titel: 'Pagina niet gevonden | SkyView Achterhoek', omschrijving: 'Deze pagina bestaat niet.', body: `<section class="wrap paginakop"><h1>Deze pagina is niet gevonden</h1><p class="intro">Misschien is het adres verkeerd getypt. Ga naar de <a href="/">homepage</a> of <a href="/contact/">neem contact op</a>.</p></section>` };

export const paginas = [home, ...diensten.map(dienstPagina), portfolioPagina, tarieven, werkgebied, faq, over, contact, privacy, voorwaarden, disclaimer, nietGevonden];
