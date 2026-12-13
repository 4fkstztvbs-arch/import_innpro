---
id: E-20261112-seo-pilot-pozicie-4-10
nazov: Pilot titulkov a meta popisov na pozíciách 4 až 10
typ: seo-skupiny
rola: seo
stav: vyhodnotene
uloha: T-20261110-seo-pilot-pozicie-4-10
start: 2026-11-13
vyhodnotenie: 2026-12-13
metrika: CTR
verdikt: nerozhodne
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

Formálny verdikt (meranie, 13. 12.): **nerozhodne**. Podklad je predbežné vyhodnotenie roly seo z 13. 12. (Search Console, nástroj `experiment-stats.js seo`, bez zmeny čísel). Meranie nezopakovalo výpočet z jednotlivých URL, výsledok prevzal z vyhodnotenia seo.

- TEST (8 stránok): CTR 5,5 % → 7,7 %. KONTROLA (6 stránok): CTR 4,3 % → 4,1 %. Rozdiel rozdielov +2,35 p. b., p 0,23. Bez jednej najsilnejšej stránky TEST +1,2 p. b.
- Hypotéza (+1,5 p. b.) sa nepotvrdila ani nevyvrátila. Kontrola má 6 stránok, minimum sú 8.
- Poistky: 6 z 8 TEST stránok malo po zmene výrazne menej zobrazení. Vplyv sezóny a Black Friday nie je vylúčený.
- Čistota: dve KONTROLNÉ stránky (VITURE Pro 2, GL.iNet Flint 2) mali 9. 12. zmenený názov. Ich vylúčenie by menilo výsledok, nerobí sa to pri verdikte.
- Odporúčanie: ak sa pilot ďalej sleduje, rozšíriť skupiny na aspoň 15 stránok každú a vyhodnotiť na CTR. Nové skupiny zapisovať samostatným experimentom.

## Poznámka seo k čistote experimentu (11. 12.)

- Pri hľadaní príležitostí som 9. 12. zmenil v KONTROLE len názov produktu (nie titulok ani meta) u VITURE Pro 2 (Z-20261209-seo-viture-pro-2) a GL.iNet Flint 2 (Z-20261209-seo-glinet-flint-2). Pri týchto dvoch stránkach treba pred vyhodnotením zvážiť vylúčenie z KONTROLY alebo ich porovnať samostatne. Beryl AX, Samsung HW-B420F, Magcubic HY350MAX, Creality a GMKtec EVO X3 som len skontroloval, bez zmeny.
- Odteraz seo pred zmenou stránky overí, či nie je v CSV experimentu.

## Predbežné vyhodnotenie seo (13. 12., na Martinovu žiadosť mimo rozvrhu)

Zdroj: Search Console (stránky), obdobia pred 16. 10.–12. 11. a po 14. 11.–11. 12., nástroj `experiment-stats.js seo`; VITURE Pro 2 a GL.iNet Flint 2 vylúčené (zmena názvu 9. 12.). Stránky bez riadku v Search Console po zmene = 0 zobrazení (Hori).

- TEST (8 stránok): CTR 5,5 % → 7,7 % (+2,1 p. b.), pozícia 6,2 → 4,9. KONTROLA (6 stránok): CTR 4,3 % → 4,1 % (−0,2 p. b.), pozícia 6,2 → 6,6. Rozdiel rozdielov +2,35 p. b. (z 1,19, p 0,23): nevýznamné, verdikt nástroja „nerozhodne“. Kontrola má len 6 stránok (< minStranok 8).
- Zisk TEST ťahá takmer celý jedna stránka: Ottocast OttoAIBox P3 Pro (16 → 31 klikov, pozícia 4,2 → 3,9). Bez nej TEST: CTR 4,2 % → 5,4 % (+1,2 p. b.), teda pod prahom 1,5 p. b.
- Poistky (zobrazenia): 6 z 8 TEST stránok má výrazne menej zobrazení ako kontrola (Samsung QE65QN990F, HOTWAV A17 Pro Max oranžový, Amiko Mini HD365, Geekom A7MAX, Roborock Saros 20 Flow, Hori Apex). U HOTWAV sa zobrazenia presunuli na farebné varianty (iné URL), Amiko má novú českú duplicitu (bez Wi-Fi). Vplyv sezóny a Black Friday na zobrazenia nevylúčený.
- Odporúčanie: verdikt „nerozhodne“, hypotézu +1,5 p. b. nepotvrdiť ani nezamietnuť; ak sa pokračuje, rozšíriť TEST/KONTROLA na ≥ 15 stránok každá a vyhodnotiť na CTR s vylúčením najsilnejšej stránky. Formálny verdikt zapíše meranie.
