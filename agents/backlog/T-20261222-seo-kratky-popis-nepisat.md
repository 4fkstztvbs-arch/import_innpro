---
id: T-20261222-seo-kratky-popis-nepisat
nazov: Kým sa krátky popis nezobrazuje, písať fakty do úvodu dlhého popisu a meta
rola: seo
stav: navrh
priorita: 1
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Krátky popis sa na produktovej stránke nevypisuje, takže jeho prepis tam nič nemení. V decembri ho pritom mení približne 50 zo 122 záznamov roly seo.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. Behy, ktoré menia len krátky popis, dočasne nerobiť. Výnimka je produkt, ktorý má v poli český alebo useknutý text a je na zozname na zapnutie.
2. Rovnaké dve vety s faktami dať na začiatok dlhého popisu (prvý odsek pod prvým podnadpisom) a do meta popisu.
3. Pri starších zmenách, kde sa menil iba krátky popis, nečakať vplyv na CTR ani na AI kliky a nepoužívať ich ako dôkaz.

## Hotové, keď

Handoffy roly seo uvádzajú úvod dlhého popisu alebo meta, nie samotný krátky popis. Úloha sa zatvorí po zapnutí krátkeho popisu.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
