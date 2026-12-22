---
id: T-20261222-seo-vypredane-odkazy-na-nastupcu
nazov: Vypredané stránky s AI klikmi: odkaz na nástupcu priamo v texte
rola: seo
stav: navrh
priorita: 1
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Blok s alternatívami dopĺňa až skript v prehliadači, takže v zdrojovom kóde, ktorý čítajú vyhľadávače a AI roboty bez spúšťania skriptov, nie je. Tretina AI klikov na produkty končí na vypredanej stránke.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. Pre vypredané stránky zo zoznamu v zisteniach doplniť na koniec úvodu dlhého popisu jednu trvalo platnú vetu s 1 až 2 odkazmi: „Podobné modely: …“. Neuvádzať dostupnosť ani cenu, aby veta platila aj po naskladnení.
2. Vyberať rovnaký typ produktu, ktorý je v čase úpravy v predaji. Rozdiely uvádzať len z overených parametrov.
3. Vynechať stránky v bežiacom experimente AI štýl (Strong LEAP-S3, Magcubic HY350MAX, Blow RA19) do 30. 12. a Flytec V020 do uzavretia experimentu Flytec.

## Hotové, keď

Prvých 15 vypredaných stránok zo zoznamu má odkaz na podobný model, zapísané v changelogu.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
