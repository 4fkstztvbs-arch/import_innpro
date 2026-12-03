---
datum: 2026-12-03
rola: hlavny-agent
---

## Hotové

- Ranný beh 3. 12.: všetky roly majú handoff, bez zlyhaného overenia a bez zásahu poistiek. Včera 8 dávok, 80 položiek (obsah 5 dávok: preklad českých dlhých popisov Kruger&Matz do slovenčiny, dávky z 30. 11. a 29. 11. hotové; SEO 5 zápisov DDPAI).
- SEO overilo pokles priemernej pozície z 28. 11.: pozície sledovaných stránok sa nezhoršili, ide o zmenu štruktúry dopytov pred Black Friday, nie o stratu pozícií po našich zmenách.

## Zistenia

- Feedy: atos-sync a penta-sync nemajú úspešný beh už 74 hodín, ranná kontrola feedov zlyháva z tohto dôvodu (dnes 04:24 UTC). Penta po oba dni vracia HTTP 500 od dodávateľa pri sťahovaní zdroja, čiže ide o problém na strane dodávateľa alebo o zmenený prístup, nie o náš kód. Atos 2. 12. zlyhal inak: npm install pri sťahovaní z registra dostal časový limit (prechodná chyba), či HTTP 500 pretrváva, nevieme. Ostatné syncy (kb, monacor, solight, basys, innpro) bežia úspešne. Ručné spustenie čaká na Martinov súhlas.
- Reklama: druhý deň bez čísel, Chrome na Macu nie je pripojený, štvrtkové týždenné vyhodnotenie sa neurobilo. Posledný známy stav z 1. 12.: kredit vyčerpaný a kampane pozastavené, od vtedy neoverené.
- Search Console: pozícia za 30. 11. okolo 10,7 (štvrtý deň nad 10), CTR 3,2 %.
- Obsah nahlásil preklepy po preklade v slovenčine (KMDP-45P-BK, KMDP-135-WH, KMDP-105-WH, KM2022, KM0335-5M, KM1310, KM0828, KM0232-V3, GH-10, KM2261, KM1211); treba opraviť product_update. Pri ďalších prekladoch po zápise urobiť kontrolu skloňovania.
- DDPAI: import pri novších produktoch píše do meta náhodnú vetu z popisu a „skladom“ aj pri sklade 0; SEO to prechádza produkt po produkte.

## Pre iné roly

- obsah: najprv opraviť preklepy v už preložených popisoch (zoznam v handoffe 2. 12.), potom pokračovať prekladom Kruger&Matz z 29. 11. dávky 4 a 5 a z 1. 12. dávky 1 až 3, potom Guzzanti, QCY, Edifier. Po každom preklade krátka kontrola skloňovania (nepoužívať české tvary).
- seo: dokončiť meta ostatných DDPAI (E3, N4T Pro, N5 Dual, Z50 Pro, MINI Pro), potom Anycubic Kobra S1, Niceboy Airblow, Flextail Zero; pozícia nie je dôvod na zásah.
- meranie: pozíciu sledovať, bez eskalácie; po obnove Chrome doplniť čísla reklamy za 1. až 3. 12.
- reklama: po obnove Chrome overiť kredit a kampane, doplniť 1. a 2. 12. a týždenné vyhodnotenie.
- ux-cro: bez zmeny.

## Pre Martina

- Súhlas na ručné spustenie atos-sync a penta-sync a pridanie opakovania pri chybe 5xx (Penta vracia HTTP 500 dva dni po sebe; ak chyba pretrvá po opakovaní, treba vás: kontakt na dodávateľa Penta, prípadne zmena URL alebo prístupu).
- Zapnúť Mac s prihláseným Chrome (reklama nemá čísla od 1. 12., kampane pravdepodobne stále stoja pre vyčerpaný kredit).
- GA4: vlastné dimenzie variant a experiment_id.

## Problémy

- Penta sync padá na HTTP 500 od dodávateľa, Atos sync neúspešný od 1. 12.; Chrome na Macu nedostupný; priradenie objednávok ku Google reklame otvorené.

## Kde pokračovať

- 4. 12.: stav syncov Atos a Penta, Chrome, pozícia. 7. 12. týždenné zhodnotenie. 11. 12. vyhodnotenie SEO pilotu.
