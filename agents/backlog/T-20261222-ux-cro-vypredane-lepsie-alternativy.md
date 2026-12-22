---
id: T-20261222-ux-cro-vypredane-lepsie-alternativy
nazov: Vypredaný produkt: ponúknuť naozaj podobný produkt
rola: ux-cro
stav: navrh
priorita: 1
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Vypredaných je 36 zo 109 produktov s najviac AI klikmi (33 % ich AI klikov) a 40 zo 132 najzobrazovanejších produktov v Google (33 % klikov). Blok „Podobné produkty skladom“ vyberá z kategórie len podľa blízkej ceny. Pri diagnostike Vgate iCar Pro 2S ponúka tri redukčné káble pre motorky a dodávky a len jednu diagnostiku.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. V `assets/ux/premiumstore-pdp-soldout-20261008.js` upraviť triedenie v `parseCards`/`collect`: najprv rovnaký typ produktu (zhoda prvých slov názvu, napr. „Autodiagnostika“, „Projektor“, „Mini PC“), potom rovnaká značka, až potom blízkosť ceny.
2. Vyradiť príslušenstvo (redukcia, kábel, batéria pre, puzdro, náhradný), ak hlavný produkt príslušenstvom nie je.
3. Blok posunúť hneď pod štítok Vypredané a pridať odkaz na najužšiu kategóriu.
4. Odskúšať na: Vgate iCar Pro 2S, Fanttik T10, GL.iNet Beryl AX, Magcubic HY350MAX, Strong LEAP-S3, Gooloo GT4000S.
5. Dostupnosť, ceny ani viditeľnosť sa nemenia.

## Hotové, keď

Na šiestich skúšobných stránkach sú aspoň 3 zo 4 ponúknutých produktov rovnakého typu ako vypredaný.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
