/* PremiumStore – dizajn 2027 pre košík s tovarom a pokladňu (/kosik/, /objednavka/krok-1/, /objednavka/krok-2/).
   Len vzhľad, nadpisy a pomocné texty. Polia, tlačidlá ani odosielanie objednávky nemení.
   REZIM: 'nahlad' = vidí len prehliadač s ?ps-pokladna=1, 'zapnute' = všetci, 'vypnute' = nikto.
   Pôvodný vzhľad na jednom prehliadači: ?ps-pokladna=0 (alebo ?ps-dizajn=0, ktorý vypne celý dizajn 2027).
   Štýly: dizajn-2027/pokladna.css. */
(function () {
  'use strict';
  var REZIM = 'zapnute', VERZIA = '1';
  var b = document.body, h = document.documentElement;
  if (!b || REZIM === 'vypnute' || !b.classList.contains('ordering-process') || !/\b(in-kosik|in-krok-1|in-krok-2)\b/.test(b.className)) return;
  var volba = null, cely = null;
  try {
    volba = (location.search.match(/[?&]ps-pokladna=([01])/) || [])[1];
    if (volba) localStorage.setItem('ps-pokladna', volba); else volba = localStorage.getItem('ps-pokladna');
    cely = localStorage.getItem('ps-dizajn');
  } catch (e) {}
  if (volba === '0' || cely === '0' || (REZIM === 'nahlad' && volba !== '1')) return;

  var krok = b.classList.contains('in-kosik') ? 0 : b.classList.contains('in-krok-1') ? 1 : 2;

  /* Vypínač celého dizajnu 2027 je v Záhlaví (blok „Dizajn 2027“), ktorý sa v pokladni nespúšťa. Košík si preto zapamätá, či je dizajn zapnutý. */
  var d27 = null;
  try {
    if (!krok) sessionStorage.setItem('ps-d27', h.classList.contains('d27') ? '1' : '0');
    d27 = sessionStorage.getItem('ps-d27');
  } catch (e) {}
  if (d27 === '0') return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function text(el, t) { if (el && el.textContent.trim() !== t) el.textContent = t; }
  function uzol(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function ik(p) { return '<svg class="d7p-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var IK = {
    spat: ik('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    zamok: ik('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    telefon: ik('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    box: ik('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/>'),
    auto: ik('<path d="M3 6h11v10H3zM14 9h4l3 4v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>'),
    dom: ik('<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>')
  };

  function nadpis() {
    var h1 = $('main#content h1'), ol = $('ol.cart-header');
    if (!ol) return;
    if (!h1) h1 = document.createElement('h1'); /* po zmene množstva Shoptet prekreslí celý košík aj s nadpisom */
    text(h1, ['Košík', 'Doprava a platba', 'Vaše údaje'][krok]);
    if (h1.className !== 'd7p-h1') h1.className = 'd7p-h1';
    if (ol.nextElementSibling !== h1) ol.parentNode.insertBefore(h1, ol.nextSibling);
  }

  function istoty() {
    var kam = krok ? $('#summary-box') : $('.in-kosik .summary > .col-md-4');
    if (!kam) return;
    var ul = $('.d7p-istoty', kam), pred = $('.ps-pay', kam);
    if (ul) { if (pred && ul.nextElementSibling !== pred) kam.insertBefore(ul, pred); return; }
    ul = uzol('<ul class="d7p-istoty"><li>' + IK.spat + '<span>Vrátenie do 14 dní, formulár online</span></li><li>' + IK.zamok +
      '<span>Šifrované spojenie a platba</span></li><li>' + IK.telefon + '<span>Poradíme na <a href="tel:+421484151999">+421 48 4151999</a></span></li></ul>');
    kam.insertBefore(ul, pred || null);
  }

  /* Fotky tovaru: súhrn v pokladni ich od Shoptetu nemá, preto si ich košík zapamätá (len v tomto okne prehliadača). */
  function cesta(a) { return a ? a.getAttribute('href').replace(/^https?:\/\/[^/]+/, '').split('?')[0] : ''; }
  function fotky() {
    var m = {};
    try { m = JSON.parse(sessionStorage.getItem('ps-kosik-foto') || '{}'); } catch (e) {}
    if (!krok) {
      $$('.cart-table tr.removeable').forEach(function (r) {
        var a = $('a.main-link', r), i = $('.cart-p-image img', r);
        if (a && i) m[cesta(a)] = i.currentSrc || i.src;
      });
      try { sessionStorage.setItem('ps-kosik-foto', JSON.stringify(m)); } catch (e) {}
      return;
    }
    $$('#summary-box .cart-item-name > a').forEach(function (a) {
      var r = a.closest('.order-summary-item'), f = m[cesta(a)];
      if (!f || $('.d7p-foto', r)) return;
      var i = new Image(58, 58); i.className = 'd7p-foto'; i.alt = ''; i.src = f;
      i.onerror = function () { i.remove(); };
      r.insertBefore(i, r.firstChild);
    });
  }

  var odporucane = null, platby = null;
  function kosik() {
    var t = $('.cart-table'), x = $('#ps-cart-extra'), s = $('.in-kosik .summary');
    if (!t || !s) { h.classList.toggle('d27p', !!t); return; }
    if (!x) { x = document.createElement('div'); x.id = 'ps-cart-extra'; s.parentNode.insertBefore(x, s); }
    var pay = $('.ps-pay', s), stlpec = $('.col-md-4', s);
    if (pay) platby = pay; else if (platby && stlpec) stlpec.appendChild(platby);
    var r = $('#ps-rel');
    if (r) odporucane = r;
    else if (odporucane) {
      if (window.innerWidth >= 992 && $('.col-md-8', s)) $('.col-md-8', s).appendChild(odporucane);
      else x.parentNode.insertBefore(odporucane, x.nextSibling);
    }
    if (t) t.classList.toggle('d7p-viac', $$('input.amount', t).some(function (i) { return +i.value > 1; }));
    if (x && !$('.d7p-doruc', x)) {
      x.appendChild(uzol('<section class="d7p-doruc"><h2>Koľko stojí doručenie</h2><ul>' +
        '<li>' + IK.box + '<span><strong>Výdajné miesto alebo box</strong>Packeta, Balíkobox, AlzaBox</span><b>od 4,90 €</b></li>' +
        '<li>' + IK.auto + '<span><strong>Na adresu</strong>Slovenská pošta 4,90 €, kuriér SPS 9,90 €</span><b>od 4,90 €</b></li>' +
        '<li>' + IK.dom + '<span><strong>Predajňa v Banskej Bystrici</strong>Národná 2, po až pia 9:00 – 17:00</span><b>zadarmo</b></li></ul>' +
        '<p>Presnú cenu uvidíte v ďalšom kroku. Tovar skladom doručíme orientačne za 3 až 5 pracovných dní.</p></section>'));
    }
    text($('.summary .price-label.price-primary'), 'Spolu za tovar');
    text($('.summary .price-label.price-secondary'), 'Bez DPH');
  }

  function doprava() {
    var c = $('#checkoutContent');
    if (c && !$('.d7p-uvod', c)) c.insertBefore(uzol('<p class="d7p-uvod">Tovar skladom doručíme orientačne za 3 až 5 pracovných dní.</p>'), c.firstChild);
    text($('.co-delivery-method h2'), 'Kam to doručíme?');
    text($('.co-payment-method h2'), 'Ako zaplatíte?');
  }

  function udaje() {
    text($('.co-contact-information h2'), 'Kontakt');
    text($('label[for="email"] span'), 'E-mail');
    var p = $('.cart-content > .helper'), a = p && $('a', p);
    if (a && !p.getAttribute('data-d7p')) {
      p.setAttribute('data-d7p', '1');
      $$('*', p); [].slice.call(p.childNodes).forEach(function (n) { if (n !== a && n.nodeType === 3) p.removeChild(n); });
      text(a, 'Prihláste sa');
      p.insertBefore(document.createTextNode('Nákup zvládnete bez registrácie. Máte účet? '), p.firstChild);
      p.appendChild(document.createTextNode(' a údaje doplníme.'));
    }
  }

  function suhrn() {
    text($('#summary-box > h2'), 'Vaša objednávka');
    text($('#summary-box .price-label.price-primary'), 'Spolu s DPH');
    text($('#summary-box .price-label.price-secondary'), 'Bez DPH');
    text($('#summary-box .order-summary-item.helper strong'), 'Tovar');
    text($('#summary-box .next-step-back'), krok === 1 ? 'Späť do košíka' : 'Späť na dopravu a platbu');
    $$('.payment-shipping-price, .recapitulation-shipping-billing-info > span').forEach(function (e) {
      e.classList.toggle('d7p-male', /^\s*ZADARMO\s*$/.test(e.textContent));
    });
    $$('#summary-box .cart-item-amount').forEach(function (e) { e.hidden = !e.textContent.trim(); });
  }

  function bez() {
    nadpis(); fotky();
    if (!krok) kosik(); else { suhrn(); if (krok === 1) doprava(); else udaje(); }
    istoty();
  }

  function start() {
    h.classList.add('d27p');
    bez();
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(bez, 60); }).observe(b, { childList: true, subtree: true });
  }

  /* prázdny košík má vlastný vzhľad v dizajn.js */
  if (!krok && !$('.cart-table')) return;
  if (getComputedStyle(h).getPropertyValue('--d27p')) { start(); return; }
  /* štýly ešte nie sú v spoločnom súbore premiumstore-all (náhľad alebo stará verzia vo vyrovnávacej pamäti) */
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://4fkstztvbs-arch.github.io/import_innpro/assets/ux/dizajn-2027/pokladna.css?v=' + VERZIA;
  l.onload = start;
  document.head.appendChild(l);
})();
