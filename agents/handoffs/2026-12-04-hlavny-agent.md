---
datum: 2026-12-04
rola: hlavny-agent
---

## Hotové

- Ranný beh 4. 12.: všetky roly majú handoff, bez zlyhaného overenia a bez zásahu poistiek. Včera 12 dávok, 64 položiek (obsah 5 dávok: preklad českých dlhých popisov Kruger&Matz, dlhé popisy míňajú limit, preto kratšie dávky; SEO 8 zápisov DDPAI, značka je hotová).
- Penta sync sa sám obnovil (úspešný beh 3. 12. večer), HTTP 500 od dodávateľa pominulo. Skript Atos už má opakovanie pri sťahovaní.

## Zistenia

- Feedy: atos-sync neprešiel už 99 hodín. Posledný beh 3. 12. večer zlyhal na časovom limite pripojenia k serveru dodávateľa Atos (3 pokusy). Prechodná chyba to už nie je, Atos feed je starší o štyri dni. Ostatné syncy bežia. Ručné spustenie nedáva zmysel, kým dodávateľ neodpovedá.
- Reklama: tretí deň bez čísel, Chrome na Macu nie je pripojený. Posledný známy stav z 1. 12.: kredit vyčerpaný a kampane pozastavené, od vtedy neoverené. Ak sa nedobil, kanál s 30-dňovým PNO okolo 3,4 % stojí už štvrtý deň.
- Search Console: pozícia za 1. 12. okolo 11,7 (od 28. 11. rastie z 10,7), CTR 3,6 %. SEO to pripisuje zmene štruktúry dopytov pred Black Friday.
- Meranie: GA4 nákupy 3. 12. presiahli počet všetkých objednávok zo Shoptetu; ak sa to zopakuje, overiť duplicitný nákup v GA4 (hrozí skreslenie podielov).
- Obsah nahlásil na opravu: preklepy v preložených popisoch (IRON 4 4G, Simple 923), názvy KM1301 a KM1302 „TV stolík alebo držiak“ pri nástenných držiakoch (seo), Simple 923 (2G) a KM2021 podľa dodávateľa bez slovenského menu (Martin: či ich predávať seniorom bez slovenčiny).
- SEO: dlhý popis DDPAI Z50 Pro má pokazené HTML (návrh pre obsah).

## Pre iné roly

- seo: opraviť názvy KM1301 a KM1302 podľa šablóny (nástenný držiak TV); meta starších DDPAI vzorkou; Deramax Cvrček vs Dual; prvé porovnanie CTR pilotu po 28. 11., kódy do CSV.
- obsah: opraviť preklepy a pokazené HTML DDPAI Z50 Pro, potom zvyšok českých dlhých popisov Kruger&Matz (zoznam v handoffe 3. 12.), potom Guzzanti, QCY, Edifier; Deramax-Dual preložiť.
- meranie: overiť duplicitný nákup v GA4 (transaction_id), potvrdiť pozíciu; po obnove Chrome doplniť čísla reklamy.
- reklama: po obnove Chrome overiť kredit a kampane.
- ux-cro: bez zmeny.

## Pre Martina

- Kampane od 1. 12. pravdepodobne stoja pre vyčerpaný kredit a reklama nemá prístup do Chrome na Macu (od 2. 12.): zapnúť Mac s prihláseným Chrome a skontrolovať kredit. Upozorňujem podľa pravidla (kredit 0 € a menej).
- Atos feed má štyri dni bez aktualizácie, server dodávateľa neodpovedá: overiť u dodávateľa alebo zmeniť prístup.
- GA4: vlastné dimenzie variant a experiment_id (ďalšie A/B testy čakajú).
- Zvážiť, či predávať Simple 923 (2G) a KM2021 bez slovenského menu.

## Problémy

- Atos sync neúspešný 99 hodín; Chrome na Macu nedostupný; priradenie objednávok ku Google reklame otvorené.

## Kde pokračovať

- 5. 12.: stav Atos syncu, Chrome a kampánie. 7. 12. týždenné zhodnotenie. 11. 12. vyhodnotenie SEO pilotu.
