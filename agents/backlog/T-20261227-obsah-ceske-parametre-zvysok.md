---
id: T-20261227-obsah-ceske-parametre-zvysok
nazov: Preložiť zvyšné české parametre výrobkov, ktoré import nemení
rola: obsah
stav: pripravene
priorita: 1
vytvoril: ux-cro
vytvorene: 2026-12-27
termin: 2027-01-05
---
# Zvyšné české parametre v tabuľke na stránke výrobku

Po nočnom importe 27. 12. sú preložené parametre všetkých výrobkov, pri ktorých ich posiela feed. Ostáva najmenej 120 výrobkov
(238 riadkov, hlavne Sonos, HMS a LEC), ktorých parametre dodávateľ vo feede nemá. V Shoptete sú z minulosti a import ich neprepíše.

Zoznam (súkromný priečinok projektu): `eshop-agents/findings/parametre-cesky-zvysok-2026-12-27.csv` (kod, url, parameter, hodnota).

## Postup
1. Pred zápisom načítať `product_detail` s `include=descriptiveParameters` a uložiť zálohu pôvodných parametrov.
2. Najprv jeden výrobok: zistiť, či `product_update` s `descriptiveParameters` nahrádza celý zoznam, alebo len pridáva. Nesmú vzniknúť dvojité riadky ani zmiznúť ostatné parametre.
3. Preložiť názov aj hodnotu do slovenčiny. Nezmyselné názvy (napr. „V robotu“, „Lehký jako pírko“) vynechať alebo presunúť do popisu.
   Pozor na výrobky „Zcela v češtině“ a „České menu“: ide o jazyk menu telefónu, údaj sa nesmie zmeniť na slovenské menu.
4. Zapísať, overiť na webe, changelog. Platí denný strop zmenených produktov.
5. Kontrolu výskytu zopakovať pomaly (najviac 4 súbežné načítania): asi 60 výrobkov sa 27. 12. nedalo overiť, lebo eshop načítanie dočasne zablokoval.
