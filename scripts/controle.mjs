/* Controleert dist/: interne links en bestanden, titels, omschrijvingen, koppen en structured data. */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
const fout = []; const titels = new Map();
const html = readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
for (const f of html) {
  const t = readFileSync(`dist/${f}`, 'utf8'); const meld = (m) => fout.push(`${f}: ${m}`);
  const titel = t.match(/<title>(.*?)<\/title>/)?.[1].replace(/&amp;/g, '&') ?? ''; const oms = t.match(/name="description" content="(.*?)"/)?.[1] ?? '';
  if (titel.length < 10 || titel.length > 62) meld(`titel ${titel.length} tekens`);
  if (f !== '404.html' && (oms.length < 50 || oms.length > 165)) meld(`omschrijving ${oms.length} tekens`);
  if (titels.has(titel)) meld(`zelfde titel als ${titels.get(titel)}`); titels.set(titel, f);
  if ((t.match(/<h1[ >]/g) ?? []).length !== 1) meld('niet precies een h1');
  if (/undefined|\[object|NaN/.test(t)) meld('lege waarde in de pagina');
  if (/—/.test(t.replace(/<script[\s\S]*?<\/script>/g, ''))) meld('gedachtestreepje');
  try { JSON.parse(t.match(/ld\+json">([\s\S]*?)<\/script>/)[1]); } catch { meld('structured data ongeldig'); }
  const ids = [...t.matchAll(/ id="(.*?)"/g)].map((m) => m[1]); if (new Set(ids).size !== ids.length) meld('dubbel id');
  const paden = [...t.matchAll(/(?:href|src|data-loep)="(\/[^"#?]*)/g)].map((m) => m[1]).concat([...t.matchAll(/srcset="(.*?)"/g)].flatMap((m) => m[1].split(', ').map((x) => x.split(' ')[0])));
  for (const p of new Set(paden)) { const d = `dist${p}`; if (!(existsSync(d) && (statSync(d).isFile() || existsSync(`${d}/index.html`)))) meld(`bestaat niet: ${p}`); }
}
if (fout.length) { console.error(fout.join('\n')); process.exit(1); }
console.log(`${html.length} pagina's in orde`);
