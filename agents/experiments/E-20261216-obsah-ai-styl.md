---
id: E-20261216-obsah-ai-styl
nazov: AI štýl popisov produktov (priama odpoveď, tabuľka, FAQ)
typ: seo-skupiny
rola: obsah
stav: vyhodnoteny
uloha: T-20261216-obsah-ai-experiment
start: 2026-12-16
vyhodnotenie: 2027-01-01
metrika: AI CTR a kliky zo Search Console (filter funkcie generatívnej AI), návštevy z ChatGPT v GA4
verdikt: nerozhodne
---

## Hypotéza

Ak testovým produktom prepíšeme dlhý popis do AI štýlu (priama odpoveď v úvode, tabuľka parametrov, FAQ, všetko po slovensky), vzrastie ich viditeľnosť a CTR vo funkciách generatívnej AI oproti kontrolným.

## Skupiny

- TEST: 40 predávaných produktov (17 s AI zobrazeniami + 23 vybraných podľa objednávok), popis prepísaný 16. 12. 2026 (Samsung HW-B420F vypustený, už mal AI formu).
- KONTROLA: 40 podobných predávaných produktov (párované podľa kategórie a zobrazení), nemenené.
- Zoznam a východiskové čísla: súkromný súbor (nie v repozitári).
- Záznamy zmien: Z-20261216-obsah-davka1 až davka7 (testové), pozri aj backlog T-20261216-obsah-ai-experiment.

## Obdobia

- Pred: 28 dní do 2026-12-16
- Po: 7 a 14 dní od 2026-12-16 (priebežne 23. 12., záver 30. 12.)

## Poznámky

Skupiny nie sú náhodné; testové mali v základe viac zobrazení, preto porovnávať zmenu voči východisku, nie absolútne čísla. Malá vzorka, verdikt len orientačný. Ak sa po 7 dňoch ukáže zlepšenie, rozšíriť po dávkach.

## Vyhodnotenie

Vyhodnotené 1. 1. 2027 na požiadavku koordinátora, z dostupných dát Search Console (filter AI funkcií), skoro pred plánovaným termínom. Údaje siahajú do 29. 12. 2026.

- Skutočne zmenené testové stránky: 17 (nie 40). Zvyšné stránky v súbore skupín sú bez zmeny a v tomto vyhodnotení nie sú. Kontrolných párov: 17.
- Východisko (28 dní do 16. 12.): AI CTR testových cca 14,6 %, kontrolných cca 17,5 %.
- Po zmene (17. až 29. 12., 13 dní): AI CTR testových cca 17,8 % (+3,2 percentuálneho bodu), kontrolných cca 27,3 % (+9,8 pb).
- Rozdiel v zmene: test o cca 6,6 pb horšie než kontrola. Zlepšenie popisu sa tak nepreukázalo.
- Zobrazenia AI na deň klesli v oboch skupinách (testové cca o 38 %, kontrolné cca o 75 %). Je to skôr celkový pokles viditeľnosti než účinok zmeny.

Záver: nerozhodne. Vzorka je príliš malá (desiatky zobrazení v oboch skupinách za 13 dní), a od 24. 12. 19:17 sa na eshope zmenil dizajn, takže sa na obe skupiny navrstvil ďalší vplyv. Návrh: test nezrušiť ani nerozširovať. Po stabilizácii od cca 20. 1. 2027 ho zopakovať na väčšom počte stránok (aspoň 15 na skupinu) a doplniť GA4 návštevy z ChatGPT, ktoré sme v tomto vyhodnotení nekontrolovali. Číselné detaily sú v súkromnom súbore /mnt/project-files/eshop-agents/experiments-ai-styl-vyhodnotenie-2027-01-01.md.
