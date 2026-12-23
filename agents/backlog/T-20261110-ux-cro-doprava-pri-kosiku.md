---
id: T-20261110-ux-cro-doprava-pri-kosiku
nazov: Informácia o doprave, termíne a platbách pri tlačidle Do košíka
rola: ux-cro
stav: hotovo
priorita: 2
vytvoril: ux-cro
vytvorene: 2026-11-10
zavisi-od: [T-20261110-ux-cro-ramec-ab-testov]
experiment:
---

## Prečo

Pri cene je len odkaz na možnosti doručenia. Chýba cena dopravy, termín a spôsoby platby.

## Čo spraviť

Navrhnúť blok s existujúcimi podmienkami (nič sa nemení, len zobrazuje) a spustiť ako A/B test.

## Hotové, keď

Test beží alebo je vyhodnotený.

## Priebeh

- 2026-11-10: Založené z prieskumu prvého dňa.
- 2026-11-30 (ux-cro): Kontrola živého webu: riadok „Doprava od 4,90 €, doručenie od 2 dní“ je už pri cene (balík premiumstore-bundle-20261009.js), v košíku je poznámka o doprave. Pôvodný test „blok vs bez bloku“ by znamenal skryť existujúcu informáciu polovici zákazníkov, preto ho nespúšťam. Zostáva chýbať spôsoby platby a čas expedície pri tlačidle. Úloha sa zužuje na test B = doplnený riadok s platbami a časom expedície (údaje len z existujúcich podmienok na stránke Doprava a platba, nič sa nevymýšľa). Cieľ podľa RULES časť 9: objednávky zo Shoptetu. Čaká na meranie variantov v GA4 (A/A bez verdiktu, nerozhodne), preto zatiaľ nespúšťať; návrh poslať hlavnému agentovi.
- 2026-12-07 (ux-cro): Podľa Martinovho rozhodnutia z 30. 11. sa nesmie sľubovať doba doručenia (zmienky „od 2 dní“ sú z webu odstránené). Test B preto bude len spôsoby platby a cena dopravy, bez doby doručenia a bez času expedície. Stále čaká na dimenzie variant a experiment_id v GA4.
- 2026-12-23 (ux-cro): Uzavreté. Martin 22. 12. schválil a nechal nasadiť blok pri košíku všetkým bez A/B testu (cena dopravy, orientačná doba doručenia podľa jeho znenia).
