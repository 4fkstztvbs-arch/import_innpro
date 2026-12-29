# Kategórie mimo stromu — monacor

Kontrola z 2026-12-29 02:22 UTC.

Tieto kategórie feed zapisoval, ale v strome neexistujú. Shoptet by ich pri
importe vytvoril, preto boli **skrátené na najhlbšieho existujúceho predka** (produkty
zostali v ponuke, len o úroveň vyššie).

Zaradenie treba doriešiť: buď opraviť `categoryRenamesByPath` daného dodávateľa, alebo
kategóriu vedome pridať do Shoptetu a obnoviť `data/known-categories.json` cez
`node scripts/build-known-categories.js`.

| Kategória mimo stromu | Produktov | Zaradené namiesto toho do | Príklad produktu |
|---|---|---|---|
| `Profesionálna audio technika > Nové produkty` | 109 | `Profesionálna audio technika` | Monacor PA-4125DX 4-zónový multifunkčný mixážny zosilňovač,  |
| `Profesionálna audio technika > Svetlá` | 24 | `Profesionálna audio technika` | Monacor PL-1218 Linolové žiarovky 18 W |
| `Profesionálna audio technika > JTS` | 15 | `Profesionálna audio technika` | JTS CM-22G6B Závesný kondenzátorový mikrofón |
| `Profesionálna audio technika > Svetlá > Lasery` | 13 | `Profesionálna audio technika` | BoomTone DJ KUB255RGB Multicolor laser |
| `Profesionálna audio technika > Pódium, diskotéka, DJ > Predzosilňovače audio` | 9 | `Profesionálna audio technika > Pódium, diskotéka, DJ` | IMG Stage Line HPR-6 Efektívny slúchadlový stereo zosilňovač |
| `Profesionálna audio technika > Káble, konektory a redukcie > Neutrik` | 8 | `Profesionálna audio technika > Káble, konektory a redukcie` | Neutrik NA-3FJ NEUTRIK adaptéry XLR/6.3 mm stereo jack |
| `Profesionálna audio technika > Výpredaj` | 8 | `Profesionálna audio technika` | DIV TWIST-30LED Kompaktná LED otočná hlava |
| `Profesionálna audio technika > Ozvučenie kostola` | 8 | `Profesionálna audio technika` | LAUD OPTIMA-380/W Smerová nástenná kolóna Biela |
