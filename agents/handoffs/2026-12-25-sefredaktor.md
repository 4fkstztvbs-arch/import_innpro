---
datum: 2026-12-25
rola: sefredaktor
---

## Hotové

- Založená rola sefredaktor (roles/sefredaktor.md, standards/clanok-poradna.md, content/redakcny-plan.md, config.json, ROUTINES.md, README.md).
- Prvý článok publikovaný: „Ako vybrať prenosnú elektrickú stanicu: kapacita a výkon“, Shoptet blog id 16, https://www.premiumstore.sk/poradna/ako-vybrat-prenosnu-elektricku-stanicu--kapacita-a-vykon/ (HTTP 200, obrázky z CDN fungujú). Štyri produkty (VTOMAN FlashSpeed 600, Allpowers S2000 Pro, Fossibot F2400 a F3600 Pro), fakty z popisov produktov v Shoptete, bez cien.

## Zistenia

- Shoptet MCP neumožňuje nastaviť meta titulok a popis článku, preto sa nastavujú v administrácii cez Chrome (rola beží vo vlákne s Chrome). Článok 16 ich má nastavené a overené v zdroji stránky: titulok „Ako vybrať prenosnú elektrickú stanicu | PremiumStore.sk“, popis „Ako vybrať prenosnú elektrickú stanicu: koľko Wh a W potrebujete, aká batéria je lepšia a ako ju nabíjať. Porovnanie 4 modelov s parametrami.“
- Existujúce články nemajú meta údaje (id 8 má prázdne). Zadať úlohu pre seo.
- Allpowers R1500 LITE je „detail-only“ a vypredaný, do článkov sa nedáva.
- Pred napísaním článku overiť skladovosť: pole `availabilityWhenSoldOut` ("Skladom" / "Vypredané") a viditeľnosť.
- Chýba článok Čo kúpiť v decembri; plán začína Čo kúpiť v januári.

## Pre iné roly

- seo: zadať frázy pre články (úloha `T-*-sefredaktor-*`), doplniť meta pri článkoch 8, 11, 14, 16.

## Kde pokračovať

Ďalší beh (utorok 29. 12. 09:17, v týždni 28. 12. až 3. 1. sa nasadia 2 články, 29. 12. a 31. 12.): téma „Čo kúpiť v januári“ z content/redakcny-plan.md. Overiť dopyt cez get_search_opportunities, skontrolovať blog_articles_list, vybrať 6 až 8 viditeľných produktov so stavom Skladom. Po nasadení v pláne zmeniť stav a doplniť URL.
