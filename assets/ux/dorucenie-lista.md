# Lišta o predĺženom doručení (predvianočné obdobie 2026)

Na vrchu každej stránky eshopu je informačná lišta s textom o doručení 4 až 7 dní. Výslovný pokyn Martina z 8. 12. 2026; výnimka z pravidla nesľubovať dobu doručenia.

Lišta je skutočný prvok `#ps-dorucenie-lista`, ktorý vkladá skript `premiumstore-dorucenie-lista-20261208.js` pred obsah stránky, pod pripnutú hlavičku. Obsahuje aj vlastné štýly, takže nezávisí od CSS. Je v bežnom toku stránky (nie fixed), preto neprekrýva hlavičku, menu ani vyhľadávanie, a text sa na mobile zalamuje. Skript je súčasťou `premiumstore-bundle-20261009.js` (build: `node scripts/build-ux-js-bundle.js`).

## Nasadenie
V administrácii Shoptetu v pätičke zvýšiť číslo `?v=` pri `premiumstore-bundle-20261009.js` o 1 a uložiť.

## Automatické vypnutie
Skript má konštantu `HIDE_FROM` (predvolene `2026-12-24`, Martin 22. 12.). Od tohto dňa sa lišta sama nezobrazí, bez ďalšej zmeny v Shoptete. Dátum sa dá zmeniť v `premiumstore-dorucenie-lista-20261208.js` (potom build a zvýšenie `?v=`).

## Odstránenie po sviatkoch (upratanie)
1. V `premiumstore-dorucenie-lista-20261208.js` nastaviť `ENABLED = false` (alebo súbor zmazať a odstrániť ho zo `SOURCES` v `scripts/build-ux-js-bundle.js`).
2. Spustiť `node scripts/build-ux-js-bundle.js`, zlúčiť do main.
3. Zvýšiť `?v=` pri `premiumstore-bundle-20261009.js` v pätičke Shoptetu.
4. Zmazať tento súbor.
