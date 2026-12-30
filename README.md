# SkyView Achterhoek, website

Statische site zonder afhankelijkheden. `node build.mjs` bouwt alles naar `dist/`, en een push naar `main` zet het live op GitHub Pages (`.github/workflows/pages.yml`) op skyviewachterhoek.nl.

## Lokaal bekijken

```
node build.mjs
npx serve dist
```

`node scripts/controle.mjs` controleert links, titels, omschrijvingen en structured data. Dat gebeurt ook voor elke publicatie.

## Waar staat wat

| Wat | Waar |
| --- | --- |
| Prijzen, contactgegevens, vragen, portfolio, plaatsen | `src/gegevens.mjs` |
| Teksten en opbouw van de pagina's | `src/paginas.mjs` |
| Kop, voet, metadata en structured data | `src/layout.mjs` |
| Vormgeving en gedrag | `static/css/site.css`, `static/js/site.js` |
| Verwijzing, sitemap, robots.txt, llms.txt | `build.mjs` |
| Afbeeldingen maken uit originelen | `scripts/beelden.py` |

Een prijs of telefoonnummer staat maar op een plek. De pagina's, structured data en `llms.txt` volgen vanzelf.

## Foto toevoegen

1. Zet de naam en het bronbestand in `BEELDEN` in `scripts/beelden.py`.
2. Draai `python scripts/beelden.py <map met originelen>` (Pillow nodig).
3. Voeg een regel toe aan `portfolio` in `src/gegevens.mjs`. Rijen in de galerij zijn 5 breed: een gewone foto telt voor 2, een brede voor 3.

## Afspraken

- De foto's van de drones zelf (`dji-*`, pagina Over Ivo) zijn van Wikimedia Commons: naam en licentie moeten erbij blijven staan.
- Alleen echte dronefoto's in het portfolio en bij diensten. Geen AI-beeld dat voor eigen werk kan doorgaan.
- Prijzen altijd met en zonder btw. Particulieren moeten de prijs inclusief btw kunnen zien.
- De site plaatst geen cookies en heeft daarom geen cookiebanner. Komt er analyse bij, pas dan ook de privacyverklaring aan.
- Alle beweging respecteert `prefers-reduced-motion`. Zonder JavaScript staat alle inhoud er ook.

## Vindbaarheid

- `robots.txt` laat zoekmachines en AI-zoekers toe. `OAI-SearchBot` bepaalt of de site in ChatGPT kan verschijnen.
- Na elke publicatie meldt `scripts/indexnow.mjs` de pagina's aan bij Bing.
- `static/CNAME` hoort bij het domein. Het DNS staat bij STRATO: A-record `185.199.108.153`, geen AAAA-record, MX blijft bij STRATO voor de mail.

## Inzoombare kaart

`static/js/kaart.js` toont de kaart bij de reiskosten, in het offerteformulier en op de contactpagina. Bibliotheek: MapLibre GL 6.23.1 in `static/js/maplibre/` (BSD-3). Gegevens: OpenFreeMap (OpenStreetMap), luchtfoto van PDOK. Geen sleutel nodig, geen cookies. Laadt de kaart niet, dan blijft de getekende kaart uit `maakKaart` werken. De bronvermelding op de kaart is verplicht.
