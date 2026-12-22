---
id: T-20261222-ux-cro-stranka-doprava-rozpor
nazov: Stránka Doprava a platba: odstrániť rozpor s lištou o doručení
rola: ux-cro
stav: hotovo
priorita: 1
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: []
experiment:
---

## Prečo

Lišta hore hovorí 4 až 7 dní, stránka Doprava a platba pri štyroch dopravcoch hovorí „doručenie nasledujúci pracovný deň“ a hore „expedovať nasledujúci pracovný deň“. Zákazník vidí oboje naraz a AI asistenti čítajú práve túto stránku. Medzi 16 recenziami sú dve s jednou hviezdičkou, obe pre nedoručený tovar.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. Martin 22. 12. rozhodol: termíny doručenia zo stránky odstrániť natrvalo. Preč ide aj veta o expedícii nasledujúci pracovný deň; dopravcovia, ceny a výdajné miesta ostávajú.
2. Upraviť text stránky v administrácii cez Chrome, pôvodné znenie uložiť do changelogu. Ceny a spôsoby dopravy sa nemenia.
3. Zároveň opraviť meta popis stránok Kontakty a Doprava a platba, dnes „Prečítajte si Kontakty v poradni PremiumStore.sk…“. Návrh Kontakty: „Kontakt na PremiumStore.sk: telefón +421 48 4151999, obchod@premiumstore.sk, predajňa Národná 2, Banská Bystrica, po–pi 9:00–17:00.“ Návrh Doprava: „Doprava od 4,90 €: Packeta, AlzaBox, Balíkobox, Slovenská pošta, SPS. Osobný odber v Banskej Bystrici zadarmo. Platba kartou, prevodom, na dobierku.“

## Hotové, keď

Na stránke nie je údaj, ktorý odporuje lište, a obe stránky majú vecný meta popis.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
- 2026-12-22: Martin schválil odstránenie termínov. Čaká len na pripojený Chrome (Shoptet MCP stránky upravovať nevie).
- 2026-12-22 (ux-cro): Termíny doručenia a expedície zo stránky odstránené, meta popisy Kontakty a Doprava doplnené (Z-20261222-ux-cro-doprava-terminy).
