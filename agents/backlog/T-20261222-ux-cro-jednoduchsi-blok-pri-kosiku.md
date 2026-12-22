---
id: T-20261222-ux-cro-jednoduchsi-blok-pri-kosiku
nazov: Zjednodušiť blok okolo tlačidla Do košíka
rola: ux-cro
stav: hotovo
priorita: 1
vytvoril: ux-cro
vytvorene: 2026-12-22
experiment: E-20261222-ux-blok-pri-kosiku
---

## Prečo

Martinovi príde blok okolo tlačidla prehustený a riadok o doprave príliš nápadný.

Clarity, 30 dní (22. 11. až 22. 12.), relácie s klikom v pomere k relaciám s klikom na Do košíka: riadok Doprava od asi 13 %, Potrebujete poradiť asi 4 %, Vrátenie do 14 dní alebo Predajňa asi 1 %.

## Návrh

Nenasadzovať, kým Martin neschváli. Verzia po Martinových komentároch (22. 12.): dva zarovnané riadky Dostupnosť a Doprava (od 4,90 €), oba s zeleným i na konci riadku (pri doprave otvorí možnosti doručenia), malá medzera medzi nimi. Pod tlačidlom ostávajú Garancia, Vrátenie do 14 dní a Predajňa, aj na mobile. Box Potrebujete poradiť presunúť nižšie. Zoznam platieb na stránke produktu nezobrazovať.

Meranie po schválení: A/B s experimentom v rámci testov, pridania do košíka a kliky na dopravu.

## Priebeh

- 2026-12-22: Náhľady poslané Martinovi. Test platby zrušený, nahrádza ho test tohto bloku.
- 2026-12-22: Martin tri komentáre k náhľadom (zarovnanie, medzera, ponechať všetky tri istoty). Poslaná druhá verzia.
- 2026-12-22: Štvrtý komentár: väčšie písmo ceny (asi 40 px, vyrovnať s políčkom počtu kusov). Poslaná tretia verzia.
- 2026-12-22: Desktop Martin schválil vzhľadom ("na desktope ok"); na mobile bola cena príliš veľká, zmenšená (desktop 40 px, mobil 29 px). Čaká sa na potvrdenie mobilu a nasadenia.
- 2026-12-22: Martin schválil ("takto je to ok"). Nasadené ako A/B test 50:50 (PR #338), vyhodnotenie najskôr 19. 1. 2027.
- 2026-12-22: Martin: bez A/B testu, zapnúť všetkým a zapracovať všetky zmeny jednotne. Nasadené v5 (blok pre všetkých, pri Skladom orientačná doba: do 23. 12. 4 až 7 dní, od 24. 12. 3 až 5 pracovných dní). Sledovať pridania do košíka pred a po (bez kontrolnej skupiny, Martinovo rozhodnutie).
- 2026-12-22: Martin: poznámku o orientačnej dobe presunúť do okienka po nabehnutí myšou. Nasadené v6.
