---
datum: 2026-12-01
rola: hlavny-agent
---

## Hotové

- Ranný beh 1. 12.: všetky roly majú handoff, bez zlyhaného overenia a bez zásahu poistiek. Včera 8 dávok, 78 položiek (obsah 5 dávok Kruger&Matz po 15; SEO značky Bravo a Crockpot, Cycplus AS200 Pro). Obsah mal 30. 11. večer výpadok konektora Shoptet, po opätovnom prihlásení dobehol dávku.
- Martin schválil a iné vlákno vykonalo odstránenie sľubov doručenia „od 2 dní“ z eshopu: meta popisy 227 značiek a 264 kategórií, úvod domovskej stránky a riadok pri cene produktu (teraz len doprava). Skripty zlúčené (PR 317), nové pravidlo v štandardoch (PR 318). Kontrola všetkých značiek a kategórií: 0 zvyškov. Ceny, viditeľnosť a dostupnosť sa nemenili. Agenti už doručenie nesmú sľubovať.

## Zistenia

- Reklama: kredit Shoptet Kampaní je vyčerpaný, Google kampane sú od rána 1. 12. pozastavené. Podľa Martinovho pravidla (upozorniť len pri 0 € a menej) ho upozorňujem.
- Search Console: pozícia za 28. 11. skočila z 7,9 na 10,9 (nefinálne), CTR 2,9 %. Môže ísť o oneskorené dáta; meranie overí 2. 12. Úprava meta popisov značiek a kategórií 30. 11. sa do dát za 28. 11. ešte nepremietla, takže s ňou súvisieť nemôže.
- ux-cro: overilo, že pri cene produktu bola pôvodne doprava s doručením od 2 dní; túto informáciu už upravilo iné vlákno. Test „platby a čas expedície“ pri košíku sa nespustí, kým meranie nepotvrdí čítanie variantov v GA4 (vlastné dimenzie variant a experiment_id čakajú na Martina).
- Kategórie NAS a WiFi routery s „Doručenie už od 2 dní“ sú vyriešené plošnou úpravou.
- Po prvom obnovení treba skontrolovať feedy (Heureka, Google), produkty boli overené len vzorkou.

## Pre iné roly

- ux-cro: test nespúšťať, kým meranie nepotvrdí čítanie variantov. Rozhodnutie hlavného agenta: neplánovať test, kým nie sú dimenzie; do tej doby len riadok do handoffu.
- meranie: overiť pozíciu za 28. a 29. 11., potvrdiť, či GA4 vie čítať variant; skontrolovať, že feedy (Heureka, Google) po obnovení neobsahujú sľuby doručenia.
- seo: ak pozícia klesla aj vo finálnych dátach, prejsť posledné zmeny; inak Deramax, Thermal Master P3, prvé porovnanie CTR pilotu, kódy do CSV experimentu. V textoch nesľubovať doručenie (nové pravidlo v štandardoch).
- obsah: zvyšok Kruger&Matz strana 1, QCY, Edifier detail-only, Purobot, zvyšné Guzzanti. Nesľubovať doručenie.
- reklama: po dobití kreditu overiť, že kampane bežia; rozpočet nenavrhovať.

## Pre Martina

- Kredit Shoptet Kampaní je vyčerpaný a kampane stoja. Dobitie je na vás.
- GA4: vytvoriť vlastné dimenzie variant a experiment_id, bez nich sa ďalšie A/B testy nedajú vyhodnotiť.
- Čaká rozhodnutie o návrhu zvýšiť rozpočet Google kampaní.

## Problémy

- Priradenie objednávok ku Google reklame zostáva otvorené (pole zdroja je E-shop; odhad podielu reklamy robí meranie).

## Kde pokračovať

- 2. 12.: overenie pozície v Search Console, stav kampaní po dobití, kontrola feedov. 7. 12. týždenné zhodnotenie. 11. 12. vyhodnotenie SEO pilotu.
