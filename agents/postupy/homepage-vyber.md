# Výmena produktov na homepage (každý pondelok ráno)

Martin 25. 12. 2026: produkty na homepage sa menia každý pondelok ráno. Robí to rola ux-cro ako PRVÝ krok prvého pondelkového behu, aj keď nemá iné zadanie. Nepočíta sa do `uxZmienSablonyNaTyzden`.

Ceny a dostupnosť sa obnovujú samy každé 3 hodiny (workflow `dizajn-2027-produkty`). Tu sa mení len výber v `assets/ux/dizajn-2027/zoznam.json`.

## Postup

1. Predaje: administrácia `/admin/statistika-produktov/`, vlastné obdobie posledných 60 dní, zoradené podľa kusov. Čísla sa nezapisujú do repozitára, je verejný.
2. `najpredavanejsie`: 8 najpredávanejších podľa kusov, ktoré majú cenu od 15 € a sú skladom. Poradie podľa predaných kusov. Vynechať metráž, náplne, náhradné diely a výrobky so sporným zdravotným tvrdením. Nadpis hovorí „Najpredávanejšie za posledné dva mesiace“, takže sem nepatrí nič, čo sa v tom období nepredávalo.
3. `uvod`: 5 až 6 produktov, na webe sú prvé tri dostupné. Aspoň dva sa oproti minulému týždňu zmenia. Vyberať podľa sezóny na najbližšie 4 týždne a podľa záujmu (Search Console, GA4), z rôznych kategórií, prvý má mať najlepšiu fotku.
   - január, február: kúrenie, termostaty, záložné zdroje, autobatérie a štartovacie boxy, práca z domu
   - marec až máj: loďky a echosondy, záhrada, náradie, šport vonku
   - jún až august: klimatizácie a ventilátory, cestovanie, solárne nabíjanie, bazén
   - september, október: škola, počítače, 3D tlač, loďky
   - november, december: darčeky, audio, osvetlenie, záložné zdroje
4. `potreby`: šesť tém, ich názvy, texty a adresy ostávajú. V každej 4 až 6 produktov, prvé štyri dostupné sú na webe. Vymeniť tie, ktoré nie sú skladom alebo sa dlho nepredali.
5. `akcia`: jeden produkt so skutočnou prečiarknutou cenou, inak nechať.
6. Nový produkt pridať príkazom `node scripts/homepage-vyber.js pridat <kluc> </adresa/> "<krátky slovenský názov do 60 znakov>"`. Sám overí sklad a fotku. Fotku si pozrieť: bez ľudí, bez textu a loga v obraze.
7. Do `vyber` zapísať dnešný dátum, spustiť `node scripts/homepage-vyber.js kontrola` a `node scripts/dizajn-2027-produkty.js`. Bez zelenej kontroly nič nenasadzovať, ostáva minulotýždňový výber.
8. Záznam do `agents/changelog/` (system `sablona`), zlúčiť do main, po 10 minútach pozrieť homepage na mobile aj počítači.

Nemeniť ceny, viditeľnosť ani dostupnosť. Staré fotky v `img/` nemazať. Martinovi sa píše, len ak výmena zlyhala.
