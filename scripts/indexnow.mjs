/* Meldt alle pagina's uit de live sitemap aan bij IndexNow. */
import { SITE, INDEXNOW } from '../src/gegevens.mjs';
const host = new URL(SITE).host;
const sleutel = await fetch(`${SITE}/${INDEXNOW}.txt`);
if (!sleutel.ok || (await sleutel.text()).trim() !== INDEXNOW) { console.log('Site nog niet live op het domein, niets aangemeld.'); process.exit(0); }
const urls = [...(await (await fetch(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const a = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key: INDEXNOW, keyLocation: `${SITE}/${INDEXNOW}.txt`, urlList: urls }) });
console.log(`${urls.length} adressen aangemeld, antwoord ${a.status}`);
if (a.status >= 400) process.exit(1);
