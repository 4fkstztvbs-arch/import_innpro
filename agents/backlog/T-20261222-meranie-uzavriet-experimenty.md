---
id: T-20261222-meranie-uzavriet-experimenty
nazov: Uzavrieť dva experimenty po termíne a opraviť skupinu AI štýl
rola: meranie
stav: navrh
priorita: 1
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Experimenty Flytec a Carlinkit (termín 12. 12.) a filamenty Creality (14. 12.) nemajú verdikt, takže stránky v nich sú stále zamknuté. Sú medzi nimi tri lode s AI klikmi (V060, V080 Basic, V020). V experimente AI štýl vracia kontrolná stránka behringer-flow8 chybu 404.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. Vyhodnotiť oba experimenty podľa `experiment-stats.js`. Ak je vzorka malá, zapísať „nerozhodne“ a stránky uvoľniť.
2. Z experimentu AI štýl vyradiť pár 2 (UCA222 a Flow 8) a dôvod zapísať.
3. Pri verdikte AI štýl uviesť, koľko stránok bolo počas testu vypredaných, lebo to ovplyvňuje kliky aj nákupy.

## Hotové, keď

Oba experimenty majú verdikt a pár 2 je z vyhodnotenia vyradený.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
