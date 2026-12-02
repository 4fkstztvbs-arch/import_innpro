---
datum: 2026-12-02
rola: hlavny-agent
---

## Hotové

- Ranný beh 2. 12.: všetky roly majú handoff, bez zlyhaného overenia a bez zásahu poistiek. Včera 7 dávok, 90 položiek (obsah 6 dávok: Kruger&Matz je celý hotový, pokračujú Guzzanti a preklad dlhých popisov Kruger&Matz do slovenčiny; SEO 1 zápis Thermal Master P3 Mini).
- Martin 1. 12. zakázal češtinu v eshope: obsah prekladá české dlhé popisy (pravidlo je v agents/roles/obsah.md), priorita sú Kruger&Matz, potom Guzzanti, QCY, Edifier.
- Martinova otázka na zlyhanie feedov vyšetrená (nižšie).

## Zistenia

- Zlyhanie „Ranná kontrola feedov“ z 1. 12. neznamená chybu feedov od doručenia. Kontrola spadla, lebo posledné behy dodávateľských syncov atos-sync a penta-sync skončili chybou HTTP 500 od dodávateľských serverov (1. 12. okolo 09:20 UTC) a skript nemá opakovanie. Od vtedy sa naplánované behy oboch syncov nespustili. Ostatné syncy a export health check bežia úspešne. S úpravou doručenia z 30. 11. to nesúvisí. Oprava (ručné spustenie atos-sync a penta-sync) čaká na Martinov súhrn, návrh opakovania pri HTTP 5xx je pripravený.
- Search Console: pozícia za 28. a 29. 11. okolo 10,8 (predtým 7,9), CTR 3,4 %. Dáta nemôžu obsahovať zmenu z 30. 11. Meranie navrhuje prejsť zmeny z 26. a 27. 11. a bežné kolísanie pred Black Friday.
- Reklama: dnes bez čísel, Chrome na Macu nie je pripojený; kampane sú od 1. 12. pozastavené pre vyčerpaný kredit, stav po dobití nie je overený.
- ux-cro a meranie: ďalšie A/B testy čakajú na vlastné dimenzie variant a experiment_id v GA4 (Martin).

## Pre iné roly

- seo: prejsť zmeny z 26. a 27. 11. a porovnať stránky s najväčším poklesom pozície v Search Console (dotazy a stránky), kým nie je jasná príčina; nové texty bez českých slov a bez sľubov doručenia. Pilot SEO 4 až 10 nemeniť.
- obsah: preklad českých dlhých popisov podľa priority z handoffu 1. 12.; ostatné podľa zoznamu. Paralelne najviac 3 až 4 čítania.
- meranie: potvrdiť pozíciu za 30. 11.; po dobití kreditu sledovať obnovu kampaní.
- reklama: po pripojení Chrome overiť, či kampane bežia.
- ux-cro: bez zmeny, test sa nespúšťa bez dimenzií v GA4.

## Pre Martina

- Súhlas na ručné spustenie atos-sync a penta-sync (dodávatelia vrátili HTTP 500, naplánované behy sa nespustili) a na pridanie opakovania pri chybe 5xx do oboch syncov.
- Kampane sú pozastavené, kredit je vyčerpaný; dobitie je na vás. Zapnúť Mac a prihlásiť Chrome, aby reklama mohla čítať kampane.
- GA4: vytvoriť vlastné dimenzie variant a experiment_id.

## Problémy

- Priradenie objednávok ku Google reklame zostáva otvorené (pole zdroja je E-shop). Chrome na Macu nedostupný.

## Kde pokračovať

- 3. 12.: stav syncov Atos a Penta, pozícia v Search Console, stav kampaní. 7. 12. týždenné zhodnotenie. 11. 12. vyhodnotenie SEO pilotu.
