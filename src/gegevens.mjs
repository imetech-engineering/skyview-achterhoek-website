/* Alle feiten op een plek. Wijzig je hier iets, dan verandert het op elke pagina,
   in de structured data en in llms.txt. */
export const SITE = 'https://skyviewachterhoek.nl';

export const bedrijf = {
  naam: 'SkyView Achterhoek',
  juridisch: 'IMeTech Engineering',
  tel: '+31612385439',
  telTekst: '06 1238 5439',
  mail: 'info@skyviewachterhoek.nl',
  straat: 'Vierde Broekdijk 1',
  postcode: '7122 JD',
  plaats: 'Aalten',
  kvk: '97538612',
  btw: 'NL005275849B96',
  linkedin: 'https://www.linkedin.com/in/ivo-mengerink-30789b200/',
  lat: 51.9105027,
  lon: 6.5720342,
};

/* Sleutel van Web3Forms: openbaar bedoeld, hoort in de HTML. */
export const WEB3FORMS = '36fe41a3-1e8e-4282-a4d9-5d8ee89c7a64';

/* Bezoekersanalyse zonder cookies (Umami). Leeg = geen analyse.
   Vul { src, id, host } in zodra de website in Umami is aangemaakt. */
export const umami = null;

/* IndexNow: Bing (en daarmee ChatGPT en Copilot) krijgt wijzigingen direct door. */
export const INDEXNOW = 'c5b0e7d24f6a4b0c9a1f3e8d7b6249ab';

export const BTW = 0.21;
export const reis = { gratisKm: 15, perKm: 0.35, opstart: 50 };

const euro = (n) => new Intl.NumberFormat('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
export const excl = (n) => `€${euro(n)}`;
export const incl = (n) => `€${euro(Math.round(n * (1 + BTW) * 100) / 100)}`;

export const diensten = [
  {
    slug: 'dakinspectie', naam: 'Dakinspectie', prijs: 169, foto: 'leien-dak-detail', kopfoto: 'boerderij-leien-dak', positie: '60% 45%',
    fotoAlt: 'Dronefoto van een oud leien dak met losse en verschoven leien, een dakraam en een loden hoekkeper',
    fotoTekst: 'Uitsnede uit een dronefoto van een boerderij in de Alpen, 2023.',
    kort: 'Elke pan, goot en schoorsteen in beeld, zonder ladder of steiger.',
    titel: 'Dakinspectie met drone in de Achterhoek | €169',
    omschrijving: 'Dakinspectie met drone in Aalten en de Achterhoek. Overzicht, detailfoto\'s en een kort bevindingenrapport binnen 24 tot 48 uur. Vast tarief: €169 excl. btw.',
    h1: 'Dakinspectie met een drone',
    intro: 'Je ziet je hele dak van dichtbij, zonder dat er iemand op hoeft. Je krijgt overzichtsfoto\'s, details van de aandachtspunten en een kort rapport dat je zo kunt doorsturen naar je dakdekker of verzekeraar.',
    krijgt: ['Overzichtsfoto\'s van het hele dakvlak', 'Detailfoto\'s van aandachtspunten', 'Een kort rapport met bevindingen', 'Oplevering binnen 24 tot 48 uur'],
    voorWie: [
      ['Na storm of hagel', 'Snel weten of er pannen verschoven of gebroken zijn, met foto\'s erbij voor je verzekeraar.'],
      ['Voor je een huis koopt', 'Een blik op het dak voordat je tekent. Vraag de verkoper wel eerst om toestemming.'],
      ['Voor onderhoud', 'Goten, schoorstenen, dakramen en platte daken bekijken voordat je een dakdekker laat komen.'],
    ],
    goedOm: {
      kop: 'Wat een drone niet ziet',
      tekst: 'Een drone maakt foto\'s van de buitenkant. Vocht in de constructie, isolatie en lekkages onder de pannen zie je daar niet op, en mijn drone heeft geen warmtebeeldcamera. Zie ik iets verdachts, dan staat in het rapport waar een dakdekker moet kijken.',
    },
    keuze: [
      ['Drone, ladder of hoogwerker?', 'Met een drone hoeft er niemand je dak op. Er breken dus geen pannen onder iemands voeten en je hebt geen steiger of hoogwerker nodig. Moet er iets worden opgetild of opengemaakt, dan heb je wel een dakdekker nodig die het dak op gaat.'],
      ['En een gratis dakinspectie dan?', 'Sommige dakdekkers kijken gratis. Dat is handig als je al weet dat er iets gerepareerd moet worden. Ik voer zelf geen reparaties uit en verdien dus niets aan wat ik vind. Met de foto\'s en het rapport vraag je bij elke dakdekker een offerte aan.'],
    ],
    vragen: [
      ['Wat kost een dakinspectie met een drone?', `Bij SkyView Achterhoek kost een dakinspectie ${excl(169)} exclusief btw (${incl(169)} inclusief btw). Daar zit het vliegen, de foto's en het rapport bij in. Binnen 15 kilometer van Aalten betaal je geen reiskosten.`],
      ['Hoe lang duurt een dakinspectie met een drone?', 'Meestal ben ik binnen een uur klaar op locatie. De foto\'s en het rapport heb je binnen 24 tot 48 uur na de vlucht.'],
      ['Kun je met een drone ook zonnepanelen bekijken?', 'Ja, liggen er panelen op je dak, dan neem ik ze mee op de foto\'s. Zichtbaar vuil, gebroken glas of een verschoven paneel kun je daarop terugzien. Of een paneel te weinig stroom levert zie je niet, want daar is een warmtebeeldcamera voor nodig.'],
      ['Vervangt een drone-inspectie de dakdekker?', 'Nee. Je weet na de inspectie wel wat er aan de hand is en waar. De dakdekker kan daardoor gerichter een offerte maken, maar het herstel blijft zijn vak.'],
    ],
  },
  {
    slug: 'vastgoedfotografie', naam: 'Vastgoedfotografie', prijs: 199, foto: 'nieuwbouw-daken-achterhoek', kopfoto: 'woonwijk-winter-achterhoek',
    fotoAlt: 'Luchtfoto van bakstenen nieuwbouwwoningen met tuinen in een Achterhoekse woonwijk, met resten sneeuw',
    fotoTekst: 'Woonwijk in de Achterhoek, januari 2023.',
    kort: 'Woning, tuin en ligging in een beeld. Klaar voor Funda.',
    titel: 'Dronefoto\'s van woning en vastgoed, Achterhoek | €199',
    omschrijving: 'Dronefoto\'s van je woning of bedrijfspand in de Achterhoek. 15 tot 25 bewerkte foto\'s, klaar voor Funda, binnen 24 tot 48 uur. Vast tarief: €199 excl. btw.',
    h1: 'Dronefoto\'s van woningen en bedrijfspanden',
    intro: 'Vanaf de grond zie je een gevel. Vanuit de lucht zie je hoe een huis ligt: de tuin, de oprit, het dorp en het land eromheen. Je krijgt genoeg verschillende hoeken om uit te kiezen.',
    krijgt: ['15 tot 25 bewerkte foto\'s', 'Formaat en resolutie klaar voor Funda', 'Omgeving, tuin en ligging in beeld', 'Buren en kentekens onherkenbaar'],
    voorWie: [
      ['Makelaars', 'Een vaste fotograaf voor de luchtfoto\'s bij je presentatie, met een vaste prijs per woning.'],
      ['Verkopers', 'Zelf je huis verkopen of de foto\'s van de makelaar aanvullen met beelden van bovenaf.'],
      ['Buitengebied', 'Boerderijen, erven en kavels. Juist daar vertelt de ligging het verhaal.'],
    ],
    goedOm: {
      kop: 'Alleen de buitenkant',
      tekst: 'Ik maak de foto\'s vanuit de lucht. Heb je ook foto\'s van binnen nodig, dan combineer je dit met een interieurfotograaf. Perceelgrenzen kun je op de foto\'s globaal herkennen, maar ze vervangen geen kadastrale meting.',
    },
    keuze: [
      ['Wanneer maak je de foto\'s?', 'Het liefst op een droge dag met weinig wind, als de zon op de voorkant of de tuin staat. Zet auto\'s en containers vooraf even weg, want van boven vallen die meteen op. Staat je huis pas later te koop, dan kunnen we de foto\'s ook alvast in een mooi seizoen maken.'],
      ['Ligt je erf bij een natuurgebied?', 'In en rond beschermde natuur gelden extra regels voor drones. In het buitengebied van de Achterhoek kom je dat vaker tegen. Lees <a href="/drone-regels-achterhoek/">waar je in de Achterhoek met een drone mag vliegen</a>, of stuur me het adres, dan zoek ik het uit.'],
    ],
    vragen: [
      ['Wat kosten dronefoto\'s van een huis?', `Een vastgoedopdracht kost ${excl(199)} exclusief btw (${incl(199)} inclusief btw). Je krijgt 15 tot 25 bewerkte foto's, klaar voor Funda.`],
      ['Mag je met een drone boven een woonwijk vliegen?', 'Vaak wel. Mijn DJI Mini 2 weegt minder dan 250 gram en mag daardoor dichter bij bebouwing vliegen dan zwaardere drones. Ik controleer elke locatie vooraf op vliegverboden.'],
      ['Komen de buren op de foto?', 'Ik richt op jouw woning. Herkenbare personen en kentekens maak ik onherkenbaar, zodat je de foto\'s zonder zorgen kunt plaatsen.'],
    ],
  },
  {
    slug: 'luchtfotografie', naam: 'Luchtfotografie', prijs: 149, foto: 'boerenland-houtwallen-achterhoek',
    fotoAlt: 'Luchtfoto van groene weilanden, houtwallen en boerderijen in de Achterhoek in de winter',
    fotoTekst: 'Boerenland met houtwallen in de Achterhoek, januari 2023.',
    kort: 'Bedrijfsterreinen, bouwprojecten, evenementen en het landschap zelf.',
    titel: 'Luchtfoto\'s laten maken in de Achterhoek | €149',
    omschrijving: 'Dronefoto\'s van je bedrijf, bouwproject, evenement of erf in de Achterhoek. 10 tot 15 bewerkte foto\'s voor web en drukwerk. Vast tarief: €149 excl. btw.',
    h1: 'Luchtfoto\'s van bedrijf, project of evenement',
    intro: 'Een bedrijventerrein in vogelvlucht, de voortgang van een bouwproject of een groepsfoto van bovenaf. Je krijgt een kleine, sterke serie die je overal voor kunt gebruiken.',
    krijgt: ['10 tot 15 foto\'s', 'Basis nabewerking inbegrepen', 'Geschikt voor website, social media en drukwerk', 'Ook groepsfoto\'s, terreinen en voortgang'],
    voorWie: [
      ['Bedrijven', 'Je pand en terrein in een beeld voor je website, brochure of kantoorwand.'],
      ['Bouw en projecten', 'Dezelfde plek vanuit dezelfde hoek, om de voortgang te laten zien.'],
      ['Verenigingen en evenementen', 'Het terrein, de opbouw of een groepsfoto van bovenaf.'],
    ],
    goedOm: {
      kop: 'Vliegen bij evenementen',
      tekst: 'Boven mensenmenigten mag ik niet vliegen. Bij een evenement maak ik de foto\'s daarom vanaf de rand, of voordat het publiek binnen is. Bel even van tevoren, dan zoeken we samen het goede moment.',
    },
    vragen: [
      ['Wat kosten luchtfoto\'s met een drone?', `Een serie van 10 tot 15 luchtfoto's kost ${excl(149)} exclusief btw (${incl(149)} inclusief btw), met basis nabewerking.`],
      ['Kan een drone foto\'s maken van een evenement?', 'Ja, maar niet recht boven een mensenmenigte. Ik fotografeer vanaf de rand van het terrein, of voordat het publiek er is.'],
      ['Wat is de beste tijd voor een luchtfoto?', 'Vroeg in de ochtend of aan het eind van de middag. De zon staat dan laag en geeft het landschap diepte. We plannen het moment in overleg.'],
    ],
  },
  {
    slug: 'drone-video', naam: 'Drone-video', prijs: 249, foto: 'vaart-zonsondergang-achterhoek', kopfoto: 'watertoren-achterhoek', positie: '50% 35%',
    fotoAlt: 'Kaarsrechte vaart met bomen langs de oever, de lage zon spiegelt in het water',
    fotoTekst: 'Vaart in de Achterhoek bij zonsondergang, april 2023.',
    kort: 'Korte clips voor Instagram, LinkedIn en je website.',
    titel: 'Drone-video laten maken in de Achterhoek | €249',
    omschrijving: 'Drone-video in de Achterhoek: een gemonteerde video van 30 tot 60 seconden plus 3 tot 5 losse clips, of ruwe 4K-beelden. Vast tarief: €249 excl. btw.',
    h1: 'Drone-video voor web en social media',
    intro: 'Een korte film die laat zien waar je zit en wat je doet. Ik monteer hem voor je, of lever de ruwe 4K-beelden aan zodat je eigen editor ermee verder kan.',
    krijgt: ['Een gemonteerde video van 30 tot 60 seconden', '3 tot 5 losse clips voor stories en reels', 'Of ruwe 4K-beelden voor eigen montage', 'Volgshots van een persoon of voertuig'],
    voorWie: [
      ['Bedrijven', 'Een opening voor je website of een post die opvalt tussen de foto\'s.'],
      ['Horeca en recreatie', 'Laat gasten zien hoe je terrein ligt en wat er omheen te doen is.'],
      ['Sport en verenigingen', 'De DJI Neo 2 volgt een fietser, loper of ruiter vanzelf.'],
    ],
    goedOm: {
      kop: 'Denk vooraf aan het formaat',
      tekst: 'Een reel is staand, een video op je website liggend. Zeg bij de aanvraag waar de video komt te staan, dan film ik het meteen in de goede verhouding.',
    },
    vragen: [
      ['Wat kost een drone-video?', `Een drone-video kost ${excl(249)} exclusief btw (${incl(249)} inclusief btw). Je krijgt een gemonteerde video van 30 tot 60 seconden en 3 tot 5 losse clips, of de ruwe 4K-beelden.`],
      ['Met welke drone wordt er gefilmd?', 'Met de DJI Neo 2. Die is klein, kan een onderwerp volgen en filmt in 4K.'],
      ['Kan ik foto\'s en video combineren?', 'Ja. Zet het in je aanvraag, dan maak ik een offerte voor beide in een bezoek.'],
    ],
  },
];

export const vragen = [
  ['Mag je overal vliegen met een drone?', 'Nee. Rond vliegvelden, boven natuurgebieden en op andere aangewezen plekken gelden beperkingen, en in de Open categorie vlieg je maximaal 120 meter hoog. Ik controleer elke locatie vooraf en laat je weten of er een melding of toestemming nodig is.'],
  ['In welk gebied werkt SkyView Achterhoek?', 'In Aalten en de hele Achterhoek, met onder andere Winterswijk, Doetinchem, Groenlo, Lichtenvoorde, Varsseveld en Dinxperlo. Op aanvraag kom ik ook verder.'],
  ['Wat zijn de reiskosten?', `Binnen ${reis.gratisKm} kilometer van Aalten rijd ik gratis. Daarbuiten reken ik €0,35 per gereden kilometer, heen en terug, plus eenmalig €${reis.opstart} opstartkosten. Deze bedragen zijn exclusief btw.`],
  ['Hoe snel krijg ik de foto\'s?', 'Binnen 24 tot 48 uur na de vlucht, inclusief nabewerking. Heb je haast, dan overleggen we over spoedlevering.'],
  ['Wat gebeurt er bij slecht weer?', 'Bij harde wind, regen of slecht zicht vlieg ik niet. We verzetten de afspraak zonder kosten. Je betaalt nooit voor een vlucht die niet doorging.'],
  ['Welke drones gebruikt SkyView Achterhoek?', 'De DJI Mini 2 voor foto\'s en dakinspecties, en de DJI Neo 2 voor video en volgshots.'],
  ['Heeft de piloot een vliegbewijs?', 'Ja. Ivo Mengerink heeft de Europese vliegbewijzen A1/A3 en A2.'],
  ['Hoe zit het met de privacy van de buren?', 'Ik richt op het object van de opdracht. Herkenbare personen en kentekens vermijd ik of maak ik onherkenbaar.'],
];

export const portfolio = [
  { foto: 'watertoren-dorp-achterhoek', alt: 'Bakstenen watertoren met groen koperen dak boven een kale bomenrij, met het dorp erachter', tekst: 'Watertoren met dorp', datum: 'januari 2023', regio: true, vorm: 'breed' },
  { foto: 'boerenland-houtwallen-achterhoek', alt: 'Weilanden en houtwallen vanuit de lucht, met een besneeuwde akker rechts', tekst: 'Houtwallen en boerenland', datum: 'januari 2023', regio: true, vorm: '' },
  { foto: 'zonnestralen-boerenland-achterhoek', alt: 'Zonnestralen breken door een donker wolkendek boven vlak boerenland', tekst: 'Licht door de wolken', datum: 'januari 2023', regio: true, vorm: '' },
  { foto: 'vaart-zonsondergang-achterhoek', alt: 'Kaarsrechte vaart met bomen, de lage zon spiegelt in het water', tekst: 'Vaart bij lage zon', datum: 'april 2023', regio: true, vorm: 'breed' },
  { foto: 'woonwijk-winter-achterhoek', alt: 'Woonwijk in vogelvlucht met resten sneeuw en lage winterzon', tekst: 'Woonwijk in de winter', datum: 'januari 2023', regio: true, vorm: '' },
  { foto: 'watertoren-achterhoek', alt: 'De top van een watertoren van dichtbij, met bos en weiland tot de horizon', tekst: 'Watertoren van dichtbij', datum: 'maart 2023', regio: true, vorm: 'breed' },
  { foto: 'alpenmeer-dorp', alt: 'Turquoise bergmeer met een dorp aan de oever en bergtoppen erachter', tekst: 'Dorp aan een bergmeer', datum: 'augustus 2023', vorm: 'breed' },
  { foto: 'koeien-van-boven', alt: 'Kudde bruine en witte koeien recht van boven in een groene weide', tekst: 'Koeien, recht van boven', datum: 'juni 2025', vorm: '' },
  { foto: 'bergkam-sneeuw', alt: 'Smal pad over een bergkam met sneeuw aan weerszijden', tekst: 'Bergkam', datum: 'september 2024', vorm: '' },
  { foto: 'bergmeer-oever-dorp', alt: 'Oever van een helder blauw meer van bovenaf, met huizen en wegen langs het water', tekst: 'Oever van bovenaf', datum: 'augustus 2023', vorm: 'breed' },
  { foto: 'bruggen-bosmeer', alt: 'Twee witte bruggen over een donker stuwmeer tussen dicht naaldbos', tekst: 'Twee bruggen in het bos', datum: 'juli 2023', vorm: '' },
  { foto: 'boerderij-leien-dak', alt: 'Oude boerderij met een groot leien dak, schuin van boven gefotografeerd', tekst: 'Boerderij met leien dak', datum: 'augustus 2023', vorm: 'breed' },
  { foto: 'bosmeer-naaldbos', alt: 'Stuwmeer met een beboste landtong en heuvels aan de horizon', tekst: 'Landtong in een stuwmeer', datum: 'juli 2023', vorm: 'breed' },
  { foto: 'alpenmeer-vallei', alt: 'Langgerekt blauw meer in een dal met bergen aan beide kanten', tekst: 'Meer in de vallei', datum: 'augustus 2023', vorm: '' },
  { foto: 'bergweg-bos', alt: 'Bergweg langs een bosrand met geparkeerde auto\'s in een bocht, recht van boven', tekst: 'Bergweg', datum: 'juli 2023', vorm: '' },
  { foto: 'bergmeer-sneeuwtoppen', alt: 'Donkerblauw bergmeer met naaldbos en besneeuwde toppen aan de horizon', tekst: 'Bergmeer met sneeuwtoppen', datum: 'juni 2025', vorm: 'breed' },
];

export const plaatsen = [
  ['Aalten', 51.9267, 6.5807], ['Bredevoort', 51.9447, 6.6208], ['Winterswijk', 51.9725, 6.7186],
  ['Dinxperlo', 51.8647, 6.4897], ['Lichtenvoorde', 51.9867, 6.5664], ['Groenlo', 52.0417, 6.6111],
  ['Varsseveld', 51.9433, 6.4583], ['Ulft', 51.8892, 6.3792], ['Terborg', 51.92, 6.3542],
  ['Doetinchem', 51.965, 6.2883], ['Zelhem', 52.0067, 6.3483], ['Ruurlo', 52.0883, 6.45],
  ['Eibergen', 52.1, 6.6486], ['Borculo', 52.1158, 6.5225], ['Neede', 52.1342, 6.6139],
  ['Vorden', 52.105, 6.3092], ['Lochem', 52.1617, 6.4111], ['Zutphen', 52.1383, 6.2014],
  ["'s-Heerenberg", 51.8769, 6.25],
];
