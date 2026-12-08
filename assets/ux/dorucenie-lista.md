# Lišta o predĺženom doručení (predvianočné obdobie 2026)

Na vrchu každej stránky eshopu je informačná lišta s textom o doručení 4 až 7 dní. Eshop v hlavičke načítava `premiumstore-all-20261009.css` (nie `premiumstore-cro.css`), preto je lišta na konci tohto súboru (blok `PS-DORUCENIE-LISTA:START` až `END`). Čitateľný zdroj je `premiumstore-dorucenie-lista-20261208.css` a je pridaný aj do `scripts/build-ux-css-bundle.js`. Je to čisté CSS (`body:before`), v bežnom toku stránky, bez JS, preto neprekrýva hlavičku, menu ani vyhľadávanie. Text sa zalamuje na mobile.

Výslovný pokyn Martina z 8. 12. 2026; výnimka z pravidla nesľubovať dobu doručenia.

## Nasadenie
V administrácii Shoptetu (Vzhľad a obsah > Editor > HTML kód > hlavička) zvýšiť v riadku s `premiumstore-all-20261009.css` hodnotu `?v=37` na `?v=38` a uložiť.

## Odstránenie po sviatkoch
1. V `premiumstore-all-20261009.css` zmazať text medzi `/*PS-DORUCENIE-LISTA:START*/` a `/*PS-DORUCENIE-LISTA:END*/` (je na úplnom konci riadku), odstrániť zdrojový súbor zo zoznamu v `scripts/build-ux-css-bundle.js` a zmazať ho.
2. Zlúčiť do main a zvýšiť `?v=` (38 na 39) v administrácii.
3. Zmazať tento súbor.
