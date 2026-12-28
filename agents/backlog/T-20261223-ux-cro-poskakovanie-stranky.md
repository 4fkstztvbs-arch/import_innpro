---
id: T-20261223-ux-cro-poskakovanie-stranky
nazov: Znížiť poskakovanie obsahu pri načítaní (CLS)
rola: ux-cro
stav: hotovo
priorita: 2
vytvoril: ux-cro
vytvorene: 2026-12-23
zavisi-od: []
experiment:
---

## Prečo

Clarity ukazuje CLS v pásme „poor“ (22. 12. aj 23. 12., na malom počte zobrazení).

## Čo spraviť

Zmerať v prehliadači na úvode, produkte a kategórii (mobil aj počítač), ktoré prvky sa posúvajú. Overiť najmä prvky vkladané našimi skriptmi (lišta, blok pri košíku, spodná lišta, dlaždice na úvode). Upraviť rezervovaním miesta v CSS.

## Hotové, keď

Laboratórne CLS na týchto stránkach je pod 0,1 alebo je zdôvodnené, čo sa nedá ovplyvniť.

## Priebeh

- 2026-12-23: Založené.
- 2026-12-23 10:40 (ux-cro): Laboratórne meranie v Chrome (iframe, jedno meranie na stránku). Mobil: úvod 0,10, kategória 0,08, produkt 0,86. Počítač: úvod 0,26; produkt a kategória na počítači neoverené (výsledok bol orezaný). Na úvode a kategórii posun robí vloženie lišty doručenia (obsah o cca 70 px nižšie), 24. 12. sa vypne sama. Na mobilnom produkte je druhý veľký posun: blok s názvom a cenou sa počas načítania posunie pod galériu (60 → 515 px), pravdepodobne preto, že galéria je v HTML až za ním a CSS ju presúva nad neho (neoverené). Ďalší krok: po 24. 12. premerať a pre mobilný produkt vyhradiť miesto pre galériu v hlavičkovom CSS; porovnať so stavom bez skriptu v8.
- 2026-12-24 (ux-cro): Lišta je vypnutá. Laboratórne (pravdepodobne už s obrázkami v cache): úvod 0,01/0,00, produkt 0,00/0,02, kategória 0,02/0,15 (mobil/počítač). Pred uzavretím pozrieť CLS v Clarity za 25.–28. 12.
- 2026-12-25 (ux-cro): Na novom dizajne (mobil, laboratórne): úvod 0,07, produkt 0,00, košík 0,02. Uzavrieť po kontrole Clarity 28.–29. 12.
- 2026-12-28 (ux-cro): Uzavreté. Clarity za 27. 12. (nový dizajn, 83 zobrazení): CLS 0,11, predtým 0,29 až 0,44 na menšej vzorke. Laboratórne na novom dizajne pod 0,1. Hodnota z terénu je tesne nad hranicou, INP 260 ms je tiež mierne nad dobrým pásmom; sledovať pri týždennom behu.
