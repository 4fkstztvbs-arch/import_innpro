/* PremiumStore – nový dizajn 2027: hlavička, menu, homepage, kategória, produktová stránka, pätička.
   Načítava ho vlozit-do-zahlavia.html. Pracuje nad pôvodnou stránkou Shoptetu: natívny formulár, košík, filter aj hľadanie ostávajú,
   mení sa len ich usporiadanie a vzhľad. Vypnutie: REZIM vo vlozit-do-zahlavia.html. */
(function () {
  'use strict';
  var html = document.documentElement, body = document.body;
  if (!html.classList.contains('d27') || !body || window.__d27) return;
  window.__d27 = 1;

  var NAST = window.psDizajn || {};
  var ZDROJ = NAST.zdroj, V = '?v=' + (NAST.verzia || '1');
  var TEL = '+421 48 4151999', TELH = 'tel:+421484151999', MAIL = 'obchod@premiumstore.sk';
  var MAPA = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Národná 2, 974 01 Banská Bystrica');
  var jeHome = body.classList.contains('type-index');
  var jeKat = body.classList.contains('type-category');
  var jeProd = body.classList.contains('type-detail');

  /* ---------- pomocné ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  /* „12 000 mAh“ sa nesmie rozdeliť na dva riadky */
  function pevne(t) { return String(t).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(mAh|Ah|Wh|kWh|GB|TB|W|kW|V|A|m|cm|mm|kg|g|l|ml|ks|°C|lm|Hz)(?![\wÀ-ž]))/g, '$1\u00a0'); }
  function uzol(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function cesta(u) { try { return new URL(u, location.origin).pathname; } catch (e) { return u || ''; } }
  function foto(n) { return ZDROJ + 'img/' + n + '.webp' + V; }
  function eur(n) { return (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0€'; }
  function udalost(meno, p) {
    p = p || {}; p.send_to = 'GA4';
    try { if (typeof window.gtag === 'function') window.gtag('event', meno, p); } catch (e) {}
  }
  var IK = {
    hladat: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    osoba: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4.5-7 8-7s7 2 8 7"/>',
    kosik: '<path d="M3 4h2.5l2.5 11h10l2-8H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    telefon: '<path d="M6.500 3.500 9.500 4l1.500 4-2 1.800a12 12 0 0 0 5.200 5.200l1.800-2 4 1.500.5 3c0 1.500-1.200 2.500-2.500 2.500C10.500 20 4 13.500 4 6c0-1.300 1-2.500 2.500-2.500Z"/>',
    miesto: '<path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    balik: '<path d="m4 8 8-4 8 4v8l-8 4-8-4V8Z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
    spat: '<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    karta: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3 10h18"/>',
    auto: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
    dom: '<path d="m4 11 8-7 8 7v9h-5v-6H9v6H4z"/>',
    vpravo: '<path d="m9 5 7 7-7 7"/>', vlavo: '<path d="m15 5-7 7 7 7"/>', dole: '<path d="m5 9 7 7 7-7"/>', ano: '<path d="m5 12 5 5 9-10"/>'
  };
  function ik(n, v) { v = v || 22; return '<svg class="d7-ik" width="' + v + '" height="' + v + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[n] + '</svg>'; }
  function obr(src, alt, trieda, hned) { return '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '"' + (trieda ? ' class="' + trieda + '"' : '') + (hned ? '' : ' loading="lazy"') + ' decoding="async">'; }
  function tl(t, h, tr) { return '<a class="d7-tl ' + (tr || '') + '" href="' + esc(h) + '">' + t + '</a>'; }

  /* ---------- kategórie ---------- */
  var KAT = [
    ['auto', 'Auto-moto', '/auto-moto/', [['Autodiagnostika', '/autodiagnostika/'], ['Kamery do auta', '/elektronika-do-auta-kamery-do-auta/'], ['Štartovacie boxy', '/autobaterie-nabijacky-a-startovacie-boxy/']]],
    ['smart', 'Smart Home a osvetlenie', '/elektro-smart-home-a-osvetlenie/', [['Smart termostaty', '/smart-termostaty-a-hlavice/'], ['Smart zásuvky', '/smart-domacnost-zariadenia-smart-zasuvky/'], ['LED osvetlenie', '/led-osvetlenie/']]],
    ['tv', 'TV, foto, audio, video', '/tv-foto-audio-video/', [['Projektory', '/projektory-4/'], ['Slúchadlá', '/sluchadla/'], ['Soundbary', '/soundbary/']]],
    ['pc', 'Počítače, mobily a tablety', '/pocitace-mobily-a-tablety/', [['Mini PC', '/mini-pc-2/'], ['Powerbanky', '/powerbanky/'], ['Monitory', '/monitory-2/']]],
    ['3d', '3D tlač a digitálna výroba', '/3d-tlac-a-digitalna-vyroba/', [['3D tlačiarne', '/3d-tlaciarne/'], ['Živice', '/zivice-pre-3d-tlac/'], ['Laserové gravírovanie', '/laserove-gravirovacie-a-rezacie-stroje/']]],
    ['energia', 'Fotovoltika a energie', '/fotovoltaika-a-energie/', [['Záložné zdroje a UPS', '/zalozne-zdroje-a-ups/'], ['LiFePO4 akumulátory', '/lifepo4-akumulatory/'], ['Solárne panely', '/solarne-panely/']]],
    ['dielna', 'Dielňa a záhrada', '/dielna-a-zahrada/', [['Multimetre', '/multimetre-a-kliestove-merace/'], ['Ručné náradie', '/mechanicke-naradie/'], ['Spájkovanie', '/spajkovacie-technika/']]],
    ['sport', 'Cestovanie, šport a outdoor', '/cestovanie-sport-a-outdoor/', [['Zavážacie loďky', '/zavazacie-lodky/'], ['Rotopedy', '/stacionarne-bicykle/'], ['SUP dosky', '/sup-dosky/']]],
    ['dom', 'Domáce spotrebiče', '/domace-spotrebice/', [['Práčky', '/pracky/'], ['Vysávače', '/vysavace/'], ['Klimatizácia', '/klimatizacia/']]],
    ['proaudio', 'Profesionálna audio technika', '/profesionalna-audio-technika/', [['PA reproduktory', '/pa-reproduktory/'], ['Mikrofóny', '/mikrofony-a-bezdrotove-systemy/'], ['Car audio', '/car-audio/']]],
    ['zdravie', 'Zdravie a starostlivosť', '/zdravie-a-starostlivost/', [['Zubné kefky', '/starostlivost-o-zuby-elektricke-zubne-kefky/'], ['Osobné váhy', '/osobne-vahy/'], ['Starostlivosť o vlasy', '/starostlivost-o-vlasy/']]],
    ['chov', 'Chovateľské potreby', '/chovatelske-potreby/', [['Fontány', '/fontany-pre-psy-a-macky/'], ['Dávkovače krmiva', '/misky-a-davkovace-krmiva/'], ['Pelechy', '/pelechy-pre-psy-a-macky/']]]
  ];

  /* strom z natívneho menu: [{t, h, d:[{t, h, d:[…]}]}] */
  function vetva(ul) {
    return $$(':scope > li', ul).map(function (li) {
      var a = $(':scope > a:not(.menu-image)', li) || $(':scope > div > a:not(.menu-image)', li);
      if (!a || !txt(a)) return null;
      var pod = $(':scope > ul', li) || $(':scope > div > ul', li);
      return { t: txt(a).replace(/,\s*$/, ''), h: a.getAttribute('href'), d: pod ? vetva(pod) : [] };
    }).filter(Boolean);
  }
  var strom = null;
  function stromKat() {
    if (strom) return strom;
    var ul = $('#navigation ul.menu-level-1');
    strom = ul ? vetva(ul) : [];
    return strom;
  }

  /* ---------- hlavička ---------- */
  function hlavicka() {
    var stara = $('#header');
    if (!stara || $('.d7-hl')) return;
    var rychle = [['Auto-moto', '/auto-moto/'], ['Smart Home', '/elektro-smart-home-a-osvetlenie/'], ['TV a audio', '/tv-foto-audio-video/'], ['3D tlač', '/3d-tlac-a-digitalna-vyroba/'], ['Záloha energie', '/zalozne-zdroje-a-ups/'], ['Dielňa', '/dielna-a-zahrada/'], ['Spotrebiče', '/domace-spotrebice/'], ['Zavážacie loďky', '/zavazacie-lodky/']];
    var info = [['Kde je moja objednávka', '/moja-objednavka/'], ['Doprava a platba', '/doprava-a-platba/'], ['Vrátenie a reklamácie', '/vratenie-a-reklamacie/'], ['Poradňa', '/poradna/']];
    var h = uzol('<header class="d7-hl">' +
      '<div class="d7-hl-pas"><div class="d7-w"><a href="/kontakty/">' + ik('miesto', 17) + 'Predajňa Banská Bystrica, Národná 2, po až pia 9:00 – 17:00</a>' +
      '<nav aria-label="Pomoc">' + info.map(function (i) { return '<a href="' + i[1] + '">' + i[0] + '</a>'; }).join('') + '<a class="d7-hl-tel" href="' + TELH + '">' + TEL + '</a></nav></div></div>' +
      '<div class="d7-w d7-hl-hlavny"><a class="d7-logo" href="/" aria-label="PremiumStore.sk, domov"><img src="' + foto('logo') + '" alt="PremiumStore.sk" width="224" height="41"></a>' +
      '<button type="button" class="d7-menu-tl" aria-expanded="false" aria-controls="d7-menu"><span class="d7-otv">' + ik('menu', 20) + '</span><span class="d7-zat">' + ik('x', 20) + '</span>Produkty</button>' +
      '<div class="d7-hladaj"></div>' +
      '<div class="d7-akcie"><a class="d7-a-tel" href="' + TELH + '" aria-label="Zavolať ' + TEL + '">' + ik('telefon', 24) + '</a>' +
      '<a class="d7-a-ucet" href="/klient/">' + ik('osoba', 24) + '<span>Účet</span></a>' +
      '<a class="d7-a-kosik" href="/kosik/" rel="nofollow">' + ik('kosik', 24) + '<span>Košík</span><b class="d7-pocet" hidden></b></a></div></div>' +
      '<nav class="d7-w d7-rychle" aria-label="Najhľadanejšie kategórie">' + rychle.map(function (r) { return '<a href="' + r[1] + '"' + (location.pathname === r[1] ? ' aria-current="page"' : '') + '>' + r[0] + '</a>'; }).join('') + '<a class="d7-akcia" href="/black-friday/">Akcie</a></nav>' +
      '<div id="d7-menu" class="d7-menu" hidden></div></header>');
    stara.parentNode.insertBefore(h, stara);

    var hl = $('.search', stara) || $('.search');
    if (hl) {
      $('.d7-hladaj', h).appendChild(hl);
      var pole = $('input.js-search-input', hl);
      if (pole) { pole.placeholder = window.innerWidth < 768 ? 'Názov, značka alebo kód' : 'Názov, značka alebo kód produktu'; pole.setAttribute('aria-label', 'Hľadať v obchode'); }
      /* našepkávač je otvorený, len kým zákazník píše */
      var hb = $('.d7-hladaj', h);
      hb.addEventListener('focusin', function () { hb.classList.add('d7-pise'); });
      document.addEventListener('click', function (e) { if (!hb.contains(e.target)) hb.classList.remove('d7-pise'); });
      document.addEventListener('focusin', function (e) { if (!hb.contains(e.target)) hb.classList.remove('d7-pise'); });
      var ht = $('.search-button', hl); if (ht) ht.setAttribute('aria-label', 'Hľadať');
    }
    kosikPocet(h);
    menu(h);
    html.classList.add('d27-hl');
  }

  function kosikPocet(h) {
    var zdroj = $('#header a.cart-count'), ciel = $('.d7-pocet', h), odkaz = $('.d7-a-kosik', h);
    if (!zdroj) return;
    function obnov() {
      var i = $('i', zdroj), n = i ? i.textContent.replace(/\D/g, '') : '';
      var ma = n && +n > 0, cena = txt($('.cart-price', zdroj));
      ciel.hidden = !ma; ciel.textContent = ma ? n : '';
      $('span', odkaz).textContent = ma && cena && !/prázdn/i.test(cena) ? cena : 'Košík';
      odkaz.setAttribute('aria-label', ma ? 'Košík, počet kusov ' + n : 'Košík');
    }
    obnov();
    new MutationObserver(obnov).observe(zdroj, { childList: true, subtree: true, characterData: true });
    ['ShoptetCartUpdated', 'ShoptetDOMCartCountUpdated'].forEach(function (u) { document.addEventListener(u, obnov); });
  }

  function menu(h) {
    var tlac = $('.d7-menu-tl', h), box = $('.d7-menu', h), hotove = false, aktivna = -1, cas;
    var RADY = { '/auto-moto/': ['Sadne to do vášho auta?', 'Povedzte nám značku, model a rok výroby. Pomôžeme vám to overiť pred nákupom.', 'ottocast'] };
    var polozky = [];
    function ukaz(i) {
      if (i === aktivna) return;
      aktivna = i;
      var k = polozky[i], r = RADY[k.h] || ['Neviete si vybrať?', 'Povedzte nám, na čo to potrebujete. Pomôžeme vám porovnať parametre aj cenu.', k.foto];
      $$('.d7-m-kat a', box).forEach(function (a, j) { a.classList.toggle('je', j === i); });
      $('.d7-m-obsah', box).innerHTML = '<a class="d7-m-nadpis" href="' + esc(k.h) + '">' + esc(k.t) + '</a><div class="d7-m-pod">' + k.d.map(function (s) {
        return '<div><a href="' + esc(s.h) + '">' + esc(s.t) + '</a>' + s.d.slice(0, 3).map(function (x) { return '<a class="d7-m-3" href="' + esc(x.h) + '">' + esc(x.t) + '</a>'; }).join('') + (s.d.length > 3 ? '<a class="d7-m-3 d7-m-dalsie" href="' + esc(s.h) + '">Všetky (' + s.d.length + ')</a>' : '') + '</div>';
      }).join('') + '</div><a class="d7-m-vsetko" href="' + esc(k.h) + '">Zobraziť celú kategóriu</a>';
      $('.d7-m-rada', box).innerHTML = '<strong>' + esc(r[0]) + '</strong>' + (r[2] ? obr(foto(r[2]), '', '', true) : '') + '<p>' + esc(r[1]) + '</p><a href="' + TELH + '">' + ik('telefon', 18) + TEL + '</a>';
    }
    function postav() {
      hotove = true;
      var s = stromKat();
      polozky = KAT.map(function (k) {
        var v = s.filter(function (x) { return cesta(x.h) === k[2]; })[0];
        return { t: k[1], h: k[2], foto: k[0], d: v && v.d.length ? v.d : k[3].map(function (p) { return { t: p[0], h: p[1], d: [] }; }) };
      });
      box.innerHTML = '<div class="d7-w"><nav class="d7-m-kat" aria-label="Kategórie">' + polozky.map(function (p) { return '<a href="' + p.h + '">' + obr(foto(p.foto), '', '', true) + '<span>' + esc(p.t) + '</span>' + ik('vpravo', 15) + '</a>'; }).join('') + '</nav><div class="d7-m-obsah"></div><aside class="d7-m-rada"></aside></div>';
      $$('.d7-m-kat a', box).forEach(function (a, i) {
        a.addEventListener('mouseenter', function () { clearTimeout(cas); cas = setTimeout(function () { ukaz(i); }, 90); });
        a.addEventListener('mouseleave', function () { clearTimeout(cas); });
        a.addEventListener('focus', function () { ukaz(i); });
      });
      var zaciatok = 0;
      polozky.forEach(function (p, i) { if (location.pathname === p.h || $('.breadcrumbs a[href="' + p.h + '"]')) zaciatok = i; });
      ukaz(zaciatok);
    }
    function otvor(o) {
      if (o && !hotove) postav();
      box.hidden = !o; tlac.setAttribute('aria-expanded', String(o)); html.classList.toggle('d27-menu', o);
      if (o) udalost('d27_menu', { page_path: location.pathname });
    }
    tlac.addEventListener('click', function (e) { e.stopPropagation(); otvor(box.hidden); });
    document.addEventListener('click', function (e) { if (!box.hidden && !box.contains(e.target)) otvor(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { otvor(false); tlac.focus(); } });
  }

  /* ---------- pätička ---------- */
  function paticka() {
    var f = $('#footer');
    if (!f || $('.d7-pat')) return;
    var st = [
      ['Nákup', [['Doprava a platba', '/doprava-a-platba/'], ['Kde je moja objednávka', '/moja-objednavka/'], ['Vrátenie a reklamácie', '/vratenie-a-reklamacie/'], ['Reklamačné podmienky', '/reklamacne-podmienky/'], ['Zákonná záruka', '/zakonna-zaruka/'], ['Obchodné podmienky', '/obchodne-podmienky/'], ['Ochrana osobných údajov', '/podmienky-ochrany-osobnych-udajov/']]],
      ['Pomoc s výberom', [['Poradňa', '/poradna/'], ['Všetky značky', '/znacka/'], ['Akcie', '/black-friday/'], ['Kontakty', '/kontakty/'], ['O nás', '/o-nas/']]],
      ['Môj účet', [['Prihlásenie', '/login/'], ['Registrácia', '/registracia/'], ['Moje objednávky', '/klient/objednavky/']]]
    ];
    var up = 'https://www.premiumstore.sk/user/documents/upload/';
    var loga = [['visa.svg', 'Visa'], ['mcard.svg', 'Mastercard'], ['applepay.svg', 'Apple Pay'], ['gpay.svg', 'Google Pay'], ['packeta.png', 'Packeta'], ['balikovo.png', 'Balíkovo']];
    var otv = window.innerWidth >= 768 ? ' open' : '';
    var p = uzol('<div class="d7-pat"><div class="d7-w"><div class="d7-pat-st"><div class="d7-pat-kontakt"><strong>PremiumStore.sk</strong><p>Predajňa Národná 2<br>974 01 Banská Bystrica<br>Po až pia 9:00 – 17:00</p><a class="d7-pat-tel" href="' + TELH + '">' + TEL + '</a><a href="mailto:' + MAIL + '">' + MAIL + '</a><a class="d7-pat-odst" href="/odstupenie-od-zmluvy/">Odstúpiť od zmluvy tu</a></div>' +
      st.map(function (s) { return '<details' + otv + '><summary>' + s[0] + ik('dole', 18) + '</summary><div>' + s[1].map(function (o) { return '<a href="' + o[1] + '">' + o[0] + '</a>'; }).join('') + '</div></details>'; }).join('') +
      '</div><div class="d7-pat-loga">' + loga.map(function (l) { return '<span><img src="' + up + l[0] + '" alt="' + l[1] + '" loading="lazy"></span>'; }).join('') + '</div></div></div>');
    f.insertBefore(p, f.firstChild);
    $$('details', p).forEach(function (d) { $('summary', d).addEventListener('click', function (e) { if (window.innerWidth >= 768) e.preventDefault(); }); });
  }

  /* ---------- karta produktu ---------- */
  function doKosika(kod, b) {
    var s = window.shoptet && window.shoptet.cartShared;
    if (!s || !s.addToCart) return false;
    if (b) { b.classList.add('caka'); setTimeout(function () { b.classList.remove('caka'); }, 1500); }
    s.addToCart({ productCode: kod, amount: 1 });
    return true;
  }
  function karta(d) {
    return '<div class="d7-k"><a class="d7-k-hore" href="' + esc(d.url) + '"><span class="d7-k-foto">' + obr(d.foto, d.alt, '', d.hned) + '</span>' + (d.stitok ? '<em class="d7-k-stitok">' + esc(d.stitok) + '</em>' : '') + '<span class="d7-k-meno">' + esc(pevne(d.nazov)) + '</span></a>' +
      '<span class="d7-k-sklad' + (d.skladom ? ' je' : '') + '">' + esc(d.dost) + '</span>' + (d.doprava ? '<span class="d7-k-dop">Doprava zadarmo</span>' : '') + '<div class="d7-k-dole"><span class="d7-k-ceny"' + (d.zive ? ' data-zive="' + esc(d.url) + '"' : '') + '>' + (d.povodna ? '<s>' + esc(d.povodna) + '</s>' : '') + '<strong' + (d.povodna ? ' class="akcia"' : '') + '>' + esc(d.cena) + '</strong></span>' +
      (d.tlac === 'kosik' ? '<button type="button" class="d7-k-kup" aria-label="Do košíka: ' + esc(d.nazov) + '">Do košíka</button>' : '<a class="d7-k-kup d7-k-detail" href="' + esc(d.url) + '" aria-label="Zobraziť: ' + esc(d.nazov) + '">Zobraziť</a>') + '</div></div>';
  }
  function dostupnost(e) {
    var t = txt(e), m = t.match(/^(\d+)\s*(?:-\s*(\d+)|a viac)?\s*ks skladom/i);
    if (m) t = !/a viac/i.test(t) && parseInt(m[2] || m[1], 10) <= 2 ? 'Posledné kusy' : 'Skladom';
    if (/skladom na predajni/i.test(t)) t = 'Skladom na predajni';
    return { t: t, je: /^(skladom|posledné kusy|na sklade)/i.test(t) };
  }
  function prerobKarty(kde) {
    $$('.product', kde).forEach(function (p, i) {
      if (p.classList.contains('d7-hotovo')) return;
      var a = $('a.name', p), im = $('a.image img', p), cena = $('.price-final', p);
      if (!a || !im || !cena) return;
      var dost = dostupnost($('.availability', p)), kup = $('form .add-to-cart-button', p), std = $('.price-standard span, .price-standard', p);
      var kodE = $('.p > .no-display, .p-in .no-display', p), kod = txt(kodE);
      var src = im.getAttribute('data-src') || im.getAttribute('src');
      var fl = $('.flag-discount, .flag-action, .flag-new', p);
      var slider = !kup && kod && dost.je && !$('.p-tools a', p);
      var c = $('strong', cena) || cena;
      var k = uzol(karta({ url: a.getAttribute('href'), foto: src, alt: im.getAttribute('alt'), nazov: txt(a), dost: dost.t, skladom: dost.je, cena: txt(c), povodna: txt(std), stitok: txt(fl), doprava: !!$('.flag-freeshipping', p), tlac: kup || slider ? 'kosik' : 'detail', hned: i < 3 }));
      var b = $('button.d7-k-kup', k);
      if (b) b.addEventListener('click', function () {
        if (kup) { b.classList.add('caka'); setTimeout(function () { b.classList.remove('caka'); }, 1500); kup.click(); }
        else if (!doKosika(kod, b)) location.href = a.getAttribute('href');
      });
      p.appendChild(k);
      p.classList.add('d7-hotovo');
    });
  }

  /* ---------- živé ceny na homepage ---------- */
  /* Ceny v produkty.json sa obnovujú len niekoľkokrát denne. Cena sa preto overí na stránke výrobku skôr, než ju zákazník uvidí:
     dovtedy je skrytá, najviac 3 sekundy. Neoverená (uložená) cena sa nikdy neukáže: namiesto nej je „Cena v detaile“ a karta
     má odkaz „Zobraziť“. „Do košíka“ ostáva len pri výrobku, ktorý je podľa svojej stránky skladom. */
  var ziveUdaje = {}, ziveRad = [], ziveBezi = 0;
  function cisloCeny(t) { return parseFloat(String(t).replace(/[^\d,.]/g, '').replace(',', '.')); }
  function zivyUdaj(url) {
    if (ziveUdaje[url]) return ziveUdaje[url];
    var kluc = 'd7-cena:' + url, u = null;
    try { u = JSON.parse(sessionStorage.getItem(kluc)); } catch (e) {}
    if (u && Date.now() - u.cas < 10 * 60e3) return (ziveUdaje[url] = Promise.resolve(u));
    return (ziveUdaje[url] = new Promise(function (ok) { ziveRad.push([url, kluc, ok]); dalsiaCena(); }));
  }
  function dalsiaCena() {
    if (ziveBezi > 3 || !ziveRad.length) return;
    var x = ziveRad.shift(); ziveBezi++;
    fetch(x[0], { credentials: 'same-origin' }).then(function (o) { return o.ok ? o.text() : ''; }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), c = $('[itemprop="price"]', d), n = c && parseFloat(c.getAttribute('content'));
      if (!(n > 0)) return null;
      var s = cisloCeny(txt($('.price-standard', d))), l = $$('.availability-label', d);
      var u = { cena: n, povodna: s > n ? s : null, dost: l.length ? dostupnost(l[0]) : null, cas: Date.now() };
      try { sessionStorage.setItem(x[1], JSON.stringify(u)); } catch (e) {}
      return u;
    }).catch(function () { return null; }).then(function (u) { ziveBezi--; x[2](u); dalsiaCena(); });
  }
  /* tlačidlo karty: „Do košíka“ (kupit = true) alebo odkaz „Zobraziť“ */
  function tlacidloKarty(e, kupit) {
    var k = e.closest('.d7-k'), b = k && $('button.d7-k-kup', k), o = k && $('a.d7-k-detail', k);
    if (!b) return;
    if (!o) {
      o = uzol('<a class="d7-k-kup d7-k-detail" href="' + esc(e.getAttribute('data-zive')) + '" aria-label="' + esc((b.getAttribute('aria-label') || '').replace('Do košíka', 'Zobraziť')) + '">Zobraziť</a>');
      b.parentNode.insertBefore(o, b.nextSibling);
    }
    b.hidden = !kupit; o.hidden = kupit;
  }
  function neoverenaCena(e) {
    e.classList.remove('d7-caka-cena'); e.classList.add('d7-bez-ceny');
    (e.tagName === 'STRONG' ? e : $('strong', e)).textContent = 'Cena v detaile';
    var k = e.closest('.d7-k'), sk = k && $('.d7-k-sklad', k);
    if (sk) sk.textContent = '';
    tlacidloKarty(e, false);
  }
  function ziveCeny(kde) {
    if (!window.fetch || !window.Promise) { $$('[data-zive]', kde).forEach(neoverenaCena); return; }
    function over(e) {
      var cas = setTimeout(function () { neoverenaCena(e); }, 3000);
      zivyUdaj(e.getAttribute('data-zive')).then(function (u) {
        clearTimeout(cas);
        if (!u) { neoverenaCena(e); return; }
        e.classList.remove('d7-caka-cena', 'd7-bez-ceny');
        var akc = e.closest('.d7-akcny');
        if (akc && !u.povodna) { akc.classList.add('d7-skryte'); return; }
        var s = e.tagName === 'STRONG' ? e : $('strong', e);
        s.textContent = eur(u.cena);
        if (akc) { $('s', e).textContent = eur(u.povodna); $('span', e).textContent = 'ušetríte ' + eur(Math.round((u.povodna - u.cena) * 100) / 100); }
        var k = e.closest('.d7-k'), sk = k && $('.d7-k-sklad', k);
        if (sk && u.dost && u.dost.t) { sk.textContent = u.dost.t; sk.classList.toggle('je', u.dost.je); }
        tlacidloKarty(e, !!(u.dost && u.dost.je));
      });
    }
    var io = window.IntersectionObserver && new IntersectionObserver(function (z) {
      z.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); (x.target.d7rad || [x.target]).forEach(over); } });
    }, { rootMargin: '500px' });
    $$('[data-zive]', kde).forEach(function (e) {
      if (e.d7zive) return;
      e.d7zive = 1; e.classList.add('d7-caka-cena');
      if (!io) { over(e); return; }
      /* karty v posuvnom rade sa overia naraz, inak by sa ceny ukazovali až po posunutí */
      var rad = e.closest('.d7-rad');
      if (rad) (rad.d7rad = rad.d7rad || []).push(e);
      io.observe(rad || e);
    });
  }

  /* ---------- homepage ---------- */
  var CLANKY = [
    ['Ako vybrať prenosnú elektrickú stanicu: kapacita a výkon', '/poradna/ako-vybrat-prenosnu-elektricku-stanicu--kapacita-a-vykon/'],
    ['Rádio s powerbankou na výpadok prúdu: čo zvládne Albrecht DR 112', '/poradna/radio-s-powerbankou-na-vypadok-prudu--co-zvladne-albrecht-dr-112/'],
    ['Chytrá Wi-Fi zásuvka: ovládanie spotrebičov na diaľku aj s meraním spotreby', '/poradna/chytra-wi-fi-zasuvka--ovladanie-spotrebicov-na-dialku-aj-s-meranim-spotreby/']
  ];
  /* tri najnovšie články: zoznam /poradna/ je zoradený od najnovšieho, záloha je CLANKY vyššie */
  function nacitajClanky(koren) {
    if (!window.fetch) return;
    fetch('/poradna/', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t) return;
      var d = new DOMParser().parseFromString(t, 'text/html');
      var a = [].slice.call(d.querySelectorAll('a[data-testid="textArticleTitle"]')).slice(0, 3).map(function (x) {
        return [x.getAttribute('title') || x.textContent.trim(), x.getAttribute('href')];
      }).filter(function (c) { return c[0] && /^\/poradna\/[^/]+\/$/.test(c[1] || ''); });
      var box = koren.querySelector('.d7-clanky > div:last-child');
      if (a.length === 3 && box) {
        box.innerHTML = a.map(function (c) { return '<a href="' + esc(c[1]) + '">' + esc(c[0]) + '</a>'; }).join('');
      }
    }).catch(function () {});
  }
  var ZNACKY = ['Flytec', 'Telesin', 'RingConn', 'NIIMBOT', 'Ottocast', 'SONOFF', 'Anycubic', 'Creality', 'Edifier', 'GMKtec', 'UNI-T', 'Kemot'];
  var DOPRAVA = [['Packeta, výdajné miesto', '4,90 €'], ['Pošta na adresu', '4,90 €'], ['Balíkobox a Alzabox', '4,90 €'], ['Kuriér SPS', '9,90 €'], ['Balíkovo', '9,90 €'], ['Osobný odber v predajni', 'zadarmo']];

  function homepage(data) {
    var stare = $('#content-wrapper'), h1 = $('h1', stare);
    var P = data ? data.produkty : {}, ceny = data && Date.now() - Date.parse(data.aktualizovane) < 48 * 3600e3;
    function vyber(z, n) { return (z || []).filter(function (k) { return P[k] && P[k].skladom; }).slice(0, n).map(function (k) { return P[k]; }); }
    function cena(p) { return ceny ? eur(p.cena) : ''; }
    var uvod = vyber(data && data.uvod, 3), naj = vyber(data && data.najpredavanejsie, 5), akcia = ceny ? vyber(data.akcia, 1)[0] : null;
    if (akcia && !akcia.povodna) akcia = null;
    var potreby = (data ? data.potreby : []).map(function (n) { return { n: n, p: vyber(n.produkty, 4) }; }).filter(function (x) { return x.p.length >= 2; });
    var fakty = [['miesto', 'Výdajné miesto od 4,90 €', 'Packeta, pošta, Balíkobox, Alzabox'], ['dom', 'Osobný odber zadarmo', 'Národná 2, Banská Bystrica'], ['spat', 'Vrátenie do 14 dní online', 'Formulár priamo pri objednávke'], ['karta', 'Platba bez poplatku', 'Karta, Apple Pay, Google Pay, QR']];

    var m = uzol('<main class="d7-home" id="d7-obsah">' +
      '<section class="d7-uvod"><div class="d7-w d7-uvod-m"><div class="d7-uvod-t"><p>Do domácnosti, dielne, auta aj na voľný čas. Nájdite si, čo potrebujete, alebo zavolajte do našej predajne v Banskej Bystrici.</p><div class="d7-tls">' +
        (potreby.length ? tl('Vybrať podľa potreby', '#potreby') : tl('Pozrieť kategórie', '#kategorie')) + tl(ik('telefon', 19) + TEL, TELH, 'obrys') + '</div></div>' +
        (uvod.length === 3 ? '<div class="d7-uvod-p">' + uvod.map(function (p, i) { return '<a href="' + esc(p.url) + '" class="' + (i ? '' : 'velka') + '">' + obr(foto(p.foto), '', '', true) + '<span>' + esc(p.nazov) + '</span><strong data-zive="' + esc(p.url) + '">' + cena(p) + '</strong></a>'; }).join('') + '</div>' : '') + '</div>' +
        '<ul class="d7-fakty"><li hidden></li>' + fakty.map(function (f) { return '<li>' + ik(f[0], 28) + '<span><strong>' + f[1] + '</strong>' + f[2] + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="d7-w d7-kat" id="kategorie"><h2>Celý sortiment v dvanástich kategóriách</h2><div>' + KAT.map(function (k) {
        return '<div class="d7-kat-1" data-k="' + k[0] + '"><a class="d7-kat-f" href="' + k[2] + '" tabindex="-1" aria-hidden="true">' + obr(foto(k[0])) + '</a><div><a class="d7-kat-n" href="' + k[2] + '">' + k[1] + '</a>' + k[3].map(function (p) { return '<a class="d7-kat-p" href="' + p[1] + '">' + p[0] + '</a>'; }).join('') + '</div></div>';
      }).join('') + '</div></section>' +
      (potreby.length ? '<section class="d7-potreby" id="potreby"><div class="d7-w"><h2>Čo potrebujete vyriešiť?</h2><div class="d7-potreby-m"><div class="d7-potreby-z" role="group" aria-label="Situácie">' + potreby.map(function (x, i) { return '<button type="button" aria-pressed="' + (i ? 'false' : 'true') + '"><span>' + esc(x.n.nazov) + '</span><small>' + esc(x.n.popis) + '</small></button>'; }).join('') + '</div><div class="d7-potreby-o" aria-live="polite"></div></div></div></section>' : '') +
      (naj.length > 3 ? '<section class="d7-w d7-naj"><h2>Najpredávanejšie za posledné dva mesiace</h2><div class="d7-rad">' + naj.map(function (p) { return karta({ url: p.url, foto: foto(p.foto), nazov: p.nazov, dost: 'Skladom', skladom: true, cena: cena(p), zive: true, tlac: 'kosik' }); }).join('') + '</div></section>' : '') +
      (akcia ? '<section class="d7-w d7-akcny"><div>' + obr(foto(akcia.foto), akcia.nazov) + '<div><h2>' + esc(akcia.nazov) + '</h2><p data-zive="' + esc(akcia.url) + '"><strong>' + eur(akcia.cena) + '</strong><s>' + eur(akcia.povodna) + '</s><span>ušetríte ' + eur(Math.round((akcia.povodna - akcia.cena) * 100) / 100) + '</span></p><div class="d7-tls">' + tl('Pozrieť produkt', akcia.url) + tl('Všetky akcie', '/black-friday/', 'obrys') + '</div></div></div></section>' : '') +
      '<section class="d7-znacky"><div class="d7-w"><h2>Značky, ktoré u nás hľadáte</h2><div>' + ZNACKY.map(function (z) { return '<a href="/znacka/' + z.toLowerCase() + '/">' + z + '</a>'; }).join('') + '</div><a class="d7-odkaz" href="/znacka/">Všetky značky</a></div></section>' +
      '<section class="d7-pomoc"><div class="d7-w"><h2>Objednávka, doprava, vrátenie</h2><div class="d7-pomoc-m"><div class="d7-pomoc-l">' +
        [['balik', 'Kde je moja objednávka', 'Stav a podrobnosti objednávky', '/moja-objednavka/'], ['spat', 'Chcem vrátiť tovar', 'Do 14 dní, vybavíte online', '/odstupenie-od-zmluvy/'], ['telefon', 'Zavolať ' + TEL, 'Po až pia 9:00 – 17:00', TELH]].map(function (l) { return '<a href="' + l[3] + '">' + ik(l[0], 26) + '<span><strong>' + l[1] + '</strong>' + l[2] + '</span>' + ik('vpravo', 18) + '</a>'; }).join('') + '</div>' +
        '<div><h3>Koľko stojí doprava</h3><dl>' + DOPRAVA.map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + d[1] + '</dd></div>'; }).join('') + '</dl><p>Dobierka 2,90 €. Karta, prevod aj QR platba sú bez poplatku.</p></div>' +
        '<div class="d7-predajna"><h3>Predajňa v Banskej Bystrici</h3><p>Národná 2, 974 01 Banská Bystrica<br>Pondelok až piatok 9:00 – 17:00</p><p>Tovar si tu vyzdvihnete zadarmo a radi vám pomôžeme s výberom.</p><a class="d7-odkaz" href="' + esc(MAPA) + '" target="_blank" rel="noopener">Ukázať na mape</a></div></div></div></section>' +
      '<section class="d7-w d7-clanky"><div class="d7-clanky-h"><h2>Z našej poradne</h2><a class="d7-odkaz" href="/poradna/">Všetky rady</a></div><div>' + CLANKY.map(function (c) { return '<a href="' + c[1] + '">' + c[0] + '</a>'; }).join('') + '</div></section></main>');
    $('.d7-fakty li[hidden]', m).remove();
    nacitajClanky(m);

    if (!h1) h1 = document.createElement('h1');
    h1.className = ''; h1.textContent = 'Technika, s ktorou vám vieme aj poradiť.';
    var skory = $('#d7-obsah[data-skory]');
    if (skory) {
      /* úvod je už na stránke z uvod.js: nadpis ostáva na mieste, doplnia sa tlačidlá, produkty a ďalšie sekcie */
      if (h1.parentNode) h1.parentNode.removeChild(h1);
      var su = $('.d7-uvod', skory), sm = $('.d7-uvod-m', skory), novy = $('.d7-uvod', m), np = $('.d7-uvod-p', novy);
      $('.d7-uvod-t', skory).replaceChild($('.d7-tls', novy), $('.d7-tls', skory));
      if (np) sm.replaceChild(np, $('.d7-uvod-p', skory)); else sm.removeChild($('.d7-uvod-p', skory));
      su.appendChild($('.d7-fakty', novy));
      m.removeChild(novy);
      while (m.firstChild) skory.appendChild(m.firstChild);
      skory.removeAttribute('data-skory');
      m = skory;
    } else {
      var t = $('.d7-uvod-t', m); t.insertBefore(h1, t.firstChild);
      stare.parentNode.insertBefore(m, stare);
    }
    var skip = $('.skip-link'); if (skip) skip.setAttribute('href', '#d7-obsah');

    $$('.d7-naj .d7-k', m).forEach(function (k, i) { $('button', k).addEventListener('click', function () { if (!doKosika(naj[i].kod, this)) location.href = naj[i].url; }); });
    var zal = $$('.d7-potreby-z button', m), obs = $('.d7-potreby-o', m);
    function potreba(i) {
      var x = potreby[i];
      zal.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
      obs.innerHTML = '<div class="d7-potreby-p">' + x.p.map(function (p) { return '<a href="' + esc(p.url) + '">' + obr(foto(p.foto)) + '<span>' + esc(p.nazov) + '</span><strong data-zive="' + esc(p.url) + '">' + cena(p) + '</strong></a>'; }).join('') + '</div><div class="d7-potreby-r"><p>' + esc(x.n.rada) + '</p>' + tl('Zobraziť celý výber', x.n.url, 'biele') + '</div>';
      ziveCeny(obs);
    }
    zal.forEach(function (b, i) { b.addEventListener('click', function () { potreba(i); udalost('d27_potreba', { item_name: potreby[i].n.nazov }); }); });
    if (potreby.length) potreba(0);
    ziveCeny(m);
  }

  /* ---------- kategória ---------- */
  var RADA_KAT = { '/zavazacie-lodky/': ['Neviete, ktorú loďku vybrať?', 'Povedzte nám, kde chytáte a akú máte vzdialenosť. Prejdeme s vami dosah, nosnosť aj GPS.'] };
  function sklonuj(n) { return n + (n === 1 ? ' produkt' : n > 1 && n < 5 ? ' produkty' : ' produktov'); }
  function bezSkoku(t) { return t.replace(/\s*Prejsť na produkty\s*↓?\s*$/, ''); }
  function veta(e) {
    var p = e && ($('.pa-intro', e) || $$('p', e).filter(function (x) { return txt(x).length > 30; })[0]);
    var t = bezSkoku(txt(p));
    if (t.length <= 200) return t;
    var v = t.match(/^.{40,200}?[.!?](?=\s)/);
    return v ? v[0] : '';
  }
  /* príbuzné kategórie tam, kde susedné kategórie s tovarom nesúvisia */
  var PRIBUZNE = { '/zavazacie-lodky/': ['/outdoor/', '/podvodne-skutre/', '/sup-dosky/'] };
  /* fotka v záhlaví: prvý výrobok, ktorý nie je príslušenstvo (na stránke loďky má byť loďka, nie batéria) */
  var DOPLNOK = /^(batéri|náhradn|nabíjač|kábel|obal|púzdr|puzdr|držiak|sonar|echosond|príslušenstv|adaptér|filter|filtr)/i;
  function fotkaKat(nazov) {
    var v = $$('#products .product').map(function (p) { return { n: txt($('a.name', p)), im: $('a.image img', p) }; }).filter(function (x) { return x.im; });
    var x = !DOPLNOK.test(nazov) && v.filter(function (y) { return !DOPLNOK.test(y.n); })[0] || v[0];
    return x ? x.im.getAttribute('data-src') || x.im.getAttribute('src') : '';
  }
  function hlavaKat() {
    var ob = $('#content-wrapper'), h1 = $('#content h1.category-title');
    if (!h1) return;
    if ($('.d7-kh')) { h1.remove(); return; }
    var perex = $('.category-perex:not(.empty-content)'), druhy = $('.category__secondDescription');
    var rozc = perex && $('.pa-grid', perex) ? perex : null;
    var uvod = veta(perex) || veta(druhy);
    var src = fotkaKat(txt(h1));
    var omr = $('#content-wrapper .breadcrumbs');
    var hlavna = KAT.filter(function (x) { return x[2] === location.pathname; })[0];
    if (hlavna) src = foto(hlavna[0]);
    var k = uzol('<section class="d7-kh"><div class="d7-w"><div class="d7-kh-t"></div>' + (src ? '<div class="d7-kh-f">' + obr(src, '', '', true) + '</div>' : '') + '</div></section>');
    var t = $('.d7-kh-t', k);
    if (omr) t.appendChild(omr);
    h1.removeAttribute('class'); t.appendChild(h1);
    if (uvod) t.appendChild(uzol('<p>' + esc(uvod) + '</p>'));
    ob.parentNode.insertBefore(k, ob);

    if (rozc) { ob.parentNode.insertBefore(uzol('<div class="d7-w d7-rozc"></div>'), ob); $('.d7-rozc').appendChild(rozc); }
    else {
      /* príbuzné kategórie: podkategórie, inak susedné kategórie; na počítači z bočného stromu, na mobile z menu */
      var z = [], podk = false, tu = location.pathname.replace(/strana-\d+\/$/, ''), li = $('#categories li.active');
      var pod = li && $(':scope > ul', li), zoz = pod && pod.children.length ? pod : li && li.parentNode;
      if (zoz) {
        if (zoz === pod) z.push([txt(h1), tu]);
        $$(':scope > li > a', zoz).forEach(function (a) { if (txt(a)) z.push([txt(a), cesta(a.getAttribute('href'))]); });
      } else {
        (function hladaj(uz) {
          return uz.some(function (u) {
            if (cesta(u.h) === tu) { podk = !!u.d.length; z = (u.d.length ? [u].concat(u.d) : uz).map(function (x) { return [x.t, cesta(x.h)]; }); return true; }
            return hladaj(u.d);
          });
        })(stromKat());
      }
      z = z.map(function (x) { return [x[0], x[1], x[1] === tu]; });
      z.sort(function (a, b) { return b[2] - a[2]; });
      if (PRIBUZNE[tu]) z = z.filter(function (x) { return x[2] || PRIBUZNE[tu].indexOf(x[1]) > -1; });
      if (z.length > 1) {
        var nz = zoz ? zoz === pod : podk, kolko = nz ? z.length : 12, poc = z.filter(function (x) { return !x[2]; }).length;
        var pas = uzol('<div class="d7-pas"><p class="d7-pas-n">' + (nz ? 'Podkategórie' : PRIBUZNE[tu] ? 'Príbuzné kategórie' : 'Ďalšie kategórie') + (z.length > kolko ? '' : ' (' + poc + ')') + '</p><nav class="d7-w d7-cip" aria-label="' + (nz ? 'Podkategórie' : PRIBUZNE[tu] ? 'Príbuzné kategórie' : 'Ďalšie kategórie') + '">' + z.slice(0, kolko).map(function (x) { return '<a href="' + esc(x[1]) + '"' + (x[2] ? ' aria-current="page"' : '') + '>' + esc(x[0]) + '</a>'; }).join('') + '</nav><button type="button" class="d7-pas-d" aria-label="Posunúť na ďalšie kategórie" hidden><span>' + ik('vpravo', 18) + '</span></button></div>');
        ob.parentNode.insertBefore(pas, ob);
        posuvnik($('.d7-cip', pas), $('.d7-pas-d', pas));
      }
    }
    var texty = [druhy, rozc || bezSkoku(txt(perex)) === uvod ? null : perex].filter(function (x) { return x && txt(x).length > 60; });
    if (texty.length) {
      var g = uzol('<section class="d7-guide"><div class="d7-w"></div></section>');
      texty.forEach(function (x) { $('.d7-w', g).appendChild(x); });
      ob.parentNode.insertBefore(g, ob.nextSibling);
    }
    prazdnaKat();
  }
  /* stránka značky: pri nadpise ostane krátky úvod, dlhý text ide pod výrobky (Martin schválil 26. 12. 2026) */
  function znackaStranka() {
    var m = $('#content > .manufacturerDetail') || $('.manufacturerDetail'), h = m && $('h1', m), vypis = $('#products');
    if (!h || !vypis || $('.d7-zn-text')) return;
    var prve = h.nextElementSibling, priamo = prve && prve.tagName === 'P' && txt(prve).length > 40 ? prve : null;
    var zvysok = [].slice.call(m.childNodes).filter(function (n) { return n !== h && n !== priamo; });
    var dlzka = zvysok.reduce(function (d, n) { return d + (n.nodeName === 'STYLE' ? 0 : txt(n).length); }, 0);
    if (dlzka < 250) return;
    var t = uzol('<section class="manufacturerDetail d7-zn-text" id="o-znacke"></section>');
    zvysok.forEach(function (n) { t.appendChild(n); });
    /* „Zobraziť výpis produktov ↓“ už nemá význam, výrobky sú nad textom */
    $$('a[href="#productsListHeading"]', t).forEach(function (o) {
      var pred = o.previousSibling;
      if (pred && pred.nodeType === 3 && /^[\s·|]*$/.test(pred.nodeValue)) pred.parentNode.removeChild(pred);
      o.parentNode.removeChild(o);
    });
    if (!priamo) {
      var u = $$('p', t).filter(function (x) { var d = txt(x).length; return d > 60 && d < 320; })[0];
      if (u) m.appendChild(uzol('<p>' + esc(txt(u)) + '</p>'));
    }
    var uv = $('p', m), viac = uzol('<a class="d7-zn-viac" href="#o-znacke">Viac o značke</a>');
    if (uv) { uv.appendChild(document.createTextNode(' ')); uv.appendChild(viac); } else m.appendChild(viac);
    $('#content').appendChild(t);
  }
  /* kategória bez výrobkov: jasná správa a cesta ďalej namiesto prázdneho miesta */
  function prazdnaKat() {
    var e = $('.empty-content-category');
    if (!e || $('.d7-prazdno')) return;
    var s = uzol('<section class="d7-prazdno d7-prazdno-k"><h2>Momentálne tu nemáme žiadny tovar</h2><p>Pozrite si ' + ($('.d7-cip') ? 'príbuzné kategórie vyššie' : 'ostatné kategórie') + ', vyhľadajte tovar podľa názvu alebo nám zavolajte. Zistíme, či ho vieme objednať.</p><p class="d7-tls"><button type="button" class="d7-tl">' + ik('hladat', 20) + 'Hľadať v obchode</button>' + tl(ik('telefon', 20) + TEL, TELH, 'obrys') + '</p></section>');
    $('button', s).addEventListener('click', hladajHore);
    e.parentNode.insertBefore(s, e);
    e.classList.add('d7-skryte');
  }
  function hladajHore() { var p = $('.d7-hladaj input.js-search-input'); if (p) { window.scrollTo(0, 0); p.focus(); } }
  /* Len aktuálny celkový počet z natívneho výpisu; počet načítaných kariet ani strán nie je výsledok. */
  function pocetVypisu(cw) {
    if (!cw) return null;
    var pocty = [], nejasne = false;
    $$('.itemsTotal, .category-header-pagination', cw).forEach(function (e) {
      var a = $$('strong', e), posledne = a[a.length - 1], t = txt(posledne);
      if (!/položiek\s+celkom$/i.test(txt(e))) return;
      if (!posledne || (e.classList.contains('category-header-pagination') && a.length < 3) ||
          !/^(?:\d+|\d{1,3}(?: \d{3})+)$/.test(t) || !txt(e).endsWith(t + ' položiek celkom')) {
        nejasne = true; return;
      }
      var n = Number(t.replace(/ /g, ''));
      if (!Number.isSafeInteger(n) || n < 0) { nejasne = true; return; }
      pocty.push(n);
    });
    return !nejasne && pocty.length && pocty.every(function (n) { return n === pocty[0]; }) ? pocty[0] : null;
  }
  var filterCaka = false;
  /* Filter môže prežiť celú AJAX výmenu výpisu. Vždy načítaj aktuálne uzly. */
  function obnovTlacidloFiltra(cw) {
    var spolu = pocetVypisu(cw), pocet = spolu === null ? '' : sklonuj(spolu);
    var celkom = cw && $('.d7-lista > strong', cw);
    if (celkom && celkom.textContent !== pocet) celkom.textContent = pocet;
    var filter = $('#filters'), okno = filter && filter.closest('.filters-wrapper');
    if (!okno) return;
    var ho = $('.d7-f-hotovo', okno);
    if (!ho) {
      ho = uzol('<div class="d7-f-hotovo"><button type="button">Zobraziť produkty</button></div>');
      $('button', ho).addEventListener('click', function () { var x = $('.dkLab-filters-close-button'); if (x) x.click(); });
      okno.appendChild(ho);
    }
    var b = $('button', ho), popis = 'Zobraziť ' + (!filterCaka && pocet || 'produkty');
    if (b && b.textContent !== popis) b.textContent = popis;
  }
  function listaKat() {
    var cw = $('.category-content-wrapper'), pr = $('#products', cw || document);
    if (!cw || !pr || $('.d7-lista', cw)) { obnovTlacidloFiltra(cw); return; }
    var ovl = $$('.listSorting__control', cw), spolu = pocetVypisu(cw);
    var filter = $('#filters'), vybrane = filter ? $$('input[type="checkbox"]:checked', filter).length : 0;
    var l = uzol('<div class="d7-lista"><strong>' + (spolu === null ? '' : sklonuj(spolu)) + '</strong>' +
      (filter ? '<button type="button" class="d7-filter-tl">Filtrovať' + (vybrane ? ' (' + vybrane + ')' : '') + '</button>' : '') +
      (ovl.length ? '<div class="d7-zorad" role="group" aria-label="Zoradiť">' + ovl.map(function (o) { return '<button type="button" aria-pressed="' + o.classList.contains('listSorting__control--current') + '">' + esc(txt(o)) + '</button>'; }).join('') + '</div><label class="d7-zorad-m"><span class="sr-only">Zoradiť</span><select>' + ovl.map(function (o) { return '<option' + (o.classList.contains('listSorting__control--current') ? ' selected' : '') + '>' + esc(txt(o)) + '</option>'; }).join('') + '</select>' + ik('dole', 16) + '</label>' : '') + '</div>');
    function zorad(i) { var o = ovl[i]; if (o && !o.classList.contains('listSorting__control--current')) o.click(); }
    $$('.d7-zorad button', l).forEach(function (b, i) { b.addEventListener('click', function () { zorad(i); }); });
    var se = $('select', l); if (se) se.addEventListener('change', function () { zorad(se.selectedIndex); });
    var ft = $('.d7-filter-tl', l);
    if (ft) ft.addEventListener('click', function () { var u = $('.unveil-button'); if (u) u.click(); });
    cw.insertBefore(l, cw.firstChild);
    obnovTlacidloFiltra(cw);
  }
  function radaKat() {
    var pr = $('#products');
    if (!pr || $('.d7-rada', pr)) return;
    var p = $$(':scope > .product', pr);
    if (p.length < 8) return;
    var r = RADA_KAT[location.pathname] || ['Neviete si vybrať?', 'Povedzte nám, na čo to potrebujete. Pomôžeme vám porovnať parametre aj cenu.'];
    pr.insertBefore(uzol('<aside class="d7-rada"><strong>' + r[0] + '</strong><p>' + r[1] + '</p><a href="' + TELH + '">' + ik('telefon', 19) + TEL + '</a></aside>'), p[window.innerWidth < 768 ? 4 : 5]);
  }
  function hladanie() {
    var h = $('#content > h2');
    if (h && !$('h1')) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1'); }
  }
  function vypis() {
    $$('#products, .products-block, .products-page').forEach(function (x) { if (!x.closest('.d7-podobne')) prerobKarty(x); });
    if (jeKat) { hlavaKat(); listaKat(); radaKat(); }
  }
  function sledujVypis() {
    var c = $('#content-wrapper'), cas;
    if (!c) return;
    if (jeKat) {
      function aktualizujFilter() { obnovTlacidloFiltra($('.category-content-wrapper')); }
      ['ShoptetPageFilterValueChange', 'ShoptetPagePriceFilterChange', 'ShoptetPageFiltersCleared', 'ShoptetPageFiltersRecalledFromHistory'].forEach(function (u) {
        document.addEventListener(u, function () { filterCaka = true; aktualizujFilter(); });
      });
      document.addEventListener('ShoptetDOMPageContentLoaded', function () { filterCaka = false; aktualizujFilter(); });
      document.addEventListener('ShoptetDOMPageMoreProductsLoaded', aktualizujFilter);
    }
    new MutationObserver(function (z) {
      if (!z.some(function (m) { return m.addedNodes.length; })) return;
      clearTimeout(cas); cas = setTimeout(vypis, 30);
    }).observe(c, { childList: true, subtree: true });
  }

  /* ---------- produkt ---------- */
  /* Porovnávame celý pár názov + hodnota; rôzne hodnoty rovnakej vlastnosti ostávajú. */
  function enNorm(x) {
    return String(x == null ? '' : x).toLowerCase().trim().replace(/\s+/g,' ').replace(/:\s*$/,'').replace(/,(?=\d)/g,'.').replace(/×/g,'x');
  }
  function parKluc(k,h) { return enNorm(k) + '\n' + enNorm(h); }
  function produktIdentita(c, sku, ean) {
    var kan = $('link[rel="canonical"]'), s = $('[itemprop="sku"]'), g = $('[itemprop="gtin13"]');
    return cesta(location.href) === c && kan && cesta(kan.href) === c &&
      s && (s.getAttribute('content') || txt(s)) === sku && g && (g.getAttribute('content') || txt(g)) === ean;
  }
  /* P1 pilot: iba presné neexperimentálne produkty. Ostatné stránky zachovávajú pôvodný výber aj odstraňovanie duplicít. */
  var D7_P1_PILOT = [["/whirlpool-wpd-0736w-ads-ee/","KB_100002203672","8003437062643"],["/tp-link-archer-ax12-wifi-router/","KB_100001956886","4895252500875"],["/akumulator-lipo-3-7v-200ma-502025-nabijeci-baterie-li-pol/","AT_ATO-R615B","8596425220946"],["/bezdrotova-nerezova-fontana-davkovac-vody-pre-psov-a-macky-3-2-l-rojeco/","084338","6975116295678"],["/smartring-ringconn-air-gen-2--velkost-10--strieborna-galaxia/","082720","6975377554880"],["/smartring-ringconn-air-gen-2--velkost-10--zlata/","082730","6975377554873"],["/catlink-open-x-inteligentna-samocistiaca-toaleta-pre-macky--biela/","081492","6972884752426"],["/catlink-open-x-inteligentna-samocistiaca-toaleta-pre-macky--siva/","081493","6972884752433"],["/catlink-open-x-vrecka-do-toaletnych-misiek/","081494","6972884752365"]];
  function p1Produkt(fakty) { return D7_P1_PILOT.slice(0,fakty ? 3 : D7_P1_PILOT.length).some(function(p){return produktIdentita(p[0],p[1],p[2]);}); }
  function parametre() {
    if (!p1Produkt(false)) return parametrePovodne();
    var v = [], bolo = Object.create(null);
    $$('#extendedDescription table tr, .extended-description table tr').forEach(function (r) {
      var th = $('th', r), td = $('td', r); if (!th || !td) return;
      var k = txt(th).replace(/\s*[?:]+\s*$/, '').replace(/[?:]\s*$/, '').trim(), h = txt(td);
      if (!k || !h) return;
      if (/^záruka$/i.test(k) && /^\d+$/.test(h)) h += ' mesiacov';
      if (/^hmotnosť$/i.test(k)) h = h.replace(/(\d)\.(\d)/, '$1,$2');
      var kluc = parKluc(k,h) + '\n' + $$('a[href]',td).map(function(a){return a.getAttribute('href');}).join('\n');
      if (bolo[kluc]) return;
      bolo[kluc] = 1; v.push([k, h, td]);
    });
    return v;
  }
  /* Iba preukázaný logistický placeholder a presná duplicitná vlastnosť. Údaje v pôvodnom HTML ostávajú. */
  function parametreNaZobrazenie(par) {
    function jedina(k,h) {
      var a=par.filter(function(p){return enNorm(p[0])===enNorm(k);});
      return a.length>0 && a.every(function(p){return enNorm(p[1])===enNorm(h);});
    }
    var whirl = produktIdentita('/whirlpool-wpd-0736w-ads-ee/', 'KB_100002203672','8003437062643') &&
      jedina('Hmotnosť','16 kg') && jedina('Čistá hmotnosť spotrebiča','73 kg');
    var roj = produktIdentita('/bezdrotova-nerezova-fontana-davkovac-vody-pre-psov-a-macky-3-2-l-rojeco/', '084338','6975116295678') &&
      jedina('Typ napájania','Batériové') && jedina('Napájanie','Batériové');
    return par.filter(function(p){
      if ($('a[href]',p[2])) return true;
      return !(whirl && parKluc(p[0],p[1])===parKluc('Hmotnosť','16 kg')) &&
             !(roj && parKluc(p[0],p[1])===parKluc('Napájanie','Batériové'));
    });
  }
  function parametrePovodne() {
    var v = [], bolo = {};
    $$('#extendedDescription table tr, .extended-description table tr').forEach(function (r) {
      var th = $('th', r), td = $('td', r); if (!th || !td) return;
      var k = txt(th).replace(/\s*[?:]+\s*$/, '').replace(/[?:]\s*$/, '').trim(), h = txt(td);
      if (!k || !h || bolo[k.toLowerCase()]) return;
      bolo[k.toLowerCase()] = 1;
      if (/^záruka$/i.test(k) && /^\d+$/.test(h)) h += ' mesiacov';
      if (/^hmotnosť$/i.test(k)) h = h.replace(/(\d)\.(\d)/, '$1,$2');
      v.push([k, h, td]);
    });
    return v;
  }
  function galeria(obal) {
    var nat = $('.p-image', obal), hl = $('.p-main-image', obal);
    if (!nat || !hl) return;
    var alt = txt($('.p-detail-inner-header h1'));
    var nahl = $$('.p-thumbnail', obal), fotky = nahl.map(function (a) { var i = $('img', a); return [a.getAttribute('href'), i ? i.getAttribute('data-src') || i.getAttribute('src') : a.getAttribute('href')]; }).filter(function (f) { return f[0]; });
    if (!fotky.length) { var im = $('img', hl); fotky = [[hl.getAttribute('href') || im.src, im.getAttribute('data-src') || im.src]]; }
    var i = 0;
    var g = uzol('<div class="d7-gal"><div class="d7-gal-v"><button type="button" class="d7-gal-zoom" aria-label="Zväčšiť fotku"><img alt="' + esc(alt) + '" fetchpriority="high"></button>' + (fotky.length > 1 ? '<button type="button" class="d7-gal-dalej" aria-label="Ďalšia fotka"><span></span>' + ik('vpravo', 15) + '</button>' : '') + '</div>' +
      (fotky.length > 1 ? '<div class="d7-gal-n">' + fotky.map(function (f, n) { return '<button type="button" aria-label="Fotka ' + (n + 1) + '">' + obr(f[1], '', '', n < 5) + '</button>'; }).join('') + '</div>' : '') + '</div>');
    var vel = $('.d7-gal-zoom img', g), poc = $('.d7-gal-dalej span', g);
    function ukaz(n) {
      i = n; vel.src = fotky[n][0];
      if (poc) poc.textContent = (n + 1) + ' / ' + fotky.length;
      $$('.d7-gal-n button', g).forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === n)); });
    }
    $$('.d7-gal-n button', g).forEach(function (b, n) { b.addEventListener('click', function () { ukaz(n); }); });
    var d = $('.d7-gal-dalej', g); if (d) d.addEventListener('click', function () { ukaz((i + 1) % fotky.length); });
    $('.d7-gal-zoom', g).addEventListener('click', function () {
      var cb = $$('.cbox-gal', obal)[i] || $('.cbox-gal', obal);
      if (cb) cb.click(); else hl.click();
    });
    ukaz(0);
    obal.insertBefore(g, obal.firstChild);
    /* variant môže zmeniť hlavnú fotku */
    var nim = $('img', hl), povod = hl.getAttribute('href');
    new MutationObserver(function () {
      var h = hl.getAttribute('href'); if (!h || h === povod) return; povod = h;
      var meno = function (u) { return u.split('?')[0].split('/').pop(); }, n = fotky.map(function (f) { return meno(f[0]); }).indexOf(meno(h));
      if (n > -1) ukaz(n); else vel.src = h;
    }).observe(hl, { attributes: true, attributeFilter: ['href'] });
    if (nim) nim.setAttribute('aria-hidden', 'true');
  }
  /* šípka pri vodorovnom páse: je vidno, len kým je kam posúvať */
  function posuvnik(pas, sipka) {
    function stav() { sipka.hidden = pas.scrollLeft + pas.clientWidth >= pas.scrollWidth - 8; }
    pas.addEventListener('scroll', stav, { passive: true });
    window.addEventListener('resize', stav);
    sipka.addEventListener('click', function () { pas.scrollBy({ left: pas.clientWidth * 0.7, behavior: 'smooth' }); });
    stav();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(stav);
  }
  /* Len natívne možnosti pre 1 ks: žiadne odhadované ceny ani dopravcovia. Pri nejasnom variante
     alebo neúplných údajoch sa otvorí natívny prehľad bez tvrdenia o cene. */
  function dopravyPre(form) {
    var neutral = [['balik', 'Možnosti doručenia', 'zobraziť', 1]];
    var nat = $('a.shipping-options[href]', form), mnoz = $('input[name="amount"]', form);
    if (!nat || !mnoz || String(mnoz.value).trim() !== '1' ||
        $('.p-variants-block select, .p-variants-block input:not([type="hidden"]), .variant-select, [name*="parameterValueId"], [name="variantId"]', form)) return neutral;
    var ponuky = $$('[itemprop="offers"][itemtype="https://schema.org/Offer"]', form);
    if (ponuky.length !== 1) return neutral;
    var ponuka = ponuky[0], zaznamy = $$('[itemprop="shippingDetails"][itemtype="https://schema.org/OfferShippingDetails"]', ponuka);
    function obsah(s, obal) {
      var z = $$(s, obal);
      return z.length === 1 ? (z[0].getAttribute('content') || '').trim() : '';
    }
    var moznosti = [], chybne = false;
    zaznamy.forEach(function (z) {
      if (z.parentElement !== ponuka) { chybne = true; return; }
      var kraj = obsah('[itemprop="shippingDestination"] [itemprop="addressCountry"]', z);
      if (kraj && kraj !== 'SK') return;
      var meno = obsah('[itemprop="shippingLabel"]', z);
      var suma = obsah('[itemprop="shippingRate"][itemtype="https://schema.org/MonetaryAmount"] [itemprop="value"]', z);
      var mena = obsah('[itemprop="shippingRate"][itemtype="https://schema.org/MonetaryAmount"] [itemprop="currency"]', z);
      if (kraj !== 'SK' || !meno || mena !== 'EUR' || !/^\d+(?:\.\d{1,2})?$/.test(suma) || !isFinite(Number(suma))) { chybne = true; return; }
      var cena = Number(suma), rovnake = moznosti.filter(function (m) { return m.meno.toLowerCase() === meno.toLowerCase(); })[0];
      if (rovnake) { if (rovnake.cena !== cena) chybne = true; return; }
      moznosti.push({ meno: meno, cena: cena, odber: /^osobn[ýy] odber\b/i.test(meno), adresa: /na adresu/i.test(meno) });
    });
    if (chybne || !moznosti.length) return neutral;
    function najlacnejsia(v) {
      return v.reduce(function (a, m) { return !a || m.cena < a.cena ? m : a; }, null);
    }
    var dorucenia = moznosti.filter(function (m) { return !m.odber; });
    var prve = najlacnejsia(dorucenia), dalsie = prve && !prve.adresa ? najlacnejsia(dorucenia.filter(function (m) { return m.adresa; })) : null;
    var vyber = [prve, dalsie, najlacnejsia(moznosti.filter(function (m) { return m.odber; }))].filter(Boolean);
    var riadky = vyber.map(function (m) { return [m.odber ? 'dom' : m.adresa ? 'auto' : 'balik', m.meno, m.cena === 0 ? 'zadarmo' : m.cena.toFixed(2).replace('.', ',') + ' €', 1]; });
    if (moznosti.length > vyber.length) riadky.push(['balik', 'Ďalšie možnosti doručenia', 'zobraziť', 1]);
    return riadky.length ? riadky : neutral;
  }
  function dopravaProdukt(form) {
    var ul = uzol('<ul class="d7-dor"></ul>'), posledne = '';
    function prekresli() {
      var r = dopravyPre(form);
      r.push(['spat', 'Vrátenie online', 'do 14 dní']);
      var kluc = JSON.stringify(r);
      if (kluc === posledne) return; posledne = kluc;
      var fokus = ul.contains(document.activeElement);
      ul.innerHTML = r.map(function (x) { return '<li>' + ik(x[0], 23) + (x[3] ? '<button type="button">' + esc(x[1]) + '</button>' : '<span>' + esc(x[1]) + '</span>') + '<strong>' + esc(x[2]) + '</strong></li>'; }).join('');
      if (fokus) { var prvy = $('button', ul); if (prvy) prvy.focus(); }
    }
    ul.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return;
      var c = $('a.shipping-options[href]', form) || $('a.ps-ship[href]', form);
      if (c) c.click(); else location.href = '/doprava-a-platba/';
    });
    form.appendChild(ul); prekresli();
    /* Natívny formulár zostáva jediným zdrojom; pri zmene počtu balíkov neponechať starú cenu. */
    form.addEventListener('input', prekresli);
    form.addEventListener('change', prekresli);
    form.addEventListener('click', function (e) { if (e.target.closest('.quantity')) setTimeout(prekresli, 0); });
  }
  function produkt() {
    var inner = $('.p-detail-inner'), data = $('.p-data-wrapper'), form = $('#product-detail-form'), hlava = $('.p-detail-inner-header', data || document);
    if (!inner || !data || !form || !hlava || $('.d7-gal')) return;
    galeria($('.p-image-wrapper', inner));
    /* obrázok v popise, ktorý už na serveri dodávateľa nie je, sa neukáže ako prázdny rámik */
    $$('.basic-description img').forEach(function (i) {
      function skry() { i.classList.add('d7-skryte'); }
      if (i.complete && i.getAttribute('src') && !i.naturalWidth && i.loading !== 'lazy') skry(); else i.addEventListener('error', skry);
    });

    /* značka nad názvom */
    var zn = $('.brand-wrapper a', hlava);
    if (zn) { var za = uzol('<a class="d7-znacka" href="' + esc(zn.getAttribute('href')) + '">' + esc(txt(zn)) + '</a>'); hlava.insertBefore(za, hlava.firstChild); }

    var nadpis = $('h1', hlava);
    if (nadpis && !nadpis.children.length) nadpis.textContent = pevne(txt(nadpis));

    /* dodávatelia posielajú záruku len ako číslo, doplní sa jednotka */
    $$('.row-header-label').forEach(function (l) {
      var r = l.closest('tr'), b = r && /^záruka/i.test(txt(l)) && $('td', r);
      if (b && /^\d+$/.test(txt(b))) b.textContent = txt(b) + ' mesiacov';
    });

    var par = parametre(), viac = kompatibilita(par);

    /* blok nákupu */
    form.classList.add('d7-kup');
    var lab = $$('.availability-label', form), je = lab.length === 1 ? dostupnost(lab[0]) : null;
    if (je && je.t) form.insertBefore(uzol('<p class="d7-dost"><strong class="' + (je.je ? 'je' : '') + '">' + esc(je.t) + '</strong>' + (je.je ? ', doručenie orientačne 3 až 5 pracovných dní' : '') + '</p>'), form.firstChild);
    else form.classList.add('d7-viac-dost');
    dopravaProdukt(form);

    udaje(par, data, form, viac);
    predKupou(form);
    popis(parametreNaZobrazenie(par));
    podobne();
  }
  /* Výber faktov je založený na skutočných parametroch danej stránky, nie na odhade podľa názvu. */
  function vyberUdaje(vs, kat, whirl) {
    var v = [];
    function najdi(r) {
      var a=vs.filter(function(p){return r.test(p[0]);});
      if(!a.length || !a.every(function(p){return enNorm(p[1])===enNorm(a[0][1]);})) return null;
      var p=a[0]; return p[1].length <= 72 && !/^(áno|nie|-)$/i.test(p[1]) ? p : null;
    }
    function vloz(p,k,h) {
      if (!p || v.length>=3) return;
      k=k||p[0]; h=h||p[1];
      if (h.length<=72 && !v.some(function(q){return enNorm(q[0])===enNorm(k)||enNorm(q[1])===enNorm(h);})) v.push([k,h]);
    }
    if (kat==='/pracky/') {
      var p= najdi(/^náplň prania$/i), s = najdi(/^kapacita sušenia$/i);
      /* U tohto overeného modelu je dodávateľský názov kombinovaného cyklu nepresný. Výsledok len pri zhodných zdrojových hodnotách. */
      if (whirl && p && enNorm(p[1])==='10 kg') {
        var c=najdi(/^kapacita prania a sušenia$/i);
        if(c && enNorm(c[1])==='7 kg') s=c;
      }
      if(p && s && /^\d+(?:[,.]\d+)?\s*kg$/i.test(p[1]) && /^\d+(?:[,.]\d+)?\s*kg$/i.test(s[1])) vloz(p,'Pranie / sušenie',p[1].replace(/\s*kg$/i,'')+' / '+s[1]);
      else vloz(p,'Náplň prania');
      var e=najdi(/^energetická trieda \(pranie \/ pranie so sušením\)$/i);
      if(e && /^[a-g]\s*\/\s*[a-g]$/i.test(e[1])) vloz(e,'Trieda pranie / cyklus');
      else vloz(najdi(/^energetická trieda$/i));
      vloz(najdi(/^otáčky odstreďovania$/i),'Odstreďovanie');
      if(v.length) return v;
    } else if(kat==='/wifi-routery-a-sietove-karty-wifi-routery/') {
      vloz(najdi(/^štandard(?:\s+(?:wi-?fi|wlan))?$/i),'Štandard Wi-Fi');
      vloz(najdi(/^(?:max\.\s*)?rýchlosť(?:\s+wi-?fi)?$/i),'Max. Wi-Fi rýchlosť');
      var porty=najdi(/^(?:ethernet(?:ové)?\s+porty|wan\/lan|porty wan\/lan)$/i);
      if(porty && /wan/i.test(porty[1]) && /lan/i.test(porty[1])) vloz(porty,'Ethernet');
      else {
        var wan=najdi(/^(?:porty?\s+)?wan(?:\s+porty?)?$/i), lan=najdi(/^(?:porty?\s+)?lan(?:\s+porty?)?$/i);
        if(wan && lan) vloz(wan,'WAN / LAN',wan[1]+' / '+lan[1]);
        else if(najdi(/^pásmo 5\s*GHz$/i) && najdi(/^pásmo 2[,.]4\s*GHz$/i)) vloz(['Pásma','5 GHz / 2,4 GHz']);
      }
      if(v.length) return v;
    } else if(kat==='/akumulatory-a-baterie/') {
      var n=najdi(/^(?:menovité )?napätie$/i), a=najdi(/^kapacita$/i);
      if(n&&a&&/^\d+(?:[,.]\d+)?\s*V$/i.test(n[1])&&/^\d+(?:[,.]\d+)?\s*(mAh|Ah)$/i.test(a[1])) vloz(n,'Napätie / kapacita',n[1]+' / '+a[1]);
      else { vloz(n); vloz(a); }
      vloz(najdi(/^konektor$/i));
      vloz(najdi(/^celkové rozmery$/i),'Celkové rozmery');
      if(v.length) return v;
    }
    var nie = /^(kategória|záruka|hmotnosť|ean|značka|výrobca|model|farba|kód|typ produktu|materiál|stav|certifik|balenie|v balení|rozmery)/i;
    var poradie = [/^kompatib/i, /pripojen|konektiv/i, /výkon|kapacit|dosah|nosnos|uhlopriečk|rozlíšen|objem|zaťažen/i, /napájan|napätie|batéri|výdrž/i, /rozsah|príkon|rýchlos|hlučnos|svetelný|procesor|pamäť|úložisk|veľkos|priemer|frekvenc|krytie|citlivos|operačný/i];
    var mozne=vs.filter(function(p){
      return !nie.test(p[0]) && p[0].length<=24 && p[1].length<=46 && !/^(áno|nie|-)$/i.test(p[1]) &&
        vs.filter(function(q){return enNorm(q[0])===enNorm(p[0]);}).every(function(q){return enNorm(q[1])===enNorm(p[1]);});
    });
    poradie.forEach(function(r){ vloz(mozne.filter(function(p){return r.test(p[0])&&!v.some(function(q){return enNorm(q[0])===enNorm(p[0]);});})[0]); });
    mozne.forEach(function(p){if(poradie.some(function(r){return r.test(p[0]);}))vloz(p);});
    if(v.length<2 && mozne.length>2) mozne.forEach(function(p){vloz(p);});
    return v;
  }
  function udaje(par, data, form, viac) {
    if (!p1Produkt(true)) return udajePovodne(par,data,form,viac);
    var vs = [], bolo = Object.create(null);
    function pridaj(k, h) {
      k = k.replace(/\s*[?:]+\s*$/, '');
      if (!k || !h || bolo[parKluc(k,h)]) return;
      bolo[parKluc(k,h)] = 1; vs.push([k.charAt(0).toUpperCase()+k.slice(1),h]);
    }
    par.forEach(function(p){pridaj(p[0],p[1]);});
    $$('#description table tr').forEach(function(x){if(x.children.length===2)pridaj(txt(x.children[0]),txt(x.children[1]));});
    var bk = $$('.breadcrumbs a[href]'), kat = bk.length ? cesta(bk[bk.length-1].getAttribute('href')) : '';
    var v=vyberUdaje(vs,kat,produktIdentita('/whirlpool-wpd-0736w-ads-ee/','KB_100002203672','8003437062643'));
    if(v.length) data.insertBefore(uzol('<dl class="d7-udaje">'+v.map(function(p){return '<div><dt>'+esc(p[0])+'</dt><dd>'+esc(pevne(p[1]))+'</dd></div>';}).join('')+'</dl>'),form);
    var o = uzol('<p class="d7-otazka"><a href="mailto:obchod@premiumstore.sk?subject=' + encodeURIComponent('Otázka k výrobku: ' + txt($('h1'))) + '">Opýtať sa na tento výrobok</a></p>');
    if (viac) o.insertBefore(viac, o.firstChild);
    data.insertBefore(o, form);
  }
  /* najviac tri údaje, podľa ktorých sa zákazník rozhoduje: z parametrov a z tabuliek v popise */
  function udajePovodne(par, data, form, viac) {
    var vs = [], bolo = {}, v = [];
    function pridaj(k, h) {
      k = k.replace(/\s*[?:]+\s*$/, '');
      if (!k || !h || bolo[k.toLowerCase()]) return;
      bolo[k.toLowerCase()] = 1; vs.push([k.charAt(0).toUpperCase() + k.slice(1), h]);
    }
    par.forEach(function (p) { pridaj(p[0], p[1]); });
    $$('#description table tr').forEach(function (x) { if (x.children.length === 2) pridaj(txt(x.children[0]), txt(x.children[1])); });
    var nie = /^(kategória|záruka|hmotnosť|ean|značka|výrobca|model|farba|kód|typ produktu|materiál|stav|certifik|balenie|v balení|rozmery)/i;
    var poradie = [/^kompatib/i, /pripojen|konektiv/i, /výkon|kapacit|dosah|nosnos|uhlopriečk|rozlíšen|objem|zaťažen/i, /napájan|napätie|batéri|výdrž/i, /rozsah|príkon|rýchlos|hlučnos|svetelný|procesor|pamäť|úložisk|veľkos|priemer|frekvenc|krytie|citlivos|operačný/i];
    var mozne = vs.filter(function (p) { return !nie.test(p[0]) && p[0].length <= 24 && p[1].length <= 46 && !/^(áno|nie|-)$/i.test(p[1]); });
    function vezmi(p) { if (p && v.length < 3 && !v.some(function (x) { return x[1] === p[1]; })) v.push(p); }
    poradie.forEach(function (r) { vezmi(mozne.filter(function (p) { return r.test(p[0]) && v.indexOf(p) < 0; })[0]); });
    mozne.forEach(function (p) { if (poradie.some(function (r) { return r.test(p[0]); })) vezmi(p); });
    /* keď sú známe len menej bežné údaje, doplnia sa tie */
    if (v.length < 2 && mozne.length > 2) mozne.forEach(vezmi);
    if (v.length > 1 || (v.length && /^kompatib/i.test(v[0][0]))) data.insertBefore(uzol('<dl class="d7-udaje">' + v.map(function (p) { return '<div><dt>' + esc(p[0]) + '</dt><dd>' + esc(pevne(p[1])) + '</dd></div>'; }).join('') + '</dl>'), form);
    var o = uzol('<p class="d7-otazka"><a href="mailto:obchod@premiumstore.sk?subject=' + encodeURIComponent('Otázka k výrobku: ' + txt($('h1'))) + '">Opýtať sa na tento výrobok</a></p>');
    if (viac) o.insertBefore(viac, o.firstChild);
    data.insertBefore(o, form);
  }
  /* Presné odkazy len k overeným produktom. EAN, SKU aj kanonická URL musia súhlasiť. */
  function predKupou(form) {
    var t=$('.p-to-cart-block',form); if(!t || $('.d7-pred-kupou',form))return;
    if(!p1Produkt(false))return;
    var di=$('#description'), links=[];
    function existujuci(h) {
      return !!(di && $$('a[href]',di).some(function(a){return cesta(a.getAttribute('href'))===h;}));
    }
    function maVariant(h) {
      return $$('.products-related-wrapper a.name[href], .products-alternative-wrapper a.name[href]').some(function(a){return cesta(a.getAttribute('href'))===h;});
    }
    function link(h,label){links.push([h,label]);}
    var biela='/catlink-open-x-inteligentna-samocistiaca-toaleta-pre-macky--biela/',
        siva='/catlink-open-x-inteligentna-samocistiaca-toaleta-pre-macky--siva/',
        vrecka='/catlink-open-x-vrecka-do-toaletnych-misiek/',
        ring='/suprava-na-urcovanie-velkosti-kruzkov-ringconn/',
        filter='/filtry-do-fontan-rojeco-sspwf-310b/';
    if(produktIdentita('/bezdrotova-nerezova-fontana-davkovac-vody-pre-psov-a-macky-3-2-l-rojeco/','084338','6975116295678')&&existujuci(filter)) {
      link(filter,'Kompatibilné náhradné filtre');
    } else if((produktIdentita('/smartring-ringconn-air-gen-2--velkost-10--strieborna-galaxia/','082720','6975377554880') ||
                produktIdentita('/smartring-ringconn-air-gen-2--velkost-10--zlata/','082730','6975377554873')) && existujuci(ring)) {
      link(ring,'Súprava na určenie veľkosti prsteňa');
    } else if(produktIdentita(biela,'081492','6972884752426')) {
      link(vrecka,'Vrecká pre Catlink Open X'); if(maVariant(siva))link(siva,'Sivý variant');
    } else if(produktIdentita(siva,'081493','6972884752433')) {
      link(vrecka,'Vrecká pre Catlink Open X'); if(maVariant(biela))link(biela,'Biely variant');
    } else if(produktIdentita(vrecka,'081494','6972884752365')) {
      link(biela,'Catlink Open X – biela'); link(siva,'Catlink Open X – sivá');
    }
    if(!links.length)return;
    var n=uzol('<div class="d7-pred-kupou" aria-label="Pred kúpou">'+
      links.map(function(x){return '<a href="'+esc(x[0])+'">'+esc(x[1])+'</a>';}).join('')+'</div>');
    t.parentNode.insertBefore(n,t.nextSibling);
  }
  /* s čím výrobok funguje: tlačidlo, ktoré vedie na celé znenie v popise alebo v parametroch */
  function kompatibilita(par) {
    var di = $('#description .basic-description') || $('#description');
    function je(k, h) { return /^kompatib/i.test(k) && h && !/^(áno|nie|-)$/i.test(h) && k.length <= 60; }
    var vPar = par.some(function (p) { return je(p[0], p[1]); });
    var ciel = di && ($$('h2, h3, h4', di).filter(function (h) { return /kompatib/i.test(txt(h)); })[0] ||
      (!vPar && $$('table tr', di).filter(function (x) { return x.children.length === 2 && je(txt(x.children[0]), txt(x.children[1])); })[0]));
    if (!vPar && !ciel && di) {
      ciel = $$('p, li', di).filter(function (p) {
        return txt(p).replace(/([.!?])\s+(?=[A-ZÀ-Ž])/g, '$1\n').split('\n').some(function (x) {
          x = x.trim();
          return x.length >= 25 && x.length <= 190 && !/^kompatibilitu (overte|určuj)/i.test(x) && /kompatibiln\S*\s+(s|so|pre|aj|iba|len)\s|kompatibilitu|kompatibilita s/i.test(x);
        });
      })[0];
    }
    if (!vPar && !ciel) return null;
    var t = uzol('<button type="button">Viac o kompatibilite</button>');
    t.addEventListener('click', function () {
      var v = $('#d7-parametre .d7-viac'), c = ciel || $('#d7-parametre') || di;
      if (!ciel && v) v.click();
      c.scrollIntoView({ behavior: 'smooth', block: ciel ? 'center' : 'start' });
    });
    return t;
  }
  function popis(par) {
    var obal = $('.p-detail-tabs-wrapper'), pop = $('#description');
    if (!obal) return;
    var di = pop && ($('.description-inner', pop) || pop);
    /* na mobile je kópia parametrov vložená v popise */
    if (di) $$('.ps-par, .ps-par-h', pop).forEach(function (x) { x.remove(); });
    var s = uzol('<div class="d7-info"><nav class="d7-obsah-s" aria-label="Obsah stránky"></nav><div class="d7-info-m"><section id="d7-popis"><h2>Popis</h2></section><div class="d7-info-p"></div></div></div>');
    var lavy = $('#d7-popis', s), pravy = $('.d7-info-p', s), nav = [];
    if (di && txt(di).length > 20) { lavy.appendChild(di); nav.push(['d7-popis', 'Popis']); } else lavy.remove();
    if (di) {
      $$('h2, h3, h4', di).some(function (h) {
        if (!/balen[ií]/i.test(txt(h))) return false;
        var u = h.nextElementSibling; if (!u || u.tagName !== 'UL') return false;
        var b = uzol('<section id="d7-balenie"><h2>V balení</h2></section>'); u.className = 'd7-balenie'; b.appendChild(u); h.remove(); pravy.appendChild(b); nav.push(['d7-balenie', 'V balení']); return true;
      });
      /* z tabuľky v popise sa skryje len to, čo je v parametroch s rovnakým názvom aj hodnotou */
      var pilot=p1Produkt(false);
      var norm = function (x) { return x.toLowerCase().replace(/\s+/g, '').replace(/:$/, '').replace(/,(?=\d)/g, '.').replace(/×/g, 'x'); };
      var hodn = {};
      par.forEach(function (p) { if(pilot)hodn[parKluc(p[0],p[1])]=true; else hodn[norm(p[0])] = norm(p[1]); });
      $$('table', di).forEach(function (t) {
        var r = $$('tr', t).filter(function (x) { return $('td', x); });
        /* Na pilotných produktoch ponecháme rozdielne hodnoty a odkazy aj v tabuľkách popisu. */
        var dupl = r.filter(function(x){
          if(x.children.length!==2)return false;
          return pilot ? (!$('a[href]',x) && hodn[parKluc(txt(x.children[0]),txt(x.children[1]))]) : hodn[norm(txt(x.children[0]))]===norm(txt(x.children[1]));
        });
        if (r.length < 3 || $('[rowspan]', t)) return;
        if (dupl.length === r.length) t.classList.add('d7-dupl');
        else if (dupl.length >= r.length * 0.7) dupl.forEach(function (x) { x.classList.add('d7-dupl'); });
      });
    }
    if (par.length) {
      var ps = uzol('<section id="d7-parametre"><h2>Parametre</h2><dl></dl></section>'), dl = $('dl', ps);
      par.forEach(function (p) {
        var d = uzol('<div><dt>' + esc(p[0]) + '</dt><dd></dd></div>'), a = $('a', p[2]);
        if (a) $('dd', d).appendChild(a.cloneNode(true)); else $('dd', d).textContent = p[1];
        dl.appendChild(d);
      });
      if (par.length > 16) {
        ps.classList.add('kratke');
        var v = uzol('<button type="button" class="d7-viac">Zobraziť všetky parametre (' + par.length + ')</button>');
        v.addEventListener('click', function () { ps.classList.remove('kratke'); v.remove(); });
        ps.appendChild(v);
      }
      pravy.appendChild(ps); nav.push(['d7-parametre', 'Parametre']);
    }
    /* ostatné záložky (diskusia, súbory, videá) ostávajú pod popisom ako samostatné časti */
    $$('#p-detail-tabs a.shp-tab-link, .shp-accordion-link').forEach(function (a) {
      var h = a.getAttribute('href') || '', meno = txt(a), id = h.charAt(0) === '#' ? h.slice(1) : '';
      if (!id || id === 'description' || id === 'extendedDescription' || document.getElementById('d7-' + id)) return;
      var pane = document.getElementById(id); if (!pane) return;
      var o = uzol('<section class="d7-dalsia" id="d7-' + esc(id) + '"><h2>' + esc(meno) + '</h2></section>');
      pane.classList.add('active', 'in'); pane.style.display = 'block'; o.appendChild(pane); s.appendChild(o); nav.push(['d7-' + id, meno]);
    });
    if (!pravy.children.length) { pravy.remove(); s.classList.add('d7-1st'); }
    if (!$('#d7-popis', s)) s.classList.add('d7-1st');
    if ($('.products-related-wrapper, .products-alternative-wrapper')) nav.push(['podobne', 'Podobné']);
    $('.d7-obsah-s', s).innerHTML = nav.map(function (n) { return '<a href="#' + n[0] + '">' + esc(n[1]) + '</a>'; }).join('');
    obal.parentNode.insertBefore(s, obal);
    obal.classList.add('d7-skryte');
  }
  function podobne() {
    var w = $$('.products-related-wrapper, .products-alternative-wrapper'), pr = [], bolo = {};
    w.forEach(function (x) { $$('.product', x).forEach(function (p) { var a = $('a.name', p), h = a && a.getAttribute('href'); if (h && !bolo[h]) { bolo[h] = 1; pr.push(p); } }); });
    if (!pr.length) return;
    prerobKarty(w[0]); if (w[1]) prerobKarty(w[1]);
    var k = pr.map(function (p) { return $('.d7-k', p); }).filter(Boolean);
    /* najprv tovar, ktorý je skladom */
    k.sort(function (a, b) { return ($('.je', b) ? 1 : 0) - ($('.je', a) ? 1 : 0); });
    var s = uzol('<section class="d7-podobne" id="podobne"><div class="d7-w"><h2>Podobné produkty a príslušenstvo</h2><div class="d7-mriezka"></div></div></section>'), m = $('.d7-mriezka', s);
    k.forEach(function (x, i) { if (i > 3) x.classList.add('d7-navyse'); m.appendChild(x); });
    if (k.length > 4) {
      var b = uzol('<button type="button" class="d7-tl obrys d7-viac-p">Zobraziť ďalšie</button>');
      b.addEventListener('click', function () { s.classList.add('vsetko'); b.remove(); });
      $('.d7-w', s).appendChild(b);
    }
    var cw = $('#content-wrapper'); cw.parentNode.insertBefore(s, cw.nextSibling);
    $$('.products-related-header, .products-alternative-header').concat(w).forEach(function (x) { x.classList.add('d7-skryte'); });
  }

  /* ---------- prázdny košík, stránka 404, vložená objednávka ---------- */
  function rozcestnik(nadpis, text) {
    var s = uzol('<section class="d7-prazdno"><h1>' + nadpis + '</h1><p>' + text + '</p><p class="d7-tls"><button type="button" class="d7-tl">' + ik('hladat', 20) + 'Hľadať v obchode</button>' + tl(ik('telefon', 20) + TEL, TELH, 'obrys') + '</p><h2>Vyberte si kategóriu</h2><div class="d7-s-kat">' +
      KAT.map(function (k) { return '<a href="' + k[2] + '">' + obr(foto(k[0]), '') + '<span>' + esc(k[1]) + '</span></a>'; }).join('') + '</div></section>');
    $('button', s).addEventListener('click', hladajHore);
    return s;
  }
  function prazdnyKosik() {
    function skontroluj() {
      var w = $('#cart-wrapper'), p = w && $('.cart-empty', w);
      if (!p) return;
      p.classList.remove('d7-prazdno-hotovo');
      try {
        var obsah = $('.d7-prazdno', p);
        if (!obsah) obsah = p.appendChild(rozcestnik('Košík je zatiaľ prázdny', 'Nájdite tovar podľa názvu, značky alebo kódu, prípadne si vyberte kategóriu. S výberom vám poradíme aj po telefóne.'));
        if (obsah.parentNode === p) p.classList.add('d7-prazdno-hotovo');
      } catch (e) {
        /* Pri chybe ponechať vždy viditeľný natívny prázdny košík. */
        if (window.console) console.error('Dizajn 2027: prázdny košík', e);
      }
    }
    document.addEventListener('ShoptetDOMCartContentLoaded', skontroluj);
    skontroluj();
  }
  function nenajdene() {
    var e = $('.empty-content-404');
    if (!e) return;
    e.parentNode.insertBefore(rozcestnik('Túto stránku sme nenašli', 'Produkt sme mohli stiahnuť z ponuky alebo sa zmenila adresa. Skúste ho vyhľadať podľa názvu alebo kódu.'), e);
    e.classList.add('d7-skryte');
  }
  /* „Zobraziť detail objednávky“ je uzavretý komponent Shoptetu, vzhľad sa doň vkladá samostatne */
  function objednavka() {
    var o = $('#order-withdraw'), n = 0;
    if (!o) return;
    var css = ':host{--p:#167450}.layout,.layout *{font-family:"Plus Jakarta Sans",Arial,sans-serif!important;letter-spacing:0!important}.layout{color:#17283c}.layout h1{font-weight:800!important;letter-spacing:-.6px!important}' +
      '.form-input{min-height:52px!important;border:1px solid #7d8fa3!important;border-radius:14px!important;padding:0 16px!important;font-size:16px!important;background:#fff!important}.form-input:focus{outline:3px solid #6fa3df!important;outline-offset:1px}' +
      '.button{border-radius:999px!important;min-height:50px!important;font-weight:700!important}.button__primary{background:var(--p)!important;border-color:var(--p)!important;color:#fff!important}.button__primary:hover{background:#146443!important}' +
      (o.classList.contains('orderWithdraw--inline') ? '.layout__login{padding:0!important;margin:0!important;max-width:none!important;width:100%!important;background:none!important;box-shadow:none!important}.layout__login h1,.layout__login h1+p{display:none!important}' : '.layout__login{border-radius:24px!important}');
    (function cakaj() {
      if (o.shadowRoot) { var st = document.createElement('style'); st.textContent = css; o.shadowRoot.appendChild(st); }
      else if (n++ < 100) setTimeout(cakaj, 100);
    })();
  }

  /* ---------- spustenie ---------- */
  function skus(f, a) { try { f(a); } catch (e) { if (window.console) console.error('Dizajn 2027:', e); return false; } return true; }
  function hotovo() { NAST.bezi = 1; html.classList.add('d27-ok'); }
  if (!skus(hlavicka)) { window.__d27 = 0; html.classList.remove('d27'); return; }
  skus(paticka);
  if (jeHome) {
    (NAST.produkty || fetch(ZDROJ + 'produkty.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })).then(function (d) {
      if (!skus(homepage, d)) {
        var sk = $('#d7-obsah'); if (sk) sk.parentNode.removeChild(sk);
        html.classList.add('d27-stara-home');
      }
      hotovo();
      if (location.hash === '#potreby') { var p = $('#potreby'); if (p) p.scrollIntoView(); }
    });
  } else if (jeProd) {
    var poDom = function () { setTimeout(function () { skus(produkt); hotovo(); }, 0); };
    if (document.readyState === 'complete' || (document.readyState === 'interactive' && window.performance && performance.timing && performance.timing.domContentLoadedEventStart)) poDom(); else document.addEventListener('DOMContentLoaded', poDom);
  } else {
    skus(vypis); if (body.classList.contains('type-manufacturer-detail')) skus(znackaStranka); if (body.classList.contains('type-search')) skus(hladanie); skus(prazdnyKosik); skus(nenajdene); skus(objednavka); hotovo(); sledujVypis();
  }
})();
