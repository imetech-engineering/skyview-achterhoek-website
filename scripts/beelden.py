"""Maakt alle webafbeeldingen uit de originele dronefoto's.
Gebruik: python scripts/beelden.py <map met originele .webp of .jpg>
Uitvoer: static/img/<naam>-<breedte>.avif en .webp, plus src/beelden.json met maten."""
import glob, json, os, sys
from PIL import Image

BRON = sys.argv[1]
UIT = 'static/img'
# naam: (deel van de bestandsnaam, uitsnede in pixels van het origineel of None)
BEELDEN = {
    'watertoren-dorp-achterhoek': ('20230119_160322', None),
    'boerenland-houtwallen-achterhoek': ('20230119_153856', None),
    'woonwijk-winter-achterhoek': ('20230119_153700', None),
    'zonnestralen-boerenland-achterhoek': ('20230121_101016', None),
    'watertoren-achterhoek': ('20230317_183756', None),
    'vaart-zonsondergang-achterhoek': ('20230412_193350', None),
    'bosmeer-naaldbos': ('20230705_124748', None),
    'bruggen-bosmeer': ('20230705_124918', None),
    'bergweg-bos': ('20230705_125254', None),
    'alpenmeer-dorp': ('20230805_161708', None),
    'boerderij-leien-dak': ('20230806_170934', None),
    'bergmeer-oever-dorp': ('20230809_114012', None),
    'alpenmeer-vallei': ('20230809_114024', None),
    'bergkam-sneeuw': ('20240923_120110', None),
    'bergmeer-sneeuwtoppen': ('20250601_120034', None),
    'koeien-van-boven': ('20250609_120908', None),
    # uitsnedes: laten zien wat er in een enkele foto zit
    'leien-dak-detail': ('20230806_170934', (860, 420, 2620, 1410)),
    'nieuwbouw-daken-achterhoek': ('20230119_153700', (1180, 860, 2780, 1760)),
    'huis-van-dichtbij': ('20230119_153700', (1000, 1030, 2200, 1705)),  # scherpe laag voor de hoogteschuif
}
BREEDTES = (640, 1200, 2000)
# begin met de bestaande maten: de foto's van de drones zelf (dji-*) komen niet uit deze map
maten = json.load(open('src/beelden.json'))
for naam, (deel, snede) in BEELDEN.items():
    pad = sorted(glob.glob(f'{BRON}/*{deel}*'))[0]
    im = Image.open(pad).convert('RGB')
    if snede: im = im.crop(snede)
    breedtes = [b for b in BREEDTES if b < im.width] + ([im.width] if im.width < 2000 else [])
    for b in breedtes:
        k = im.resize((b, round(im.height * b / im.width)), Image.LANCZOS)
        k.save(f'{UIT}/{naam}-{b}.avif', quality=52, speed=4)
        k.save(f'{UIT}/{naam}-{b}.webp', quality=72, method=6)
    maten[naam] = {'b': breedtes, 'w': im.width, 'h': im.height}
# hele foto op volle resolutie, alleen voor de loep
im = Image.open(glob.glob(f'{BRON}/*20230806_170934*')[0]).convert('RGB')
im.save(f'{UIT}/boerderij-loep-4000.webp', quality=62, method=6)
json.dump(maten, open('src/beelden.json', 'w'), indent=1)
