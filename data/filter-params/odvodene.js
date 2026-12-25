// Filtre odvodené z názvu, krátkeho popisu a parametrov výrobku pre kategórie, kde dodávateľ hotové parametre neposiela.
// Každé pravidlo: kategorie = konce ciest kategórií, filtre = { názov filtra v Shoptete: funkcia(kontext) -> hodnota alebo '' }.
// Kontext: n = názov, t = názov + krátky popis, p = parametre z feedu. Text n a t je bez diakritiky a malými písmenami.
const prvy = (t, zoznam) => { for (const [re, hodnota] of zoznam) if (re.test(t)) return hodnota; return ''; };
const cislo = (m) => (m ? parseFloat(String(m[1]).replace(',', '.')) : NaN);
const rozsah = (x, hranice, j) => {
  if (!(x > 0)) return '';
  for (let i = 0; i < hranice.length; i++) if (x < hranice[i]) return i ? `${hranice[i - 1]} – ${hranice[i]} ${j}` : `do ${hranice[0]} ${j}`;
  return `${hranice[hranice.length - 1]} ${j} a viac`;
};
const trieda = ({ t }) => {
  const m = t.match(/(?:energeticka tr[ii]da|en\.? ?tr[ii]da|trida energeticke ucinnosti|energeticka ucinnost)[:\s]*([a-g])(?:\+{0,3})?\b(?!\+)/);
  return m && !/\+/.test(t.slice(m.index, m.index + m[0].length + 1)) ? m[1].toUpperCase() : '';
};
const cm = (t, re) => { const m = t.match(re); let x = cislo(m); if (x > 300) x /= 10; return x; };
const sirka = ({ t }) => {
  let x = cm(t, /(?:sirk[ay]|\bs\.)[^0-9]{0,12}(\d{2,3}(?:[.,]\d+)?) ?(?:cm)?/);
  if (!(x >= 30 && x <= 130)) {
    const m = t.match(/(\d{2,4}(?:[.,]\d+)?) ?(?:cm|mm)? ?[x×] ?(\d{2,4}(?:[.,]\d+)?) ?(?:cm|mm)? ?[x×] ?(\d{2,4}(?:[.,]\d+)?)/);
    if (m && /v ?x ?s ?x ?h/.test(t)) { x = parseFloat(m[2].replace(',', '.')); if (x > 300) x /= 10; }
  }
  return x >= 30 && x <= 130 ? x : NaN;
};
const vstavany = ({ t }) => (/vestav|vstav|integrovan/.test(t) ? 'Vstavaný' : /volne sto|volnesto/.test(t) ? 'Voľne stojaci' : '');
const obj = (t) => { const m = [...t.matchAll(/(\d{1,2}(?:[.,]\d+)?) ?(?:l|litr\w*|litrov)\b/g)].map((x) => cislo(x)).filter((x) => x >= 1 && x <= 40); return m.length ? m[0] : NaN; };

const FARBY = [
  [/viacfareb|vicebarev|multicolor|rainbow|duha|duhov|gradient|galaxy|starlit|magic/, 'viacfarebná'],
  [/priehlad|pruhled|transparent|clear\b/, 'priehľadná'],
  [/ciern|cern|black|czarn/, 'čierna'], [/strieb|stribr|silver|nerez|chrom|titan/, 'strieborná'],
  [/\bbiel|\bbil[aye]|white|snehov/, 'biela'], [/\bsiv|\bsed[aiey]|grey|gray|antracit|grafit|szar/, 'sivá'],
  [/ruzov|ruze|pink|blush|sakura/, 'ružová'], [/oranz/, 'oranžová'], [/fialov|purple|levandul|liliow/, 'fialová'],
  [/modr|\bblue|tyrkys|azur|niebiesk/, 'modrá'], [/zelen|green|olivov|matov|khaki/, 'zelená'], [/cerven|\bred\b|bordo|czerwon/, 'červená'],
  [/zlt|zlut|yellow/, 'žltá'], [/zlat|gold/, 'zlatá'], [/bezov|kremov|cream|slonov|telov/, 'béžová'], [/hned|brown|bronz|medi?en|drev|brez/, 'hnedá'],
];
// Prvá farba v texte rozhoduje; „čierno-biela“ je čierna.
const farba = (t) => { let naj = 1e9, f = ''; for (const [re, h] of FARBY) { const m = t.match(re); if (m && (h === 'viacfarebná' || m.index < naj)) { naj = h === 'viacfarebná' ? -1 : m.index; f = h; } } return f; };

const FILAMENT = {
  Farba: ({ n }) => farba(n.replace(/creality|galaxy s\d/g, '')),
  'Typ filamentu': ({ n }) => prvy(n, [[/-cf\b|carbon|uhlikov/, 's uhlíkovými vláknami'], [/-gf\b|sklen/, 'so sklenými vláknami'], [/silk|hodvab/, 'hodvábny lesk'], [/wood|drev/, 'drevený vzhľad'], [/glow|luminous|svietiac/, 'svietiaci v tme'], [/matt?e|matn/, 'matný'], [/marble|mramor/, 'mramorový vzhľad'], [/high.?speed|\bhs\b|\+hs|rapid|hyper|rychl/, 'na rýchlu tlač'], [/pla\+|petg\+|asa\+|abs\+|pla ?pro|pla plus|tough/, 'so zvýšenou pevnosťou'], [/./, 'štandardný']]),
  'Hmotnosť balenia': ({ n }) => { const m = n.match(/(\d(?:[.,]\d+)?) ?kg/); return m ? `${m[1].replace('.', ',')} kg` : ''; },
};

module.exports = {
  farba,
  pravidla: [
    { kategorie: ['PLA filamenty', 'PETG filamenty', 'ABS a ASA filamenty', 'TPU filamenty'], filtre: FILAMENT },
    { kategorie: ['Chladničky', 'Vstavané chladničky', 'Vstavané chladenie'], filtre: {
      'Typ chladničky': ({ t }) => prvy(t, [[/americk|side.?by.?side|french door|ctyrdver|stvordver/, 'americká a viacdverová'], [/mraz\w* (?:dole|dolu|vespod)|dolni mraz|kombinovan/, 's mrazničkou dole'], [/mraz\w* (?:nahore|hore)|horni mraz|dvoudver|dvojdver/, 's mrazničkou hore'], [/minibar|autochladnic|chladici box|prenosn|frost vault/, 'prenosná a minibar'], [/monoklimat|bez mraz|jednodver/, 'jednodverová']]),
      'No Frost': ({ t }) => (/no ?-?frost|nofrost|beznamraz/.test(t) && !/less ?frost|low ?frost/.test(t) ? 'Áno' : ''),
      'Energetická trieda': trieda,
      'Umiestnenie spotrebiča': vstavany,
      'Šírka spotrebiča': (k) => { const x = sirka(k); return x ? (x < 56 ? 'do 56 cm' : x <= 62 ? 'okolo 60 cm' : 'nad 62 cm') : ''; },
      Farba: ({ t }) => farba((t.match(/(?:barva|barve|farba|provedeni)[:\s]*[a-z -]{3,20}/) || t.match(/\b(bila|biela|cerna|cierna|stribrna|nerez\w*|cervena|kremova)\b/) || [''])[0]),
    } },
    { kategorie: ['Práčky'], filtre: {
      'Náplň prania': ({ t }) => { const m = [...t.matchAll(/(\d{1,2}(?:[.,]5)?) ?kg/g)].map((x) => cislo(x)).filter((x) => x >= 3 && x <= 14); return m.length ? `${String(Math.max(...m)).replace('.', ',')} kg` : ''; },
      Plnenie: ({ t }) => prvy(t, [[/hornim? pln|plneni\w* (?:s?hora|shora|vrchem)|vrchem pln|vrchnim pln|zhora/, 'zhora'], [/predni\w* pln|predem pln|zepredu|spredu|predkem/, 'spredu']]),
      'Otáčky odstreďovania': ({ t }) => { const m = t.match(/(\d) ?(\d00) ?(?:ot|rpm)/); return m ? `${m[1]}${m[2]} ot./min` : ''; },
      'Energetická trieda': trieda,
      Sušenie: ({ t }) => (/se susickou|se susenim|so susick|pracka se sus|susenim/.test(t) ? 'Áno' : ''),
    } },
    { kategorie: ['Sušičky bielizne'], filtre: {
      'Náplň sušenia': ({ t }) => { const m = [...t.matchAll(/(\d{1,2})(?: ?kg|(?= *;))/g)].map((x) => cislo(x)).filter((x) => x >= 5 && x <= 12); return /kg/.test(t) && m.length ? `${m[0]} kg` : ''; },
      'Energetická trieda': trieda,
    } },
    { kategorie: ['Umývačky riadu', 'Vstavané umývačky riadu'], filtre: {
      'Počet súprav riadu': ({ t }) => { const m = t.match(/(\d{1,2}) ?(?:sad|souprav|suprav|jidelnich|sada)/); return m && +m[1] >= 4 && +m[1] <= 18 ? m[1] : ''; },
      'Šírka spotrebiča': (k) => { const x = sirka(k); return x ? (x < 50 ? 'úzka, 45 cm' : x <= 62 ? 'okolo 60 cm' : '') : ''; },
      'Energetická trieda': trieda,
      'Umiestnenie spotrebiča': vstavany,
    } },
    { kategorie: ['Mikrovlnné rúry', 'Vstavané mikrovlnné rúry'], filtre: {
      Objem: ({ t }) => rozsah(obj(t.replace(/.*?(?=objem)/, '')) || obj(t), [21, 26], 'l'),
      Gril: ({ t }) => (/\bgril/.test(t) && !/bez gril/.test(t) ? 'Áno' : ''),
      'Umiestnenie spotrebiča': vstavany,
    } },
    { kategorie: ['Horúcovzdušné fritézy a multifunkčné hrnce'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n + ' ' + t.slice(0, 260), [[/prislusenstvo|nahradn|papir|forma na|sada doplnk|friteoiicz/, 'príslušenstvo'], [/horkovzdus|horucovzdus|air ?fry|aircook|airfry/, 'horúcovzdušná fritéza'], [/multicook|multifunkc\w* (?:hrnec|hrniec|varic)|multivar|tlakov/, 'multifunkčný hrniec'], [/pomal\w* (?:hrn|var)|slow/, 'pomalý hrniec'], [/vortex/, 'horúcovzdušná fritéza'], [/instant pot|elektricky hrnec/, 'multifunkčný hrniec'], [/crock/, 'pomalý hrniec'], [/friteza|fryer/, 'klasická fritéza'], [/pecici|remoska/, 'pečiaci hrniec']]),
      Objem: ({ t }) => rozsah(obj(t), [4, 6, 8], 'l'),
    } },
    { kategorie: ['Grily, pekárne, variče'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n, [[/ryzovar|rice/, 'ryžovar'], [/pekarn|breadmaker/, 'domáca pekáreň'], [/pizz/, 'pec na pizzu'], [/varn|varic|plotyn|ce-|indukc/, 'varná doska a varič'], [/raclette|gril/, 'gril']]) || prvy(t.slice(0, 300), [[/ryzovar/, 'ryžovar'], [/pekarn/, 'domáca pekáreň'], [/pizz/, 'pec na pizzu'], [/varic|plotyn|varna deska/, 'varná doska a varič'], [/raclette|gril/, 'gril']]),
    } },
    { kategorie: ['Vysávače', 'Tyčové vysávače', 'Vreckové a bezvreckové vysávače'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n + ' ' + t.slice(0, 300), [[/nahradn|filtr? |filter |spojka|kefk|kartac pro|sacky|vrecka do|baterie pro|prislusenstvo k/, 'príslušenstvo'], [/robotick|robot /, 'robotický vysávač'], [/steam|parni|parny/, 'parný čistič'], [/tycov|2v1|stick/, 'tyčový vysávač'], [/bezsack|bezvreck|cyklon/, 'bezvreckový vysávač'], [/sackov|vreckov/, 'vreckový vysávač'], [/rucni|rucny/, 'ručný vysávač']]),
    } },
    { kategorie: ['Upratovacie pomôcky'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n, [[/navlek|nahrad|nahradn/, 'náhradný návlek a diel'], [/mop/, 'mop'], [/cistic|koncentrat|prostred|sprej/, 'čistiaci prostriedok'], [/houb|draten|hubk/, 'hubka a drôtenka'], [/kartac|kefa|smetak|smetak|metl|koste|lopat/, 'kefa, metla a lopatka'], [/sterk|okn|sklo/, 'umývanie okien'], [/uterk|hadr|utierk|handr/, 'utierka'], [/kbelik|vedro/, 'vedro'], [/rukavic/, 'rukavice']]) || prvy(t.slice(0, 200), [[/mop/, 'mop'], [/okn/, 'umývanie okien']]),
    } },
    { kategorie: ['Vákuovačky a zváračky fólií'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n + ' ' + t.slice(0, 120), [[/folie|sacky|sacek|vreck|role/, 'fólie a vrecká'], [/doza|nadob|viecko|viko/, 'dóza'], [/./, 'vákuovačka']]),
    } },
    { kategorie: ['Fény a teplovzdušné kefy', 'Starostlivosť o vlasy'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n + ' ' + t.slice(0, 200), [[/kulmofen|horkovzdusn\w* kulm|teplovzdusn/, 'teplovzdušná kefa'], [/zehlick|narovnav/, 'žehlička na vlasy'], [/kulm|natack|ondulac/, 'kulma'], [/\bfen|vysousec|susic|dryer/, 'fén'], [/strojcek|zastrihov/, 'strihací strojček']]),
    } },
    { kategorie: ['Osobné váhy'], filtre: {
      'Typ produktu': ({ t }) => prvy(t, [[/bmi|telesn\w* tuk|diagnost|analyz|smart|bluetooth/, 's meraním zloženia tela'], [/analog|mechanic/, 'analógová'], [/./, 'digitálna']]),
    } },
    { kategorie: ['Notebooky'], filtre: {
      Uhlopriečka: ({ t, p }) => { const m = t.match(/displej (\d{2}(?:[.,]\d)?) ?"/) || t.match(/\b(1[1-8](?:[.,]\d)?) ?"/); return m ? `${m[1].replace('.', ',')}"` : (p['Uhlopriečka'] || ''); },
      'Pamäť RAM': ({ t, p }) => { const m = t.match(/ram (\d+) ?gb/); return m ? `${m[1]} GB` : (p['Pamäť RAM'] || ''); },
      Úložisko: ({ t }) => { const m = t.match(/ssd (\d+) ?(gb|tb)/); if (!m) return ''; return m[2] === 'tb' ? `${m[1]} TB` : (+m[1] >= 1000 ? `${Math.round(m[1] / 1000)} TB` : `${m[1]} GB`); },
      Procesor: ({ t }) => prvy(t, [[/apple (?:m\d|a\d)/, 'Apple'], [/ryzen|\bamd\b/, 'AMD'], [/intel|core i|celeron|pentium/, 'Intel'], [/snapdragon/, 'Snapdragon']]),
    } },
    { kategorie: ['Autorádiá'], filtre: {
      'CarPlay a Android Auto': ({ t }) => (/car ?play|android ?auto/.test(t) ? 'Áno' : ''),
      'DAB príjem': ({ t }) => (/\bdab|\d+dab/.test(t) ? 'Áno' : ''),
      Bluetooth: ({ t }) => (/bluetooth|\d+bt\b/.test(t) ? 'Áno' : ''),
      'Veľkosť autorádia': ({ t }) => prvy(t, [[/2 ?-?din/, '2 DIN'], [/1 ?-?din/, '1 DIN']]),
    } },
    { kategorie: ['Zavážacie loďky'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/bateri|akumul/, 'batéria'], [/nabijac/, 'nabíjačka'], [/lodk\w* (?!.*(?:pre lodk|na lodk))|v0?\d{2,3}/, 'zavážacia loďka'], [/./, 'príslušenstvo']]),
      GPS: ({ n, t }) => (/\bgps/.test(n + ' ' + t.slice(0, 500)) ? 'Áno' : ''),
      Sonar: ({ n, t }) => (/sonar/.test(n + ' ' + t.slice(0, 500)) ? 'Áno' : ''),
    } },
    { kategorie: ['Prenosné elektrické stanice', 'Prenosné nabíjacie stanice'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/kabel|adapter|nabijack|konektor|hub|taska|obal|vozik|rozsirenie/, 'kábel a príslušenstvo'], [/solar/, 'solárny panel'], [/bateria|expansion/, 'prídavná batéria'], [/./, 'nabíjacia stanica']]),
      'Výkon stanice': ({ n }) => { if (/kabel|adapter|solar|nabijack|bateria/.test(n)) return ''; const m = n.match(/(\d{3,4}) ?w\b/); return rozsah(cislo(m), [500, 1000, 2000], 'W'); },
    } },
    { kategorie: ['VR okuliare a príslušenstvo'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/puzdr|case|nabij|dock|kabel|adapter|bateri|popruh|strap|drziak|nahrad|kryt|sosovk|podloz|stojan|remien|headstrap|facial|ovladac|grip|lens|vankus/, 'príslušenstvo'], [/inteligent|smart|\bar\b|okuliar|glasses/, 'inteligentné a AR okuliare'], [/quest|pico|headset|vr/, 'VR headset']]),
    } },
    { kategorie: ['Turistika a outdoor'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/celovk|celova/, 'čelovka'], [/lampa|lampas|svetl|svitiln|baterka|svietidl/, 'lampa a svietidlo'], [/ksiltov|cepic|ciapk/, 'čiapka so svetlom'], [/\bstan|pristres|plachta|celta/, 'stan a prístrešok'], [/spac|karimat|matrac|nafukov/, 'spanie'], [/cerpadl|pump|kompresor/, 'čerpadlo'], [/sprch/, 'sprcha'], [/lahev|flasa|termo|vak na vodu|kanyst/, 'fľaša a nádoba'], [/batoh|taska|vak|ledvin/, 'batoh a taška'], [/varic|horak|grilo|jidel|riad|nadobi/, 'varenie v prírode'], [/stol|zidl|stolick|kresl|lehatk/, 'kempingový nábytok'], [/noz|multifunk|sekera|lopat|pilk/, 'nôž a náradie'], [/hul|palic/, 'trekingové palice'], [/plast|bunda|rukavic|ponoz|navlek/, 'oblečenie']]),
    } },
    { kategorie: ['Elektromobilita'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/kolobez/, 'elektrická kolobežka'], [/redukc|adapt/, 'redukcia'], [/zasuvk|vidlic/, 'zásuvka a vidlica'], [/wallbox|nabijec|nabijac/, 'nabíjačka'], [/kabel/, 'nabíjací kábel'], [/./, 'príslušenstvo']]),
    } },
    { kategorie: ['Sieťové switche'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/kabel|modul|sfp\+? (?:direct|modul)|injektor|adapter/, 'kábel a príslušenstvo'], [/./, 'switch']]),
      PoE: ({ n }) => (/poe/.test(n) && !/kabel/.test(n) ? 'Áno' : ''),
      'Počet portov': ({ n, p }) => { let s = 0; for (const m of n.matchAll(/(\d{1,2})x ?(?:\d(?:[.,]\d)?)?g?-?lan/g)) s += +m[1]; if (!s) { const m = n.match(/(\d{1,2})[- ]?port/); s = m ? +m[1] : parseInt(p['Počet RJ-45 portov'], 10) || 0; } return s ? (s <= 5 ? 'do 5' : s <= 10 ? '6 – 10' : s <= 24 ? '11 – 24' : 'nad 24') : ''; },
    } },
    { kategorie: ['WiFi routery a sieťové karty', 'WiFi routery'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/keystone|kabel|konektor|anten/, 'kábel a príslušenstvo'], [/powerline/, 'sieť cez elektrinu (powerline)'], [/switch/, 'switch'], [/mesh|deco|halo|-pack/, 'mesh systém'], [/extend|zosilnovac|repeater|opakovac/, 'zosilňovač signálu'], [/\beap|\bap\b|access point|pristupov/, 'prístupový bod'], [/router|modem/, 'router'], [/adapter|kart|usb/, 'sieťová karta a adaptér']]),
      'Wi-Fi štandard': ({ n }) => prvy(n, [[/wi-?fi ?7|\bbe\d{4}/, 'Wi-Fi 7'], [/wi-?fi ?6e|\baxe\d{4}/, 'Wi-Fi 6E'], [/wi-?fi ?6|\bax\d{3,4}/, 'Wi-Fi 6'], [/wi-?fi ?5|\bac\d{3,4}/, 'Wi-Fi 5'], [/\bn\d{3}|wireless n/, 'Wi-Fi 4']]),
    } },
    { kategorie: ['Svetlá pre DJ a diskotéky'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/fluid|liquid|kvapalin|naplna/, 'náplň'], [/lanko|kabel|trussing|clamp|stand|drziak|stojan|case|cover|ovladac|controller/, 'príslušenstvo'], [/fog|haze|hmla|smoke|hazer/, 'výrobník hmly'], [/spark|firework|flame|confetti|konfet|bubble|snow/, 'špeciálny efekt'], [/laser/, 'laser'], [/moving|spot|beam|wash/, 'otočná hlava'], [/projector|\bpar\b|reflektor|flood|architect/, 'reflektor'], [/effect|efekt|strob|ball|gul/, 'svetelný efekt']]),
    } },
    { kategorie: ['Herné konzoly'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/ovladac|controller|contr\.|wheel|volant|gamepad/, 'ovládač'], [/nabij|obal|puzdr|kabel|stojan|slucha|headset/, 'príslušenstvo'], [/(?:switch(?: 2)?|oled|lite|playstation|konzol|series [xs]|ps5 (?:slim|pro))/, 'konzola'], [/hra |ns[12] |xsx |ps[45] /, 'hra']]),
      Platforma: ({ n }) => prvy(n, [[/nintendo|\bns[12]\b|switch/, 'Nintendo Switch'], [/xsx|xbox/, 'Xbox'], [/ps[45]|playstation/, 'PlayStation']]),
    } },
    { kategorie: ['Káble, konektory a redukcie'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/adapt|redukc/, 'adaptér a redukcia'], [/kabel|cable|snura/, 'kábel'], [/konektor|zastrck|zasuvk|samica|samec|panelov|neutrik|jack/, 'konektor'], [/di box|splitter|rozboc/, 'rozbočovač']]),
      Rozhranie: ({ n }) => prvy(n, [[/speakon|nl-?\d/, 'speakON'], [/xlr/, 'XLR'], [/rca|cinch/, 'RCA (cinch)'], [/6[.,]3 ?mm|jack 6/, 'jack 6,3 mm'], [/3[.,]5 ?mm/, 'jack 3,5 mm'], [/reproduktorov/, 'reproduktorový kábel'], [/bnc/, 'BNC'], [/rj-?45/, 'RJ45']]),
    } },
    { kategorie: ['Činky a závažia'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/uzaver|stojan|drziak/, 'príslušenstvo'], [/kettlebell/, 'kettlebell'], [/kotouc|kotuc|zavazi/, 'kotúč a závažie'], [/\bos[ay]?\b|tyc|\bosa\b/, 'os a tyč'], [/cink/, 'činky']]),
    } },
    { kategorie: ['Fontány a napájačky'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/filt/, 'náhradný filter'], [/cerpad|pump/, 'čerpadlo'], [/fontan|fountain|napajac/, 'fontána'], [/./, 'príslušenstvo']]),
    } },
    { kategorie: ['Autokozmetika a chémia'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/sampon|shampoo|pena/, 'šampón a pena'], [/vosk|\bwax|lestenk|lestid|keramick/, 'vosk a leštenka'], [/kartac|hubk|houb|uterk|utierk|ubrousk|rukavic|hadr/, 'kefa a utierka'], [/mazi|mazac|vazelin|\blube|olej/, 'olej a mazivo'], [/aditiv|flush|prisad/, 'prísada'], [/skel|sklo|mlzen|sterac|ostrikov/, 'starostlivosť o sklá'], [/osviez|vune/, 'osviežovač'], [/kokpit|palubn|interier|calunen|koz/, 'interiér'], [/rozmraz|odmraz|nemrz/, 'zimná chémia'], [/tmel|lepid|tesn/, 'lepidlo a tmel'], [/cistic|cisteni|odmast/, 'čistič']]),
    } },
    { kategorie: ['Testery a skúšačky'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/kabel|rj45|hdmi|optic/, 'tester káblov'], [/usb/, 'USB tester'], [/bateri|akumul/, 'tester batérií'], [/solar/, 'tester solárnych panelov'], [/napeti|napati|zkousecka|skusack/, 'skúšačka napätia'], [/zasuv/, 'tester zásuviek'], [/lcr|tranzist|sucias/, 'tester súčiastok'], [/multimet/, 'multimeter']]),
    } },
    { kategorie: ['Hudobné nástroje a príslušenstvo'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n + ' ' + t.slice(0, 160), [[/syntet|synth|sekvenc|modul/, 'syntetizátor'], [/pedal|efekt|effect/, 'gitarový efekt'], [/pian|klavir|klaves|keyboard/, 'piano a klávesy'], [/gitar|kytar|bass/, 'gitara a príslušenstvo'], [/bici|bubn|drum/, 'bicie'], [/ladick|metronom/, 'ladička a metronóm']]),
    } },
    { kategorie: ['Športové vybavenie'], filtre: {
      'Typ produktu': ({ n }) => prvy(n, [[/plovak|ventil|pumpa|kompresor/, 'príslušenstvo k paddleboardu'], [/kolobez|odraz/, 'kolobežka a odrážadlo'], [/sipk|terc/, 'šípky a terče'], [/bryl|okuliar/, 'okuliare'], [/paddle|\bsup\b/, 'paddleboard'], [/brusl|korcul|skate/, 'korčule a skateboard'], [/lopt|\bmic\b|mice/, 'lopta'], [/raket|badmint|tenis/, 'raketové športy'], [/prilb|helm|chranic/, 'prilba a chrániče'], [/asics|\bobuv|tenisk/, 'obuv'], [/trampolin/, 'trampolína'], [/san[ie]|boby|kluzak/, 'sane a boby']]),
    } },
    { kategorie: ['Príslušenstvo k spotrebičom'], filtre: {
      'Typ produktu': ({ n, t }) => prvy(n, [[/sack|sacek|vreck|menalux/, 'vrecká do vysávača'], [/kavov/, 'k príprave kávy'], [/filt|hepa|filtr/, 'filter'], [/robot access|kartac|hubic|kefa/, 'kefa a hubica']]) || prvy(t.slice(0, 220), [[/sack|sacek/, 'vrecká do vysávača'], [/filt|hepa/, 'filter'], [/fritez/, 'k fritéze'], [/kav|espres/, 'k príprave kávy'], [/robot/, 'ku kuchynskému robotu'], [/hubic|kartac/, 'kefa a hubica']]),
    } },
  ],
};
