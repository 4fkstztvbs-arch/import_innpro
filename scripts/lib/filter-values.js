// Zjednotí hodnoty filtrov: slovenčina, jednotný zápis jednotiek, jedna farba namiesto kombinácií.
// Zákazník inak vidí vo filtri „300W“ aj „300 W“ alebo české a poľské slová.
const { normalizeValue } = require('./param-normalize');
const { farba } = require('../../data/filter-params/odvodene.js');

const bezDiakritiky = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const SLOVNIK = {
  Vyhotovenie: { Kompaktní: 'Kompaktné', Venkovní: 'Vonkajšie', Vnútorný: 'Vnútorné', Klešťový: 'Kliešťové', Stolní: 'Stolové', 'S náklonem a odsazením': 'S náklonom a odsadením', 'S náklonem': 'S náklonom', Přenosné: 'Prenosné', Pokojová: 'Izbové', 'Nouzové / Outdoor': 'Núdzové / outdoor', Univerzální: 'Univerzálne', 'Pre prohnuté TV': 'Pre zakrivené TV', Stavební: 'Stavebné', 'PEN (Tužkový)': 'Ceruzkové', 'na DIN lištu': 'Na DIN lištu', Náhlavní: 'Náhlavné', Ruční: 'Ručné' },
  Druh: { 'Czujnik temp. i wilgotności': 'Senzor teploty a vlhkosti', 'Czujnik_temp._i_wilgotności': 'Senzor teploty a vlhkosti', czujnik_otwarcia_okien_i_drzwi: 'Senzor okien a dverí', 'Senzor okien a dveří': 'Senzor okien a dverí', drewno: 'PLA s drevom', Iný: '', digitální: 'Digitálne', 'Plug-in': 'Do zásuvky' },
  'Spôsob montáže': { Povrchová: 'Na povrch', 'na povrch': 'Na povrch', Zapuštěná: 'Pod omietku', 'Pod omítku': 'Pod omietku', 'Instalace pod omítku': 'Pod omietku', 'Zápusná/ na povrch': 'Na povrch aj pod omietku', 'na stenu': 'Na povrch', 'do krabice': 'Do krabice', 'Na omítku': 'Na povrch' },
  'Určené pre montáž': { 'Na nosnou lištu': 'Na DIN lištu', 'Na nosnou lištu / na panel': 'Na DIN lištu aj panel', 'Na nosnou lištu/panel': 'Na DIN lištu aj panel', 'Na nosnou lištu DIN': 'Na DIN lištu' },
  'Mat. prip. vodičov (meď/hliník)': { Cu: 'Meď' },
  'Počet pólov svorky': { 1: '1-pól', 4: '4-pól', 5: '5-pól' },
  'Pre zariadenie': { Multimedia: 'Multimédiá' },
  'Farba svetla': { multicolor: 'viacfarebná', Viacfarebná: 'viacfarebná', Flame: 'efekt plameňa', flame: 'efekt plameňa', 'Studená biela': 'studená biela', 'Teplá biela': 'teplá biela', 'Denní / přírodní biela': 'neutrálna biela', 'neutrální biela': 'neutrálna biela', 'studená-teplá biela': 'nastaviteľná biela', 'Farebná (RGB)': 'RGB' },
  Aplikácia: { 'TUYA / Smart Life': 'Tuya Smart Life', Tuya: 'Tuya Smart Life' },
  Pripojenie: { 'ZigBee 3.0': 'Zigbee', ZigBee: 'Zigbee', 'Wi-Fi, BLE 4.2': 'Wi-Fi, Bluetooth', 'Bluetooth 4.2 alebo novšie': 'Bluetooth', 'Wi-Fi 2,4 GHz – 802.11 a/b/g/n': 'Wi-Fi', 'Wi-Fi 2,4 GHz': 'Wi-Fi', 'M30 x 1,5 mm': '' },
  Budík: { 'áno, 2 budící časy': 'Áno, dva časy', 'áno, dva budící časy': 'Áno, dva časy', 'áno, 2×': 'Áno, dva časy' },
  'Typ kábla': { 'optické kabely': 'Optický' },
  'Zdroj svetla': {},
  Montáž: { 'Na zeď': 'Na stenu', 'na stenu': 'Na stenu', Nástenné: 'Na stenu', stropný: 'Na strop', 'na stenu + na postavenie': 'Viac možností' },
  Umiestnenie: { Nástenný: 'Na stenu', Stolní: 'Na stôl', Stojanový: 'So stojanom' },
  Zväčšenie: { Variabilní: 'nastaviteľné', 'Více než 20x': 'viac než 20×', 'Do 10x': 'do 10×', '11x - 20x': '11 – 20×' },
  'Počet výstupov': { '3 a více': '3 a viac' }, 'Počet vstupov': { '4 a více': '4 a viac' }, 'Počet tunerov': { '2 a více': '2 a viac', '1×': '1' },
  'Zabudovaný dekodér': { Univerzální: 'Univerzálny', Univerzálni: 'Univerzálny' },
  'Harddisk príprava': { 'externí USB': 'cez USB' },
  'Typ rádia': { 'analogové (FM/AM)': 'analógové (FM/AM)' },
  'Podporované filamenty': { 'żywice światłoczułe': 'fotocitlivá živica' },
  'Napájanie tlačidla': { bezbatériové: 'bez batérie' },
  Priemer: { Univerzální: 'univerzálny' },
  'Smerová charakteristika': { kardioida: 'kardioidná', cardioid: 'kardioidná', superkardioida: 'superkardioidná', 'semi-cardioid': 'kardioidná', 'semi-supercardioid': 'superkardioidná', hyperkardioida: 'hyperkardioidná', 'hypercardioid/lobar': 'hyperkardioidná', 'cardioid/supercardioid': 'kardioidná', všesmerová: 'všesmerová', Všesmerová: 'všesmerová', Jednosmerná: 'kardioidná' },
  Kategória: { 'Sterowniki bram': 'Ovládače brán' },
  'Možnosť postavenie - zavesenie': { 'áno - nie': 'na postavenie', 'áno-nie': 'na postavenie', 'nie - áno': 'na zavesenie', 'áno - áno': 'na postavenie aj zavesenie' },
  Fokus: { 'áno (šroubovací)': 'Áno' },
  'Príjem signálu': { 'DVB-T-T2': 'DVB-T/T2', 'DAB-DVB-T-T2': 'DAB, DVB-T/T2', 'FM-DAB-DVB-T-T2': 'FM, DAB, DVB-T/T2' },
};
// Feed prichádza už po slovensky (data/preklady/parametre.json), kľúče slovníka sú pôvodné texty dodávateľa: platia oba tvary.
for (const [filter, d] of Object.entries(SLOVNIK)) {
  const povodne = Object.entries(d);
  for (const [, ciel] of povodne) if (ciel && !(ciel in d)) d[ciel] = ciel;
  for (const [kluc, ciel] of povodne) { const sk = normalizeValue(filter, kluc); if (sk && !(sk in d)) d[sk] = ciel; }
}
const MATERIAL = [[/kuze|koza|kozen/, 'koža'], [/nerez/, 'nerezová oceľ'], [/ocel|crv|zelez/, 'oceľ'], [/hlinik|alumin/, 'hliník'], [/\bmed\b|ofc|mosadz|mosaz/, 'meď a mosadz'], [/bavln|polyester|nylon|textil|tkanin|oxford/, 'textil'], [/guma|kaucuk|silik/, 'guma a silikón'], [/\beva|\bpur\b|pena/, 'pena'], [/skl[oe]/, 'sklo'], [/drev/, 'drevo'], [/plast|\babs|polypropyl|polykarb|\bpvc|\bpp\b|\bpc\b|\bpa\b/, 'plast'], [/kov|zinek|zinok/, 'kov']];

// Filtre, ktoré zákazníkovi nepomôžu alebo sa takmer neopakujú.
const NEPOUZIVAT = new Set(['Účel', 'Dĺžka záruky (mesiace)', 'LNB typ', 'Šírka balenia', 'Hĺbka balenia', 'Maximálna veľkosť obrazovky', 'Počet elektrických varných zón', 'Prevádzková teplota', 'Spotreba z prijímača', 'Váha netto (g)', 'Kapacita (mAh)', 'Pracovná plocha', 'Prídavné (náhradné) tlačidlo', 'Trieda emisie hluku', 'Klimatická trieda', 'Celková vnútorná kapacita rúry', 'Vnútorná kapacita', 'Impedancia', 'Citlivosť (SPL)', 'Uhlopriečka displeja', 'Typ HD rozlíšenia', 'Poskytovaný OS', 'RMS výkon', 'Zdroj svetla', 'Napájanie']);

function hodnotaFiltra(filter, povodna) {
  let v = String(povodna).replace(/\s+/g, ' ').trim();
  if (NEPOUZIVAT.has(filter)) return '';
  if (/\(s\)/.test(v)) v = v.replace(/ ?zone\(s\)/, '');
  if (/^(?:Úložisko|Kapacita)$/.test(filter)) { const m = v.match(/^(\d+) ?(GB|TB)\b/); if (m) return `${m[1]} ${m[2]}`; }
  if (filter === 'Prenosová frekvencia' && /2,4/.test(v)) return '2,4 GHz Wi-Fi';
  if (filter === 'Rozlíšenie') { const m = v.replace(/(\d) (\d{3})/g, '$1$2').match(/^(\d{3,4}) ?[x×] ?(\d{3,4})/); if (!m) return ''; const s = `${m[1]} × ${m[2]}`; return { '3840 × 2160': '4K UHD (3840 × 2160)', '1920 × 1080': 'Full HD (1920 × 1080)', '2560 × 1440': 'QHD (2560 × 1440)' }[s] || s; }
  if (!v || /^(?:-|–|—|neuv.*|nezad.*|\?)$/i.test(v)) return '';
  if (filter === 'Farba' || filter === 'Farba dverí') return farba(bezDiakritiky(v));
  if (filter === 'Materiál') { const t = bezDiakritiky(v).split(/[,;+/]/)[0]; for (const [re, h] of MATERIAL) if (re.test(t)) return h === 'koža' && /synt|umel/.test(t) ? 'syntetická koža' : h; return ''; }
  const d = SLOVNIK[filter];
  if (d && Object.prototype.hasOwnProperty.call(d, v)) return d[v];
  if (/^(?:áno|ano|tak|yes)$/i.test(v)) return 'Áno';
  if (/^(?:nie|ne|no)$/i.test(v)) return 'Nie';
  if (/^áno[,.]/i.test(v)) v = `Á${v.slice(1)}`;
  if (/^Stupeň krytia/.test(filter)) { const m = v.match(/IP ?(X?\d{1,2}X?|\d{2})/i); return m ? `IP${m[1].toUpperCase()}` : ''; }
  v = v.replace(/^(\d{1,2}) (\d{3})(?=\D)/, '$1$2');
  if (/^\d[\d.,–-]* ?[a-zA-Z°µ]/.test(v)) v = v.replace(/(\d)\.(\d)/g, '$1,$2').replace(/(\d) (\d{3})\b/g, '$1$2').replace(/(\d) ?(kW|W|V|Ah|mAh|A|mm|cm|m|kg|g|l|dB|GB|TB|Hz|MHz|nm)(?![a-zA-Z0-9])/g, '$1 $2').replace(/ ?(?:~|DC|AC)(?: ?-?50(?:\/60)? ?Hz)?$/i, '').replace(/\bKG\b/, 'kg').replace(/(\d) ?L$/, '$1 l');
  else if (/^\d+\.\d+$/.test(v)) v = v.replace('.', ',');
  if (filter === 'Výstupné napätie' || filter === 'Napätie') { v = v.replace(/~? ?-?50.?Hz$/, '').trim(); if (/^(?:220|230)[^\d]*(?:240)?/.test(v) && /V/.test(v)) return '230 V'; }
  // české a poľské zvyšky do filtra nepustíme
  if (/[ěřůąęłśżź]|ní\b.*\b(?:pro|nebo)\b/i.test(v)) return '';
  return v.length <= 30 ? v : '';
}
module.exports = { hodnotaFiltra, bezDiakritiky };
