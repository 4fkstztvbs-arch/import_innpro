---
id: T-20261222-ux-cro-kratky-popis-na-stranke
nazov: Zobraziť krátky popis na produktovej stránke
rola: ux-cro
stav: navrh
priorita: 1
vytvoril: kostra
vytvorene: 2026-12-22
zavisi-od: [T-20261222-obsah-kratky-popis-cistenie]
experiment:
---

## Prečo

Krátky popis je v Shoptete vyplnený, ale na produktovej stránke sa nevypisuje. V zdrojovom kóde nie je ani na jednej z 306 skontrolovaných produktových stránok; na dvoch produktoch (kódy 078907 a 087530) je overené, že pole v Shoptete vyplnené je. Zákazník pri cene nevidí, čo produkt vie, a ani Google a AI asistenti tento text nečítajú.

Podklad: [findings/audit-ux-ai-2026-12-22.md](../findings/audit-ux-ai-2026-12-22.md).

## Čo spraviť

1. V administrácii (Chrome) zistiť, či ide o vypnuté nastavenie detailu produktu alebo o úpravu šablóny. Pôvodný stav zapísať do changelogu.
2. Pred zapnutím skontrolovať vzorku 30 produktov: useknuté texty končiace na „…“ a český text sa nesmú dostať pred zákazníka. Ak je zlých veľa, najprv ich opraví obsah.
3. Zobraziť text medzi názvom a cenou, na mobile najviac 3 riadky. Miesto získať skrátením galérie a medzier okolo nej: na snímke 390 × 844 začína tlačidlo Do košíka na 785 až 840 px a spodná lišta prekrýva obrazovku od 765 px, takže bez posunu ho dnes nevidno.
4. Je to zmena triedy B: nasadiť s meraním podľa RULES.md, podiel pridaní do košíka pred a po alebo A/B, ak sa dá text skryť pre jednu vetvu.

## Hotové, keď

Krátky popis je v zdrojovom kóde stránky a pri 390 × 844 vidno bez posunu názov, krátky popis, cenu aj tlačidlo.

## Priebeh

- 2026-12-22: Založené z jednorazového auditu UX a AI viditeľnosti (schválil Martin 22. 12.). Priorita je návrh, potvrdí ju hlavný agent.
- 2026-12-22 (ux-cro): Ide o vypnuté nastavenie (Zobrazenie produktov → Detail tovaru → Krátky popis), šablónu netreba meniť. Vzorka 123 produktov: asi 40 % useknutých a 42 % s českými písmenami, preto nezapínam, kým obsah nevyčistí popisy.
