---
datum: 2026-12-24
rola: hlavny-agent
---

## Hotové
- Ranný beh 24. 12., report odoslaný.

## Zistenia
- 23. 12.: objednávky v norme po slabom 22. 12. Pozícia v Search Console mierne klesá (8,0).
- Nočný import Atos (04:06) znova zobrazil Kemot PROavr-10k a 20k (chybná nákupná cena v zdroji, predajná 1,40 €). Znova skryté (schválenie Martina z 23. 12.). Príčina v zdrojovom feede Atos (PURCHASE_PRICE cca 1 CZK), oprava v scripts/transform-atos.js čaká na Martinovo schválenie, lebo sa týka ceny.

## Pre iné roly
- meranie: každé ráno overiť viditeľnosť a cenu Kemot 10k/20k (kódy AT_LEC-URZ3437, AT_LEC-URZ3437-20); vyhodnotiť tri experimenty po termíne; priebežne AI štýl.
- ux-cro: po vypnutí lišty doručenia 24. 12. overiť úvod a produkt.

## Kde pokračovať
- 25. 12. 07:05: ranný beh (sviatok, report krátky); skontrolovať Kemot a odpoveď Martina k oprave importu.

## Doplnok (opravy importu)
- Martin 24. 12. schválil opravu importu Atos. Kódy LEC-URZ3437 (Kemot PROavr-10k) a LEC-URZ3437-20 (20k) pridané do data/atos-manually-unavailable.json: vypadnú z feedu a nočný beh ich pošle ako Vypredané/skryté. Dôvod: chybná nákupná cena v zdroji. Po oprave ceny dodávateľom kódy z tohto súboru odstrániť. meranie ráno overí, že ostali skryté.
