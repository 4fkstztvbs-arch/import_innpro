---
id: E-20261229-pdp-rozhodovanie
nazov: Presné údaje a kompatibilné doplnky pri nákupe
typ: pred-po
rola: ux-cro
stav: pripraveny
uloha:
start:
vyhodnotenie:
metrika: Pomer pridania do košíka k zobrazeniu produktu
verdikt:
---

## Hypotéza
Presnejšie rozhodujúce parametre, priamy odkaz na doložené príslušenstvo alebo farebný variant a odstránenie preukázanej vizuálnej duplicity skrátia cestu k nákupu a zmiernia neistotu. Nejde o nový obsah, cenu/dostupnosť, štruktúru dát alebo košík. Preukázaná informačná chyba Whirlpoolu (interných 16 kg zobrazených ako fyzická hmotnosť) sa opravuje v prezentácii.

## Rozsah
Pilot iba na deviatich presne overených URL + SKU + GTIN, mimo šiestich existujúcich registrov TEST/KONTROLA. Všetky ostatné produkty použijú pôvodnú logiku. Ottocast 087844 ostáva nedotknutý (TEST v staršom registri). Kategóriový výber údajov iba na troch pilotných modeloch (Whirlpool, AX12, Datapower). Žiadna zmena globálnej indexácie.

- KB_100002203672 | 8003437062643 | https://www.premiumstore.sk/whirlpool-wpd-0736w-ads-ee/
- KB_100001956886 | 4895252500875 | https://www.premiumstore.sk/tp-link-archer-ax12-wifi-router/
- AT_ATO-R615B | 8596425220946 | https://www.premiumstore.sk/akumulator-lipo-3-7v-200ma-502025-nabijeci-baterie-li-pol/
- 084338 | 6975116295678 | https://www.premiumstore.sk/bezdrotova-nerezova-fontana-davkovac-vody-pre-psov-a-macky-3-2-l-rojeco/
- 082720 | 6975377554880 | https://www.premiumstore.sk/smartring-ringconn-air-gen-2--velkost-10--strieborna-galaxia/
- 082730 | 6975377554873 | https://www.premiumstore.sk/smartring-ringconn-air-gen-2--velkost-10--zlata/
- 081492 | 6972884752426 | https://www.premiumstore.sk/catlink-open-x-inteligentna-samocistiaca-toaleta-pre-macky--biela/
- 081493 | 6972884752433 | https://www.premiumstore.sk/catlink-open-x-inteligentna-samocistiaca-toaleta-pre-macky--siva/
- 081494 | 6972884752365 | https://www.premiumstore.sk/catlink-open-x-vrecka-do-toaletnych-misiek/

Kontrolnú skupinu aspoň ôsmich porovnateľných produktov mimo aktívnych SEO experimentov vyberie rola meranie pred rozšírením; tento prípravný záznam sa nepovažuje za spustený experiment. Vyhodnocovanie pred/po na pilotných URL doplní porovnanie s vopred určenou kontrolou, nie tvrdenie o príčinnej súvislosti. Žiadne nové udalosti/zmeny GTM, GA4 ani cookie bez samostatného schválenia. Záznam zmien: Z-20261229-ux-cro-pdp-rozhodovanie.

## Obdobia a metriky
- Pred/po 28 uzavretých dní pri rovnakých dňoch v týždni od overeného nasadenia (minimálne 14 dní), sviatočný vplyv výslovne zaznamenať.
- Primárne pomer pridania do košíka k zobrazeniu produktu pri zhodnej definícii; skontrolovať GA4 zber. Počet predajov/objednávok zo Shoptetu, nie z GA4. Kliky na existujúce odkazy a odporúčané príslušenstvo pomocou dostupných existujúcich údajov, inak kvalitatívna kontrola bez odhadu.
- Poistky: žiadne zmenené ceny, dostupnosť, URL, GTIN/SKU, native Product/Offer údaje, galéria či nákupný formulár; žiadne blokovanie CTA; bez horizontálneho presahu, chyby skriptu, kontrast/touch target minimálne 44 px pre nové odkazy. Dôležité poklesy CTR/pozície/konverzie podľa agents/config.json.
- Dôležité súbežné zmeny: redizajn 24.12., checkout 25.12., preklady a obsah, nočné importy a paralelný pilot Merchant. Vyhodnotenie nepovažovať za izolovanú kauzalitu.

## Návrat a overenie
Vrátiť iba tento diff JS/CSS na vetve a po schválení publikovať predchádzajúci vedľajší stav. Nerevertovať celú vetvu, ak obsahuje schválenú nezávislú dopravu. Pred merge vyžadovať aktuálny rebase, plný repozitárový test, nezávislý desktop/mobile preview a následne overiť živé URL, košík bez odoslania objednávky a natívne údaje. Sledovať nočný import bez prepísania údajov. Stav ostáva pripravený, kým meranie nepotvrdí baseline/kontrolu a hlavný agent overí nasadenie.
