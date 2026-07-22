# SkyView Achterhoek — website

Statische site (HTML/CSS/JS, geen build). Gehost op GitHub Pages via `CNAME` → `skyviewachterhoek.nl`.

## Lokaal bekijken

De pagina's laden header, footer en de zwevende CTA via `fetch()`. Dat werkt niet via `file://`,
dus je hebt een servertje nodig:

```
python -m http.server 5177
```

Daarna open je <http://localhost:5177>.

## Structuur

```
index.html, diensten.html, portfolio.html, tarieven.html,
over-mij.html, contact.html                  pagina's
privacyverklaring.html, disclaimer.html,
algemenevoorwaarden.html                     juridisch
components/header.html                       gedeelde header + mobiel menu
components/footer.html                       gedeelde footer
components/floating-cta.html                 zwevend offerte-paneel
style.css                                    volledige stylesheet (tokens bovenaan)
script.js                                    alle gedrag
assets/fonts/inter-var-latin.woff2           Inter variable, lokaal (geen Google Fonts)
assets/images/portfolio/                     dronefoto's
assets/logo/web/                             logovarianten
files/                                       PDF's (voorwaarden, disclaimer)
```

## Ontwerpsysteem

Alle kleur, ruimte, vorm en timing staat als CSS-variabele in `:root` bovenaan `style.css`.
**Schrijf nooit een losse hex- of ms-waarde in een regel** — pak een token. Dat is precies
waar de vorige versie op stukliep: 8 variabelen tegenover ruim 330 losse hex-waarden.

### Kleur: drie rollen per familie

Eén kleur kan niet twee taken doen. Een tint die fel genoeg is als merkaccent, is nooit
donker genoeg om als kleine tekst leesbaar te zijn.

| Rol | Waarvoor | Waarde |
| --- | --- | --- |
| `--brand-primary` | **alleen graphics**: accentbalkjes, iconen, gloed, voortgangsbalk | `#1e88e5` |
| `--brand-ink` | tekst, en de vulling van knoppen met witte tekst | `#1565c0` |
| `--brand-ink-hover` | hover van diezelfde knoppen | `#10559e` |
| `--brand-surface` | achtergrondtint van badges en panelen | `#e8f2fd` |
| `--brand-soft` | accent op donkere vlakken | `#64b5f6` |

Beide merkkleuren komen uit het logo zelf (`#1e88e5` en `#607d8b`), niet uit een template.

> Let op: `--brand-primary` mag géén witte tekst dragen — die combinatie haalt 3,7:1 en
> zakt daarmee onder WCAG AA. Gebruik daar `--brand-ink` (5,7:1).

### Typografie

Eén schaal, vastgelegd in tokens. Pagina's kiezen geen eigen maten.

| Token | Maat | Gebruik |
| --- | --- | --- |
| `--fs-hero` | 38 → 52px | alleen de homepage-hero |
| `--fs-h1` | 34 → 44px | paginatitel, één per pagina |
| `--fs-h2` | 26 → 33px | sectiekop |
| `--fs-h3` | 20px | kaartkop |
| `--fs-lead` | 17 → 19px | introzin |
| `--fs-body` | 17px | lopende tekst |
| `--fs-sm` / `--fs-xs` | 15 / 13px | bijschriften, labels |

Alle tekst heeft `hyphens: auto` en `overflow-wrap: anywhere`. Zonder dat breken Nederlandse
samenstellingen niet en duwen ze de layout van het scherm af.

### Beweging

Eén vocabulaire, zodat niets zijn eigen timing verzint:

| Token | Duur | Waarvoor |
| --- | --- | --- |
| `--t-fast` | 160ms | kleuromslag, hover op links |
| `--t-base` | 260ms | knoppen, kaarten, menu's |
| `--t-slow` | 420ms | panelen en lades |
| `--t-reveal` | 550ms | binnenkomen bij scrollen |
| `--stagger` | 70ms | tussen kaarten in een raster |

Elke helper respecteert `prefers-reduced-motion`; daarbovenop staat een CSS-vangnet onderaan
`style.css` dat álle animatie uitzet bij die voorkeur.

### Ritme van de homepage

De volgorde wisselt bewust, zodat je nooit door een egale vlakte scrolt:

```
donker (hero) → strip → wit (diensten) → tint (over) → wit (portfolio)
→ tint (werkwijze) → wit (FAQ) → donker (slot-CTA)
```

De twee donkere blokken zijn het begin en het eind: aandacht vragen en om actie vragen.

## Dingen om te weten bij het onderhouden

- **Logovarianten.** `logo-hor-dark.png` heeft een *wit* woordmerk en hoort op donkere vlakken
  (hero, footer). `logo-hor-white.png` heeft een *blauw* woordmerk en hoort op de witte balk
  na scrollen. De namen slaan op de achtergrond, niet op het logo zelf — makkelijk te verwisselen.
- **`html.js`.** Elke pagina zet die klasse met een inline script in de `<head>`. Alleen dán
  worden scroll-animaties op `opacity: 0` gezet. Faalt het script, dan blijft de pagina
  gewoon leesbaar in plaats van leeg.
- **Placeholders.** In `diensten.html` staan drie `.media-placeholder`-blokken met een
  `TODO`-comment ernaast, voor dakinspectie, vastgoed en video. Vervang zo'n heel blok door
  `<img src="…" alt="…" width="…" height="…">` zodra je een echte opdrachtfoto hebt.
- **Portfolio is eerlijk gesplitst.** "Werk in de regio" bevat alleen opnames uit de
  Achterhoek; "Ander werk" bevat de Alpenfoto's, met een toelichting erboven. Zet nieuwe
  lokale opnames in de eerste galerij — en gebruik alleen die voor hero's en dienstbeelden.
- **Cachebusting.** `style.css?v=…` staat in alle negen pagina's. Verhoog dat nummer als je
  de stylesheet aanpast, anders zien bestaande bezoekers de oude versie.
- **Formulieren** lopen via Web3Forms (`access_key` staat in de HTML). Analytics laadt pas
  na toestemming via de cookiebanner.

## Licentie

© IMeTech Engineering. Alle rechten voorbehouden.
