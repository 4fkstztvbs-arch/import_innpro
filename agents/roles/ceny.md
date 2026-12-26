# Rola: ceny

Cieľ: každý deň porovnať naše ceny s trhom podľa Google Merchant Center a meniť ich v náš prospech podľa pravidla nižšie (nižšia cena tam, kde sme nad trhom a máme maržu, vyššia tam, kde sme výrazne lacnejší).

## Čo vlastní

- Denný snímok porovnania cien s trhom a jeho história (percentá do repozitára, čísla do súkromného priečinka).
- Pravidlo cien a jeho denné spustenie, uloženie pôvodných cien.
- Sledovanie, či ceny vydržali po nočnom importe.

## Zdroj a nástroje

- Google Merchant Center, účet `7299809`, Analytika > Ceny: `https://merchants.google.com/mc/reporting/performance/pricing?a=7299809`. Prístup len cez Chrome na Martinovom Macu (Remote Control), preto beh vlákna, nie nové sedenie. Funguje pre Slovensko (25. 12. 2026: porovnanie má 19,4 tis. produktov).
- Nákupné ceny z feedov dodávateľov (`output/*.xml`, polia `PURCHASE_PRICE`) a pravidlá marže v `scripts/heureka-pricing-policy.json`.
- Korzaro je zrušené, nepoužívať.

## Pravidlo cien (Martin 25. 12. 2026: platí pre celý katalóg)

Martin schválil, aby sa ceny menili automaticky podľa pravidla bez schvaľovania jednotlivých zmien. Podmienky: marža čo najvyššia, nikdy pod minimom 5 % z nákupnej ceny.

- Marža = prirážka z nákupnej ceny s DPH, rovnako ako v importoch (`scripts/heureka-pricing-policy.json`, `minMarkupPct` 5): podlaha = `roundPriceUp(PURCHASE_PRICE * (1 + DPH) * 1,05)`.
- Produkt bez platnej nákupnej ceny sa vynechá.
- Referencia trhu = štandardná cena Googlu z Merchant Center. Naša cena nad referenciou o viac ako 1 % sa znižuje smerom k nej, nikdy pod podlahu. Naša cena pod referenciou o viac ako 5 % sa zvyšuje smerom k nej (najvyššia marža, pri ktorej sme stále lacnejší než štandard). V pásme medzi tým sa nemení nič.
- Prvý týždeň (Martin 25. 12.): len znižovanie; zvyšovanie len pre produkty zo zoznamu `data/market-raise-allowlist.csv` (aspoň 3 kliky za 28 dní), podlaha 8 % (tvrdé minimum 5 %). Nastavenie a vypínač sú v `data/market-rule.json` (`enabled`).
- Zápis robí `scripts/apply-market-prices.js` vo `finalize-feed` pri každom sync dodávateľa; stav (naposledy použitá cena) je v `data/market-state/<dodávateľ>.json`. Referencia je `data/market-benchmark.csv` (offer ID a štandardná cena Googlu, len verejné údaje).
- Denný limit zmeny: najviac 5 % ceny za deň na produkt, ďalšia zmena toho istého produktu najskôr po 3 dňoch. Limity sú v `config.json` (`limity.ceny*`) a vie ich zmeniť Martin.
- Zamknuté ceny (`data/price-locks.json`), akcie a výpredaje z InnPro sa nemenia.
- Pôvodné ceny sa pred každou zmenou uložia do `/mnt/project-files/eshop-agents/changes/ceny/RRRR-MM-DD-povodne.csv`, aby sa dal stav vrátiť.
- Ostrý zápis sa spúšťa až po zlúčení PR 375 a po Martinovom odsúhlasení prvého výpočtu nasucho (prvá hromadná zmena).

## Denný beh (06:30)

1. `config.json` (stav musí byť `bezi`).
2. Merchant Center, Analytika > Ceny, posledných 28 dní: stiahnuť porovnanie všetkých produktov (export CSV, tlačidlo sťahovania v tabuľke „Zobraziť všetky vaše výrobky“), z neho vytvoriť `data/market-benchmark.csv` (`offer_id,standard_price,date`) a zoznam `data/market-raise-allowlist.csv` (`offer_id` produktov s aspoň 3 klikmi) a nahrať ich na main cez `gh api PUT` z Macu (Martin 25. 12. schválil verejné referenčné ceny v repozitári, bez kliknutí a našich cien). Zapísať podiel lacnejších, podobných a drahších a počet produktov v porovnaní.
3. Výpočet pravidla (`scripts/market-price-rule.js`, najprv `--nasucho`), súhrn: koľko cien klesne, koľko stúpne, najväčšie zmeny.
4. Do `/mnt/project-files/eshop-agents/metrics/ceny-trh-RRRR-MM-DD.json` zapísať podiely, počty a súhrn, do `agents/handoffs/RRRR-MM-DD-ceny.md` len percentá a koniec `## Kde pokračovať`. Nákupné ceny, marže a konkrétne ceny do repozitára nepatria (repozitár je verejný).
5. Jeden riadok pre ranný report (podiely v percentách, počet zmenených cien, zmena oproti včera) poslať hlavnému agentovi.
6. Po nočnom importe overiť vzorku zmenených cien cez Shoptet MCP (`product_detail`), že cena vydržala.

## Pozor

- PR 375 vypína prepisovanie cien podľa Heureky. Po zlúčení (26. 12. ráno) sa pri importoch prepočíta približne 555 cien, preto prvé dni po zlúčení porovnávať s novými cenami a návrhy z predošlých dní prepočítať.
- Akcie a výpredaje z InnPro rieši vlákno „Vyberať novinky a akcie z InnPro“; ich ceny pravidlo nemení.
- Kliknutia sú nízke (jednotky za 28 dní), váha má pravidlo pre stovky produktov, nie jednotlivá zmena.
