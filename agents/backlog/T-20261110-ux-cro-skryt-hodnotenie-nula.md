---
id: T-20261110-ux-cro-skryt-hodnotenie-nula
nazov: Skryť hodnotenie 0,0 pri produktoch bez recenzií
rola: ux-cro
stav: hotovo
priorita: 2
vytvoril: ux-cro
vytvorene: 2026-11-10
zavisi-od: [T-20261110-seo-json-ld-a-hodnotenie]
experiment:
---

## Prečo

Produkty bez recenzií ukazujú „0,0 z 5, neohodnotené“, čo pôsobí negatívne.

## Čo spraviť

Skryť modul cez `assets/ux/`, keď produkt nemá recenzie. Zosúladiť s úlohou SEO o štruktúrovaných dátach.

## Hotové, keď

Modul sa pri nule nezobrazuje a rozšírené výsledky nie sú poškodené.

## Priebeh

- 2026-11-10: Založené z prieskumu prvého dňa.

- 2026-11-30 (ux-cro): Na živej produktovej stránke je prázdne hodnotenie už skryté (trieda ps-no-rating). Úloha hotová, nič ďalšie netreba. Pripojenie odznaku Heureka na domovskú stránku je odložené (Heureka sa dočasne nerieši).
