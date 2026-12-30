/* Bouwt de site naar dist/. Geen afhankelijkheden: `node build.mjs`. */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { paginas } from './src/paginas.mjs';
import { pagina } from './src/layout.mjs';
import { SITE, INDEXNOW, bedrijf, diensten, vragen, plaatsen, excl, incl } from './src/gegevens.mjs';

const uit = new URL('./dist/', import.meta.url);
rmSync(uit, { recursive: true, force: true });
cpSync(new URL('./static/', import.meta.url), uit, { recursive: true });

for (const p of paginas) {
  const doel = p.pad.endsWith('.html') ? p.pad.slice(1) : `${p.pad.slice(1)}index.html`;
  const f = new URL(doel, uit);
  mkdirSync(new URL('.', f), { recursive: true });
  writeFileSync(f, pagina(p));
}

let datum = new Date().toISOString().slice(0, 10);
try { datum = execSync('git log -1 --format=%cs', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || datum; } catch { /* geen git in de bouwcontainer */ }
const zichtbaar = paginas.filter((p) => !p.noindex);
writeFileSync(new URL('sitemap.xml', uit), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${zichtbaar.map((p) => `  <url><loc>${SITE}${p.pad}</loc><lastmod>${datum}</lastmod></url>`).join('\n')}\n</urlset>\n`);

/* Alles open, ook voor AI-zoekmachines. OAI-SearchBot bepaalt of de site in ChatGPT kan verschijnen. */
writeFileSync(new URL('robots.txt', uit), `User-agent: *\nAllow: /\n\n${['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Bingbot'].map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

writeFileSync(new URL('llms.txt', uit), `# ${bedrijf.naam}

> Dronefotografie, dakinspecties, vastgoedfotografie en drone-video in Aalten en de Achterhoek (Gelderland). Uitgevoerd door Ivo Mengerink, met de EU-vliegbewijzen A1/A3 en A2.

- Telefoon: ${bedrijf.telTekst}
- E-mail: ${bedrijf.mail}
- Adres: ${bedrijf.straat}, ${bedrijf.postcode} ${bedrijf.plaats} (bezoek op afspraak)
- Werkgebied: ${plaatsen.map((p) => p[0]).join(', ')}
- Levertijd: 24 tot 48 uur na de vlucht

## Diensten en prijzen

${diensten.map((d) => `- [${d.naam}](${SITE}/${d.slug}/): ${d.kort} ${excl(d.prijs)} excl. btw (${incl(d.prijs)} incl. btw).`).join('\n')}

## Veelgestelde vragen

${vragen.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}

## Pagina's

${zichtbaar.map((p) => `- [${p.titel}](${SITE}${p.pad}): ${p.omschrijving}`).join('\n')}
`);
writeFileSync(new URL(`${INDEXNOW}.txt`, uit), INDEXNOW);
console.log(`${paginas.length} pagina's gebouwd in dist/`);
