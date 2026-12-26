# Preklad nových výrobkov Atos a K+B (denne, rola obsah)

Martin 25. 12. 2026 schválil, že všetky popisy majú byť po slovensky. Hromadný preklad je hotový od 26. 12., ale nočný import pridáva nové výrobky s českým názvom a popisom (obvykle do desiatky denne). Robí to rola obsah v prvom behu dňa a počíta sa to do dávky produktov.

## Postup

1. Mať aktuálny main a spustiť `node scripts/preklad-popisov.js nove`. Vypíše kódy nových výrobkov s českým popisom. Keď je zoznam prázdny, krok končí.
2. Každý výrobok nájsť cez `product_find_by_code` a prečítať `product_detail`. Výrobok, ktorý ešte nie je v eshope, sa preskočí a do vybavených sa nezapíše.
3. Názov, krátky popis, popis aj meta údaje preložiť a upraviť podľa `agents/standards/produktova-stranka.md`. Adresa stránky, ceny, viditeľnosť a dostupnosť sa nemenia.
4. Z popisu vynechať ceny v Kč, ponuku nákupu na splátky, odkazy do e-shopu dodávateľa, zmienky o AtosElektro, osobnom odbere v Ostrave a tamojších termínoch či kódoch a obrázky s neúplnou adresou (`src="obr_shop/…"`). Záruka je vždy 24 mesiacov.
5. Zapísať cez `product_update`, pôvodné hodnoty do `agents/changelog/`, a skontrolovať na webe, že v texte neostali písmená ě, ř, ů.
6. Kódy, ktoré sú hotové, doplniť do `data/preklady/vybavene.txt`. Keď sú hotové všetky, stačí `node scripts/preklad-popisov.js nove --hotovo`.
7. Parametre: `node scripts/preklad-parametrov.js vypis > /tmp/parametre.json` vypíše názvy a hodnoty parametrov, ktoré prišli po česky. Ku každej položke doplniť pole `preklad` (celý text po slovensky, čísla a jednotky bez zmeny) a spustiť `node scripts/preklad-parametrov.js pridaj /tmp/parametre.json`. Slovník `data/preklady/parametre.json` sa ukladá cez PR, nočný import ich potom prepíše sám. V administrácii sa parametre ručne nemenia, import by ich vrátil.

Pri viac ako 30 výrobkoch naraz použiť hromadný postup z hlavičky `scripts/preklad-popisov.js` (rozdelit, nacitat, csv).
