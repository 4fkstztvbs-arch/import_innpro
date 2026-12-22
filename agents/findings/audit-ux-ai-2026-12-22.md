# Audit UX a viditeľnosti v generatívnej AI, 22. 12. 2026

Jednorazový hĺbkový audit (Opus 5.6, schválil Martin 22. 12.). V e-shope sa nič nemenilo.

## Ako sa meralo

- 361 stránok v zdrojovom kóde: 120 stránok s najviac AI klikmi, náhodná vzorka 200 stránok produktov a kategórií, 40 značiek a poradňa. Z toho 306 produktových (109 s AI klikmi, 197 náhodných).
- 150 najzobrazovanejších stránok v Google (132 produktov), len dostupnosť.
- Snímky a vykreslené stránky cez OpenSEO: úvod, kategória, vyhľadávanie, 3 produkty, doprava, kontakty na mobile, jeden produkt na počítači.
- Košík a prvý krok objednávky len ako text. Vzhľad pokladne, druhý krok a nahrávky Clarity sa nepozerali (Chrome na Macu nie je pripojený). Objednávka sa neodoslala.
- Search Console 22. 11.–19. 12., GA4 24. 11.–21. 12.

## Hlavné zistenia

| # | Zistenie | Dôkaz | Úloha |
|---|---|---|---|
| 1 | Krátky popis sa na produktovej stránke nevypisuje | 0 z 306 stránok ho má v kóde, v Shoptete pritom vyplnený je (overené na 078907 a 087530) | ux-cro-kratky-popis-na-stranke, seo-kratky-popis-nepisat |
| 2 | Tretina AI aj Google klikov na produkty končí na vypredanom tovare | AI: 36 zo 109 produktov, 33 % klikov. Google: 40 zo 132 produktov, 33 % klikov a zobrazení | ux-cro-vypredane-lepsie-alternativy, seo-vypredane-odkazy-na-nastupcu |
| 3 | Najsilnejšie AI stránky nemajú otázky a odpovede | má ich 28 zo 109; chýbajú na Ottocast P3 Pro, Eiliko, MOES BHT-002, Utrai JS5 | obsah-ai-stranky-uvod-faq-zoznam |
| 4 | Údaj o doručení si odporuje | lišta 4 až 7 dní, stránka Doprava „nasledujúci pracovný deň“ | ux-cro-stranka-doprava-rozpor |
| 5 | Názvy vo výpise na mobile strácajú rozlišovacie údaje | 2 riadky, „Zavážacia loďka Flytec V080 so“ | ux-cro-vypis-nazvy-a-banner |
| 6 | Zmiznuté stránky s AI klikmi | 2 zo 120 vracajú 404 | seo-ai-stranky-404 |
| 7 | Dva experimenty po termíne blokujú stránky | Flytec a Carlinkit, Creality | meranie-uzavriet-experimenty |

## Ďalšie čísla

- Český text v dlhom popise: 29 % náhodnej vzorky (57 zo 197), 16 % AI stránok (17 zo 109). Počíta sa podľa písmen ě, ř, ů, takže sú tam aj popisy s pár českými slovami a chýbajú české texty bez týchto písmen.
- Popis kratší ako 100 slov: 20 % náhodnej vzorky, 12 % AI stránok.
- Hodnotenie nemá v údajoch žiadna z 306 stránok. V celom obchode je 16 recenzií, najnovšia z 10. 10. 2026; dve s jednou hviezdičkou sú bez reakcie obchodu. Bez recenzií nemá zmysel riešiť aggregateRating.
- Odkaz na doménu dodávateľa b2b.innpro („Stiahnuť dokument“) je na 61 z 306 stránok, obrázky z assets.innpro.pl na 90. Štandard oboje zakazuje. Riešiť v importe, nie ručne.
- Tlačidlo Do košíka začína na mobile (390 × 844) na 785 až 840 px, spodná lišta zakrýva obrazovku od 765 px. Bez posunu ho teda nevidno. Lišta o doručení ho posúva o približne 60 px a vypne sa 7. 1. Rieši sa v úlohe ku krátkemu popisu.
- Košík → krok 1 → krok 2 → ďakujeme: prejde 86 %, 74 % a 85 % používateľov (v októbri a novembri 86 %, 69 % a 84 %). Najviac ľudí stále odíde v kroku 1, výber dopravy a platby.
- Z ChatGPT nakúpi približne 7 % návštev, z Google organiky približne 4 %. Gemini zatiaľ bez nákupu.
- Predvolená kategória lodí Flytec je „Turistika a outdoor“, nie „Zavážacie loďky“ (overené na V060), preto na ňu vedie aj cesta na stránke a odkaz pod popisom. Zváženie patrí role seo.

## Čo je v poriadku

- Všetky skúšané AI roboty (GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Bingbot) dostanú z cloudu odpoveď 200 a robots.txt ich nezakazuje. Skúšalo sa len podľa mena robota, nie z ich adries.
- Cena, dostupnosť, EAN (pri viac ako 90 % produktov) a doprava sú v štruktúrovaných údajoch priamo v kóde. Google ich na dvoch skúšaných stránkach hodnotí ako platné.
- Hodnotenie „0,0 z 5“ na snímkach nevidno, v kóde stránky však ostáva.

## Čo nerobiť

- Nepísať texty zvlášť pre AI ani stránky pre každú otázku. Google v [návode pre AI funkcie](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) uvádza, že llms.txt, delenie textu ani zvláštne značky netreba a hromadné stránky na varianty otázok porušujú pravidlá. Pomáha presný a overený obsah, dobré obrázky a údaje v Merchant Center.
- Produktový feed priamo do ChatGPT zatiaľ neriešiť: podľa [stránky pre obchodníkov](https://chatgpt.com/sk-SK/merchants/) (kópia z októbra) boli nákupné funkcie len pre USA. Overiť znova na jar.

## Vypredané stránky s AI klikmi (na odkaz na podobný model)

Vgate iCar Pro 2S, MOES ZHUB-C, Strong LEAP-S3 V2, Fanttik Slim V10 Apex, Albrecht DR 865, Beko B5T4924SWW, GameSir Nova 2 Lite biely, HMS TB06, ETA Fenité 9327, GL.iNet Beryl AX, Gooloo GT4000S, MINIX Ryzen Max+ 395, Attack Shark X11 biela, SwitchBot Meter Plus, Solight 1V07-WW, Flytec V020, Anycubic Kobra 3 V2 Combo, AirPods Pro 3, Fanttik T10, GMKtec K17, GMKtec K8 Plus, Magcubic HY350MAX, Creality Falcon 2 Pro S, SwitchBot AI Art Frame. Stav k 22. 12., pred úpravou overiť.

## AI stránky s českým textom v popise

Od najväčšieho rozsahu: prenosna-nabijecka-sectron-nexus-10m--16a--400v--cee-5pin-type-2-, octagon-sf8008-v3-supreme-twin-4k-uhd--dual-os-enigma-2-defineos, elektromer-3f-na-din-listu-trifazovy-eastron-sdm72-d-m--mid--digitalni--modbus, enhance-s3xy-knob-ovladac-commander-kabely--tesla-3-y-2021-predni-i-zadni-instalace, celovka-emos-p3546-led-nabijeci--550-lm--110-m--li-pol-1000-mah-3-aaa, pelisek-rebel-animals-ra-1104-l-pro-psy-a-kocky-matrace-90x50x8-cm, elektronicky-boxersky-terc-hms-tb06-s-led-bluetooth-a-rukavicemi-music-boxing-machine, multimetr-uni-t-ut622c, elektronicky-casovy-spinac-na-din-listu-orno-or-pre-450-astronomic, potah-sedadla-vyhrivany-s-termostatem-usb-paddy-max, rameno-motor-pro-pohon-vrat-in-sw300-nahradni-dil, air-disk-rebel-hover-ball-fotbalovy-vznasejici-se-mic, potah-sedadla-vyhrivany-s-termostatem-12v-comfort, konzola-na-stozar-40-cm-hranaty-trmen, glox-sada-prislusenstvi-pro-glox-t3p, hodiny-stavebnice-technoline-modell-kids-clock.

Kontrolná stránka experimentu radio-blow-ra19-nouzove-dab je tiež česká, do 30. 12. sa nemení.
