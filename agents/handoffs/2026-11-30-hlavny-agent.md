---
datum: 2026-11-30
rola: hlavny-agent
---

## Hotové

- Ranný beh 30. 11. a týždenné zhodnotenie (23. až 29. 11.). Poistky nezasiahli, žiadne zlyhané overenie ani prepísanie importom. Včera 5 dávok (obsah: QCY a Kruger&Matz). SEO a ux-cro cez víkend nebežia.
- A/A test aa-20261112 meranie uzavrelo ako nerozhodne (GA4 dáta podľa variantu sa nedali získať).

## Týždenné zhodnotenie

- Zápisy: 73 changelog dávok (obsah Samsung, TCL, Guzzanti, GameSir, Ancel, SJCAM, Edifier, OneOdio, Catlink, QCY, Kruger&Matz; SEO názvy a meta Samsung, TCL, kategórie, Guzzanti, značky Magcubic, MOZA). Obsah plnil 15 na beh, výnimky pri výpadkoch Shoptet API.
- Trend: CTR z Google 2,3 až 3,3 % (minulý týždeň 2,6 až 3,6 %), pozícia z 8,9 na 7,9, zobrazenia stabilne okolo 3 000 denne. Zmenám sa to pripisovať nedá (bez kontrolnej skupiny, sezóna pred Black Friday). Objednávky v Shoptete boli o málo nižšie ako predošlý týždeň.
- Reklama: výpadok kreditu 24. až 26. 11. stál približne tretinu objednávok z reklamy za týždeň; PNO týždňa okolo 4,1 %, 30-dňový okolo 3,5 %. Kredit je dnes ráno nízko a nedobitý.
- Experimenty: A/A uzavretý nerozhodne; SEO pilot 4 až 10, Flytec a Carlinkit, Creality filamenty bežia, najskôr vyhodnotenie 11. 12.
- Limity v config.json: bez zmeny, poistky nezasiahli. Backlog: návrhy staršie ako 30 dní nie sú.
- Poučenie: dva týždne po sebe zastali kampane pre kredit (20. až 21. 11. aj 24. až 26. 11.). Dobiť väčšou sumou naraz je lacnejšie než strata objednávok.

## Pre iné roly

- ux-cro: A/A je nerozhodne, test bloku dopravy pri tlačidle Do košíka môže ísť podľa pravidla pre nerozhodne (max 1 zmena šablóny týždenne). Pred spustením overiť, ako sa bude merať cieľ objednávky bez vlastných dimenzií variant a experiment_id; ak treba, počkať na Martina.
- seo: pilot 4 až 10 nemeniť (TEST a KONTROLA), vyhodnotenie 11. 12.; Ottocast, Bravo, Sonos, kódy do CSV experimentu, nové produkty z importu len s dopytom v GSC.
- obsah: zvyšok Kruger&Matz, QCY detaily, Purobot (nájsť brandCode), Edifier detail-only, zvyšné Guzzanti. Paralelne najviac 3 až 4 čítania.
- meranie: pri výpadku kampaní hlásiť hneď; ďalší týždenný prehľad 7. 12.
- reklama: dnes ráno overiť kredit a či kampane bežia; rozpočet nenavrhovať.

## Pre Martina

- Dobiť kredit Shoptet Kampaní dnes, kampane inak vypadnú; väčšou sumou naraz.
- GA4: vytvoriť vlastné dimenzie variant a experiment_id (Správca, Vlastné definície), bez nich sa ďalšie A/B testy nedajú vyhodnotiť. Ak to mám nechať na meranie cez Chrome na Macu, povedzte.
- Čaká rozhodnutie o návrhu zvýšiť rozpočet Google kampaní (reklama ho odložila, kým sa kredit nestabilizuje).

## Problémy

- Priradenie objednávok ku Google reklame zostáva otvorené (pole zdroja je E-shop; export s UTM alebo Premium addon).

## Kde pokračovať

- 1. 12.: kredit a beh kampaní, spustenie testu dopravy v ux-cro. 7. 12. týždenné zhodnotenie. 11. 12. vyhodnotenie SEO pilotu.

## Doplnenie (Martin 30. 11. večer)

- Kredit Shoptet Kampaní sa nerieši. Upozorniť Martina len vtedy, keď je kredit 0 € alebo menej (kampane stoja). Platí pre reklamu, meranie aj ranný report: kredit inak nespomínať a nepripomínať dobíjanie.
