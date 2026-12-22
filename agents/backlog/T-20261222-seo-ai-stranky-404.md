---
id: T-20261222-seo-ai-stranky-404
nazov: Presmerovať zmiznuté stránky, ktoré majú AI kliky
rola: seo
stav: navrh
priorita: 2
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Dve zo 120 stránok s najviac AI klikmi vracajú chybu 404: /behringer-flow8/ a /instant-pot-pro-crisp--8-0-l/. Obe mali kliky v posledných 28 dňoch.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. Zistiť, či je produkt zmazaný, skrytý alebo má novú adresu. Viditeľnosť nemeniť.
2. Ak má náhradu alebo novú adresu, nastaviť presmerovanie 301 na ňu, inak na najužšiu kategóriu.
3. Raz týždenne pri AI meraní skontrolovať stavový kód prvých 200 stránok (z cloudu to už ide príkazom curl).

## Hotové, keď

Obe adresy vracajú 301 na zmysluplnú stránku a kontrola je v týždennom postupe.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
