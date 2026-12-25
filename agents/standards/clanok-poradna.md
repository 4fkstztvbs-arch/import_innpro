# Štandard článku Poradne (AI a SEO optimalizácia)

Článok má odpovedať na jednu otázku tak dobre, aby ho vyhľadávač aj AI asistent (ChatGPT, Gemini, Perplexity, AI Overviews) mohli citovať.

## Štruktúra

1. **H1 = názov** (do 65 znakov), s hlavnou frázou na začiatku. Vecne, bez clickbaitu.
2. **Priama odpoveď hneď na začiatku** (2 až 3 vety, „Stručne“): konkrétne odporúčanie alebo záver. AI ťahá úvodnú odpoveď.
3. **Obsah** ako zoznam odkazov na sekcie (kotvy `id`) pri dlhších článkoch.
4. **Sekcie H2 formulované ako otázky alebo jasné témy**, každá sa dá prečítať samostatne (prvá veta odpovedá).
5. **Porovnávacia tabuľka** (`<table>`) pri výbere z viacerých produktov: model, kľúčové parametre, pre koho je. Údaje len overené.
6. **Odporúčané produkty**: názov, 1 až 2 vety „pre koho a prečo“, výhody a obmedzenia, odkaz na produkt (relatívna URL zo Shoptetu). 3 až 8 produktov, len skladom a viditeľné.
7. **Ako vybrať** (kritériá, čísla, pravidlá): konkrétne a overené.
8. **Časté otázky** 4 až 6 (`<details><summary>`), krátke priame odpovede.
9. **Odkazy na kategórie** a súvisiace články Poradne.
10. Na konci „Aktualizované: <mesiac rok>“ a autor „Redakcia PremiumStore.sk“.

## Pravidlá textu

- 700 až 1500 slov, odseky max. 4 vety, konkrétne čísla a jednotky, definície pojmov pri prvom použití.
- Fakty s pôvodom (výrobca, norma, zákon). Žiadne vymyslené testy, hodnotenia ani citácie. Recenzia = zhodnotenie parametrov a zákazníckych hodnotení.
- Žiadne ceny, zľavy, dostupnosť, sľuby doručenia.
- Meta titulok do 60 znakov, meta popis 120 až 155 znakov (polia `metaTitle`, `metaDescription`).
- Obrázky len z CDN eshopu (obrázky produktov) s popisným `alt`.
- Interné odkazy: minimálne 1 na kategóriu a 3 na produkty.
- Ak je tému vhodné, na konci JSON-LD `FAQPage` nevkladať skript (šablóna môže skripty odstrániť), FAQ ostáva v `<details>`.
