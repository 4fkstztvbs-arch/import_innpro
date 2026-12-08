# Lišta o predĺženom doručení (predvianočné obdobie 2026)

Na vrchu každej stránky eshopu je informačná lišta s textom o doručení 4 až 7 dní. Je v `assets/ux/premiumstore-cro.css` v bloku `PS-DORUCENIE-LISTA:START` až `END` (na konci súboru). Je to čisté CSS (`body:before`), v bežnom toku stránky, bez JS, preto neprekrýva hlavičku, menu ani vyhľadávanie. Text sa zalamuje na mobile.

Výslovný pokyn Martina z 8. 12. 2026; výnimka z pravidla nesľubovať dobu doručenia.

## Nasadenie
Súbor `premiumstore-cro.css` už eshop načítava z GitHub Pages. Po zlúčení do main sa lišta objaví do cca 10 minút (cache Pages); okamžite ju vynúti zvýšenie čísla `?v=` pri odkaze v administrácii Shoptetu (Vzhľad a obsah > Editor > HTML kód > hlavička).

## Odstránenie po sviatkoch
1. V `premiumstore-cro.css` zmazať celý blok od `PS-DORUCENIE-LISTA:START` po `PS-DORUCENIE-LISTA:END` (alebo len zmeniť `display: block` na `display: none`).
2. Zlúčiť do main a zvýšiť `?v=` pri odkaze v administrácii.
3. Zmazať tento súbor.
