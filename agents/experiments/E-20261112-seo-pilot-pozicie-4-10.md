---
id: E-20261112-seo-pilot-pozicie-4-10
nazov: Pilot titulkov a meta popisov na pozíciách 4 až 10
typ: seo-skupiny
rola: seo
stav: bezi
uloha: T-20261110-seo-pilot-pozicie-4-10
start: 2026-11-13
vyhodnotenie: 2026-12-11
metrika: CTR
verdikt:
---

## Hypotéza

Ak na produktových stránkach, ktoré sú v Googli na pozíciách 4 až 10 s nízkym CTR, prepíšeme SEO titulok a meta popis podľa pravidiel roly seo (model a typ produktu na začiatku, jeden overený prínos, bez textu o dostupnosti), CTR sa zvýši o aspoň 1,5 p. b. oproti kontrolnej skupine, pretože výsledok lepšie zodpovedá hľadanému modelu.

## Skupiny

- TEST: 8 stránok (zapísané 12.–13. 11.), KONTROLA: 8 stránok. Pôvodne 13/14 vybraných z Search Console (13. 10.–9. 11., pozícia 4 až 12, najmenej 30 zobrazení, striedavé rozdelenie po dvojiciach). Päť TEST stránok sa nepodarilo dohľadať v Shoptete (bose earbuds, electrolux 600 sensicare, la-1012, ottocast cp82, nokia box 8000), preto vypadli. Z KONTROLY vypadla Samsung QE65S90H (upravená 13. 11. v inej zmene) a zvyšné stránky okrem 8 s najpodobnejšími zobrazeniami. Hlavný agent 16. 11. schválil spustenie s 8/8 (minStranok v config.json je 8). Vylúčené sú aj stránky z CTR vlny 2, kategórie, značky, poradňa a produkty so súbežnou zmenou.
- Zoznam: `E-20261112-seo-pilot-pozicie-4-10-skupiny.csv` (kódy sa dopĺňajú pri zápise, URL sa nemení).
- Záznamy zmien: dopĺňa sa pri zápise (Z-...).

## Obdobia

- Pred: 2026-10-16 až 2026-11-12 (28 dní)
- Po: 2026-11-14 až 2026-12-11 (28 dní)

## Vyhodnotenie

Dopĺňa meranie: výstup z `experiment-stats.js`, zásahy poistiek, súbežné vplyvy (Black Friday, vianočná sezóna), verdikt a odporúčanie.

## Poznámka seo k čistote experimentu (11. 12.)

- Pri hľadaní príležitostí som 9. 12. zmenil v KONTROLE len názov produktu (nie titulok ani meta) u VITURE Pro 2 (Z-20261209-seo-viture-pro-2) a GL.iNet Flint 2 (Z-20261209-seo-glinet-flint-2). Pri týchto dvoch stránkach treba pred vyhodnotením zvážiť vylúčenie z KONTROLY alebo ich porovnať samostatne. Beryl AX, Samsung HW-B420F, Magcubic HY350MAX, Creality a GMKtec EVO X3 som len skontroloval, bez zmeny.
- Odteraz seo pred zmenou stránky overí, či nie je v CSV experimentu.
