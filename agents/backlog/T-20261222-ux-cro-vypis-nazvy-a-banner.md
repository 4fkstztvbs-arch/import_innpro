---
id: T-20261222-ux-cro-vypis-nazvy-a-banner
nazov: Výpis produktov na mobile: celý názov a menej rušenia
rola: ux-cro
stav: navrh
priorita: 2
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Na mobile sa názov vo výpise skráti na 2 riadky a odseknú sa práve rozlišovacie údaje: „Zavážacia loďka Flytec V080 so“, „Flytec Sonar Flytec V030 s kapacitou“. Vo výsledkoch vyhľadávania je nad produktmi vianočný banner, aj keď zákazník hľadá niečo iné.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. Vo výpise povoliť na mobile 3 riadky názvu a zmenšiť voľné miesto pod tlačidlom (medzi radmi je približne 70 px prázdna).
2. Vianočný banner nezobrazovať na stránke vyhľadávania, po sviatkoch ho vypnúť celkom.
3. Obe úpravy overiť na /zavazacie-lodky/ a /vyhladavanie/?string=niimbot.

## Hotové, keď

Pri šírke 390 px sú v názve vidieť model aj hlavný parameter a výsledky hľadania začínajú kategóriami alebo produktmi.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
