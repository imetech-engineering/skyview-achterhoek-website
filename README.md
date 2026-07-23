# SkyView Achterhoek — website

Statische site (HTML/CSS/JS, geen build). Gehost op GitHub Pages via `CNAME` → `skyviewachterhoek.nl`.

## Lokaal bekijken

De pagina's laden header, footer en de zwevende CTA via `fetch()`. Dat werkt niet via `file://`,
dus je hebt een servertje nodig:

```
python serve.py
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

Géén automatische woordafbreking. `hyphens` staat op `manual` en `overflow-wrap` op
`break-word`: een woord breekt alleen als het echt niet past, en dan zonder streepje.
Zet `hyphens: auto` niet terug — dat zet streepjes middenin woorden en laat de rest op de
volgende regel doorlopen. En gebruik `break-word`, niet `anywhere`: die laatste breekt ook
wanneer het niet nodig is.

### Beweging

Bewust weinig. Er zijn géén scroll-animaties: inhoud staat er gewoon. Een eerdere versie liet
blokken invaren bij het scrollen, maar dat maakte de pagina onrustig en liet inhoud onzichtbaar
achter zodra de observer niet vuurde.

Wat er wél beweegt: de diashow in de hero, één trage gloedvlek, en hover- en focusreacties.

| Token | Duur | Waarvoor |
| --- | --- | --- |
| `--t-fast` | 160ms | kleuromslag, hover op links |
| `--t-base` | 260ms | knoppen, kaarten, menu's |
| `--t-slow` | 420ms | panelen en lades |

Alles respecteert `prefers-reduced-motion`; onderaan `style.css` staat een CSS-vangnet dat
álle animatie uitzet bij die voorkeur.

### Hover: één regel voor alle kaarten

In `style.css` staat één blok dat `.service-card`, `.fact`, `.process-step`, `.pricing-card`,
`.pricing-extra-card` en `.info-card` tegelijk aanspreekt: 4px omhoog met een diepere schaduw.
Voeg je een nieuw kaarttype toe, zet het dan in **beide** lijsten van dat blok — regelde elk
component zijn eigen hover, dan bleef er onvermijdelijk eentje achter.

Alles wat je kunt aanwijzen reageert: knoppen, kaarten, foto's, formuliervelden, links en
navigatie. Alleen echt statische onderdelen (jaartallen in de tijdlijn, opsommingen, het
wachtblok voor beeld) doen niets — die zijn geen bedieningselement.

### Links

| Waar | Opmaak |
| --- | --- |
| Lopende tekst (juridisch, FAQ, voetnoot, CTA-zin, contactkaart, cookiebanner) | onderstreept, `--brand-ink`; op donker `--brand-soft` |
| Footer, broodkruimels, navigatie, knoppen, fototegels | géén onderstreping, alleen kleurverandering |

Gebruik géén brede selector als `p a, li a`: die raakt ook de footerlijst en de broodkruimels,
die hun eigen presentatie hebben. Die kregen daardoor twee onderstrepingen over elkaar.
Nieuwe prozalinks voeg je toe aan het `.prose-link`-blok, of je geeft ze die klasse.

### Uitlijning

Alles links uitgelijnd — sectiekoppen, tijdlijn, FAQ, formulieren en juridische tekst.
Alleen de slot-CTA is gecentreerd, omdat dat blok maar één ding vraagt. Meng die twee niet:
gecentreerde koppen boven links uitgelijnde inhoud was precies wat de vorige versie rommelig maakte.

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
- **Specificiteit rond de nav-CTA.** `.header.scrolled .nav>a` staat expliciet op
  `:not(.nav-cta)`. Haal je dat weg, dan wint die regel van `.nav a.nav-cta` en krijgt de
  offerteknop donkere tekst op donkerblauw — onleesbaar zodra je scrolt.
- **CTA en footer moeten verschillen.** De slot-CTA gebruikt `--dark-2`, de footer `--dark`.
  Geef je ze dezelfde kleur, dan lopen ze samen tot één donker blok van bijna duizend pixels.
- **Gebruik `serve.py`, niet `python -m http.server`.** Die laatste verwerkt één verzoek
  tegelijk; een galerij met zeventien foto's laat er dan willekeurig een paar sneuvelen,
  wat eruitziet als kapotte afbeeldingen terwijl er niets mis is.
- **Placeholders.** In `diensten.html` staan drie `.media-placeholder`-blokken met een
  `TODO`-comment ernaast, voor dakinspectie, vastgoed en video. Vervang zo'n heel blok door
  `<img src="…" alt="…" width="…" height="…">` zodra je een echte opdrachtfoto hebt.
- **Portfolio is eerlijk gesplitst.** "Werk in de regio" bevat alleen opnames uit de
  Achterhoek; "Ander werk" bevat de Alpenfoto's, met een toelichting erboven. Zet nieuwe
  lokale opnames in de eerste galerij — en gebruik alleen die voor hero's en dienstbeelden.
- **Cachebusting.** `style.css?v=…` staat in alle negen pagina's. Verhoog dat nummer als je
  de stylesheet aanpast, anders zien bestaande bezoekers de oude versie.
- **De USP-strip hoort binnen `.hero`.** Samen vullen ze precies één scherm (`min-height:
  100svh`), met de strip tegen de onderrand via `margin-top: auto`. Haal je hem eruit, dan moet
  je zijn hoogte kennen om op één scherm uit te komen — en die verschilt per breedte. Zo ontstond
  eerder een witte strook onder de bar op hoge schermen, en werd hij op lage juist afgesneden.
  Gebruik `svh`, niet `dvh`: die laatste verspringt terwijl de adresbalk van een telefoon
  in- en uitschuift.
- **Het zwevende paneel is een flexkolom met begrensde hoogte.** Alleen
  `.floating-panel__fields` mag krimpen en scrollen. Let op: het script wikkelt het formulier
  bij initialisatie in een `.form-feedback-wrap`; die wrapper moet in die keten blijven staan
  (`flex: 1 1 auto; min-height: 0`), anders krijgt het formulier geen begrensde hoogte en valt
  de verzendknop buiten het paneel.
- **FAQ: er staat er altijd één open.** De klasse `.faq-open` wordt een frame later gezet voor
  de hoogte-overgang, dus die is géén betrouwbare status. Elke lijst houdt zelf bij welk item
  open is; gebruik die referentie, niet de klasse.
- **Reiskosten-calculator** (tarievenpagina, `initReiskosten` in `script.js`). Rekent vanaf
  Vierde Broekdijk 1 (`ORIGIN`, lat/lon vast in de code). Prijsregels als constanten bovenaan de
  functie: binnen 15 km gratis, daarboven `afstand × 2 × €0,35` (retour) plus €50 opstart.
  Adres-suggesties via Photon (Komoot, OSM) — géén `lang`-parameter, want die ondersteunt alleen
  default/de/en/fr. Rij-afstand via OSRM; valt die weg, dan hemelsbreedte × 1,3 met het label
  "(geschat)". Beide zijn gratis publieke diensten zonder sleutel. Wijzig je een tarief hier, pas
  dan ook de kaartjes in `tarieven.html` en de FAQ aan.
- **Formulieren** lopen via Web3Forms (`access_key` staat in de HTML). Analytics laadt pas
  na toestemming via de cookiebanner.

## Licentie

© IMeTech Engineering. Alle rechten voorbehouden.
