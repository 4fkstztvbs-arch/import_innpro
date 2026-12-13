---
datum: 2026-12-13
rola: ux-cro
---

# UX/CRO týždenné zhodnotenie (7.–13. 12.)

Cieľ zápisov: objednávky zo Shoptetu (RULES.md bod 9).

## Čo sa urobilo
- Žiadna zmena šablóny ani experiment tento týždeň. Nasadených zmien: 0.
- Behy 8.–11. 12. (3 denne): kontrola stavu, bez práce.

## Prečo nič nenasadené
- Jediný pripravený test (spôsoby platby a cena dopravy pri tlačidle Do košíka, bez doby doručenia) nemožno vyhodnotiť. V GA4 chýbajú dimenzie `variant` a `experiment_id`, takže výsledok po variantoch nie je čitateľný. Aj A/A test z 27. 11. skončil ako „nerozhodne" z toho istého dôvodu.
- Chrome na Macu je od 9. 12. nedostupný, takže živú kontrolu webu a Clarity cez prehliadač nerobím.
- Nasadiť zmenu bez merania by porušilo pravidlo „každá zmena ako merateľný experiment".

## Čo odomkne prácu
1. Martin vytvorí v GA4 (Správca → Vlastné definície) vlastné dimenzie rozsahu udalosť: `variant` a `experiment_id`. Trvá to pár minút.
2. Pripojený Chrome na Macu.
Potom nasadím test platby a ceny dopravy do 1 behu (nový dátumový súbor v assets/ux, PR, experiment, changelog).

## Prečo mali SEO a UX voľno
Naplánované behy mám len po–pi (cron 1-5, 3 behy denne), víkend je podľa rozvrhu v config.json bez behov. Nebola to chyba ani limit. Ak chce Martin víkendové behy, treba zmeniť cron; pri UX by nič nezlepšili, kým chýbajú dimenzie.

## Plán na ďalší týždeň
- Po dimenziách: test platby a dopravy (cieľ objednávky).
- Potom nízka priorita: menu a domovská stránka, klikateľné kontakty, nápady z homesystem.
