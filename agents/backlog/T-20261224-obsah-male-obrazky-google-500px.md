---
id: T-20261224-obsah-male-obrazky-google-500px
nazov: Malé hlavné obrázky pre Google Merchant (min. 500x500 px)
rola: obsah
stav: v-praci
priorita: 1
vytvoril: hlavny-agent
vytvorene: 2026-12-24
termin: 2027-01-31
---
# Malé hlavné obrázky (Google Merchant: min. 500x500 px od 31. 1. 2027)

Martin: dôležitá práca. Produkt s menším hlavným obrázkom Google prestane zobrazovať v Google Nákupoch.

## Meranie 2026-12-24 (hlavný obrázok z Heureka exportu, 10 503 položiek)
- Pod 500 px: 3 181 (30 %). Podľa dodávateľa (prefix kódu): MON 1 447, BASYS 767, KB 699, AT 210, PEN 38.
- Najčastejšie značky: Monacor, Behringer, JTS, Helvia, Img Stage Line, Energy Sistem, Beyerdynamic, BoomTone DJ.
- Export neobsahuje všetkých ~30 000 produktov, doplnkové fotky zatiaľ nezmerané.

## Časť A: presun veľkej fotky z galérie na 1. miesto (163 produktov)
Zoznam: `data/obrazky/galeria-na-prve-miesto-2026-12-24.json` (kod, obrazok = URL fotky v galérii s menšou stranou >= 500 px).
Postup (overené 24. 12. na Canon 6496B001 a Cellularline HANDYDRIVEK): `product_find_by_code` -> guid, potom `product_images_add` s `sourceUrl` = obrazok a `priority: 1` (hlavnou sa stane nová fotka, `isMainImage: true`; stará ostáva v galérii). Popis fotky = názov produktu. Hotové: KB_410210355221, KB_420180167717, KB_100001022645, KB_100001022648, KB_100001959082, KB_100002130475 (prvých 6 v zozname). Zvyšok spracovať po dávkach 15+ na beh. Po každej dávke zapísať kódy do changelogu. Overiť, že denný import (cca 11:05) hlavnú fotku nevrátil.

## Časť B: Basys, 676 produktov (Behringer, Beyerdynamic, Pioneer, Energy Sistem, Tc Electronic, Klark Teknik, Bose Pro, Lab Gruppen...)
Feed posiela 265x265 náhľad, originál (bez `cache/N/.../265x/<hash>/` v URL) má >= 500 px. Pripravený skript `scripts/apply-image-upgrades.js` (krok vo finalize-feed) čaká na súbor `data/basys-image-upgrades.json`, ktorý je na Macu v ~/Downloads/img-check/out/basys-image-upgrades.json (Martin ho má dať do repozitára; cloud nemá prístup na basys.sk). Overiť, či import Shoptetu fotky pre existujúce produkty skutočne vymení; ak nie, použiť postup z časti A s originálmi.

## Časť C: Monacor, Img Stage Line, JTS, Helvia (~1 000+) a ďalšie
Dodávateľ (pulsepro.audio) má max. 640x480, väčší variant neexistuje. Treba iný zdroj (výrobca, vlastné fotky) alebo úpravu: spravodlivo posúdiť s Martinom (napr. dopĺňať biele pozadie na štvorec 800x800 z existujúcej fotky nezvyšuje ostrosť, ale Google kontroluje len rozmer; pred nasadením potrebné schválenie Martina).

## Priebeh
- 2026-12-24: meranie, časť A spustená (6 hotových), časť B pripravená, časť C čaká na rozhodnutie.
- 2026-12-25 (obsah): OVERENÉ, ČASŤ A NEFUNGUJE. Ranný import K-B (cca 11:05 predošlého dňa) galériu vrátil do pôvodného stavu: u Gorenje H45W (KB_100002121611) aj Canon 6496B001 (KB_410210355221) sú nové fotky preč a hlavnou je opäť malá. Zápisy cez product_images_add sa teda neudržia. Zastavené po 23 produktoch (spracované do KB_100002202996). Treba zmenu v importe K-B (hlavný obrázok zo zoznamu data/obrazky/galeria-na-prve-miesto-2026-12-24.json), nie ručné zápisy.
