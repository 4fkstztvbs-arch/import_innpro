---
id: E-20261222-ux-blok-pri-kosiku
nazov: A/B test jednoduchšieho bloku okolo tlačidla Do košíka
typ: ab-web
rola: ux-cro
stav: zruseny
uloha: T-20261222-ux-cro-jednoduchsi-blok-pri-kosiku
start: 2026-12-22
vyhodnotenie: 2027-01-19
metrika: konverzia
verdikt: nerozhodne
---

## Hypotéza

Ak bude blok okolo tlačidla pokojnejší (dva zarovnané riadky Dostupnosť a Doprava, väčšia cena, poradňa pod popisom), viac návštevníkov pridá produkt do košíka, pretože sa v ňom ľahšie zorientujú.

## Skupiny

- Vetva A: pôvodný blok. Vetva B: nový blok. Náhodné zaradenie 50 : 50 skriptom `assets/ux/premiumstore-experiment-20261222-v3.js`, v GA4 `ps_experiment` s `experiment_id` = `blok-20261222`.
- Záznam zmeny: Z-20261222-ux-cro-blok-pri-kosiku.

## Obdobia

- Od 2026-12-22. Predvianočné a sviatočné dni sú neobvyklé, preto vyhodnotenie najskôr po 4 týždňoch.

## Vyhodnotenie

Dopĺňa meranie: pridania do košíka a konverzia podľa vetvy, kliky na dopravu v Clarity (tag `ps_exp_blok-20261222`).

## Priebeh vyhodnotenia

2026-12-22: Test zrušený v deň spustenia na Martinov pokyn, blok je zapnutý všetkým. Údaje sa nevyhodnocujú. Porovnanie pred a po urobí meranie (pridania do košíka).
