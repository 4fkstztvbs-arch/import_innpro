# Kategórie mimo stromu — penta

Kontrola z 2026-12-17 01:26 UTC.

Tieto kategórie feed zapisoval, ale v strome neexistujú. Shoptet by ich pri
importe vytvoril, preto boli **skrátené na najhlbšieho existujúceho predka** (produkty
zostali v ponuke, len o úroveň vyššie).

Zaradenie treba doriešiť: buď opraviť `categoryRenamesByPath` daného dodávateľa, alebo
kategóriu vedome pridať do Shoptetu a obnoviť `data/known-categories.json` cez
`node scripts/build-known-categories.js`.

| Kategória mimo stromu | Produktov | Zaradené namiesto toho do | Príklad produktu |
|---|---|---|---|
| `Telefóny, TV a audio` | 48 | **bez kategórie** | Selfie tyč FIXED MagSnap s tripodom s podporou MagSafe a bez |
| `Telefóny, TV a audio > Audio > Mikrofóny > Mikrofóny pre foto a video` | 47 | **bez kategórie** | Mikrofón BOYA BY-DM10 lavalier-klopový |
| `Telefóny, TV a audio > Audio > Mikrofóny` | 47 | **bez kategórie** | Mikrofón BOYA BY-DM10 lavalier-klopový |
| `Telefóny, TV a audio > Audio` | 47 | **bez kategórie** | Mikrofón BOYA BY-DM10 lavalier-klopový |
| `Telefóny, TV a audio > Výpredaj` | 43 | **bez kategórie** | Mikrofón BOYA BY-DM10 lavalier-klopový |
