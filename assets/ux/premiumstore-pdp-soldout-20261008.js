/*
 * PremiumStore PDP: vypredaný produkt (8. 10. 2026).
 *
 * Problém: na vypredanom produkte (blok "Položka bola vypredaná…", bez tlačidla Do košíka) zostáva
 * riadok dostupnosti "1-2 ks skladom" (K-B import v Shoptete ho neprepíše) a odkaz na doručenie.
 * Zákazník vidí rozporuplnú stránku bez ďalšieho kroku.
 *
 * Čo skript robí iba na vypredanom produkte (iné stránky nechá na pokoji):
 *  1) Štítok dostupnosti prepíše na "Vypredané" a skryje doručenie (nemá zmysel).
 *  2) Pod blok vloží "Podobné produkty skladom" (až 4). Od 25. 12. 2026 rozhoduje najprv typ
 *     produktu (skrutkovač k skrutkovaču), potom značka a až potom cena; príslušenstvo sa neponúka,
 *     ak ním vypredaný produkt nie je. Kandidáti: výsledky hľadania podľa typu, kategória produktu
 *     a nadradená kategória (HTML stránok, žiadne API). Ak nenájde nič, ukáže odkaz do kategórie.
 *
 * Samostatný súbor, nemení ostatné skripty. Rollback = odstrániť jeden <script> odkaz.
 * V Shoptete (pätička, za premiumstore-pdp-conversion-20261004.js):
 * <script src="https://4fkstztvbs-arch.github.io/import_innpro/assets/ux/premiumstore-pdp-soldout-20261008.js?v=1"></script>
 */
(function () {
  'use strict';
  if (window.__psPdpSoldout) return;
  window.__psPdpSoldout = true;

  var MAX_ITEMS = 4;
  var MIN_ITEMS = 3;

  var CSS = [
    '.ps-soldout-label{color:#b42318!important;font-weight:700;}',
    'body.type-detail .ps-soldout-hide{display:none!important;}',
    '.ps-alt{margin:16px 0 8px;padding:14px 12px 10px;border:1px solid #d9e2dc;border-radius:10px;background:#f6faf7;clear:both;}',
    '.ps-alt__title{margin:0 0 10px;font-size:16px;line-height:1.3;font-weight:700;color:#14301f;}',
    '.ps-alt__list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0;padding:0;list-style:none;}',
    '.ps-alt__item{margin:0;padding:0;}',
    '.ps-alt__card{display:flex;flex-direction:column;height:100%;padding:8px;border:1px solid #e3e8e5;border-radius:8px;background:#fff;color:inherit;text-decoration:none!important;}',
    '.ps-alt__img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain;margin-bottom:6px;}',
    '.ps-alt__name{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.3;color:#1a1a1a;min-height:3.9em;}',
    '.ps-alt__price{margin-top:6px;font-size:16px;font-weight:700;color:#14301f;}',
    '.ps-alt__stock{font-size:12px;color:#1c7a45;}',
    '.ps-alt__more{display:block;margin-top:10px;text-align:center;font-size:14px;font-weight:600;color:#14301f;min-height:44px;line-height:44px;}',
    '@media (min-width:1200px){.ps-alt__list{grid-template-columns:repeat(4,minmax(0,1fr));}}'
  ].join('');

  function addStyle() {
    var s = document.createElement('style');
    s.setAttribute('data-ps-soldout', '');
    s.appendChild(document.createTextNode(CSS));
    document.head.appendChild(s);
  }

  function parsePrice(text) {
    var n = parseFloat(String(text || '').replace(/\s/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  function currentPrice() {
    var m = document.querySelector('#product-detail-form meta[itemprop="price"]');
    return m ? parsePrice(m.getAttribute('content')) : 0;
  }

  /* Odkazy kategórií z omrvinkovej navigácie, od najkonkrétnejšej po najvšeobecnejšiu. */
  function categoryLinks() {
    var links = [].slice.call(document.querySelectorAll('.breadcrumbs a[href]'));
    var out = [];
    for (var i = links.length - 1; i >= 0; i--) {
      var href = links[i].getAttribute('href');
      if (href && href !== '/' && out.indexOf(href) === -1) out.push(href);
    }
    return out;
  }

  function plain(t) {
    t = String(t || '').toLowerCase();
    return t.normalize ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : t;
  }
  function stem(w) { w = plain(w); return w.slice(0, Math.max(4, Math.min(7, w.length - 2))); }

  /* Slová, ktoré samy nehovoria, čo to je za výrobok. */
  var VOID = /^(sada|suprava|set|balenie|mini|profesional\w*|prenosn\w*|novy|nova|nahradn\w*|originaln\w*|univerzaln\w*|inteligentn\w*|smart|pro|pre|na|do|so|zo|pri|bez|podla|alebo|vratane|farba|farebn\w*|biel\w*|ciern\w*|cern\w*|siv\w*|sed\w*|modr\w*|ruzov\w*|zelen\w*|cerven\w*|zlt\w*|zlat\w*|striebor\w*)$/;
  var PART = /^(nahradn|redukc|kabel|puzdr|obal|drziak|kryt|adapter pre|bateria (do|pre)|akumulator (do|pre)|remien|nabijac\S* (pre|do)|podlozk|tryska|hlavica pre|taska|folia)|nahradn[ae] diel/;

  /* Rozoberie názov: hlavné podstatné meno (typ) a ostatné všeobecné slová. */
  function nameInfo(name, brand) {
    var br = plain(brand).split(/\s+/), kind = '', words = [];
    String(name || '').split(/[\s,()\/–-]+/).forEach(function (w, i) {
      if (/^[A-Z]{3,}\+?$/.test(w) && br.indexOf(plain(w)) < 0) { words.push(plain(w.replace('+', ''))); return; }
      if (w.length < 3 || /\d/.test(w) || w.slice(1) !== w.slice(1).toLowerCase() || (i && w !== w.toLowerCase())) return;
      var p = plain(w);
      if (br.indexOf(p) > -1 || VOID.test(p)) return;
      if (!/^[a-záäčďéíĺľňóôŕšťúýž]+$/i.test(w) && !/[ěřů]/i.test(w)) return;
      words.push(stem(w));
      if (!kind && (/(dlá|iá)$/i.test(w) || !/[ýáéí]$|(ých|ého|ej|ov[aeiy])$/i.test(w))) kind = w.toLowerCase();
    });
    if (/sietov\S* (\S+ )?prepinac|\bswitch\b/.test(plain(name))) kind = 'switch';
    return {kind: kind, stem: kind ? stem(kind) : '', words: words, part: PART.test(plain(name))};
  }

  function rate(it, me) {
    var info = nameInfo(it.name, me.brand), same = 0;
    me.info.words.forEach(function (w) { if (w !== me.info.stem && info.words.indexOf(w) > -1) same++; });
    var ours = !!me.brand && plain(it.name).indexOf(plain(me.brand)) > -1;
    it.same = !!me.info.stem && info.stem === me.info.stem;
    it.close = it.same && (same > 0 || ours || me.info.kind === 'switch');
    it.drop = info.part && !me.info.part && !it.same;
    it.score = (it.close ? 3 : it.same ? 2 : me.info.stem && info.words.indexOf(me.info.stem) > -1 ? 1 : 0) + Math.min(same, 3) * 0.5 +
      (ours ? 1 : 0) - Math.min(it.dist, 3) * 0.8;
    return it;
  }

  function currentProduct() {
    var h1 = document.querySelector('.p-detail-inner h1, h1');
    var b = document.querySelector('[itemprop="brand"] [itemprop="name"], .p-detail [data-testid="productCardBrandName"]');
    var brand = b ? (b.getAttribute('content') || b.textContent).trim() : '';
    return {path: location.pathname, price: currentPrice(), brand: brand, info: nameInfo(h1 ? h1.textContent.trim() : '', brand)};
  }

  function parseCards(html, selfPath, price) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var cards = [].slice.call(doc.querySelectorAll('#products .product'));
    var items = [];
    cards.forEach(function (card) {
      var offer = card.querySelector('[data-micro="offer"]');
      var link = card.querySelector('a.name');
      if (!offer || !link) return;
      if ((offer.getAttribute('data-micro-availability') || '').indexOf('InStock') === -1) return;
      var availEl = card.querySelector('.availability');
      var avail = availEl ? availEl.textContent.replace(/\s+/g, ' ').trim() : '';
      if (/vypredan|nedostupn/i.test(avail)) return;
      var href = link.getAttribute('href');
      if (!href || href === selfPath) return;
      var p = parsePrice(offer.getAttribute('data-micro-price'));
      if (!p) return;
      var img = card.querySelector('img[data-src]');
      var nameEl = card.querySelector('[data-micro="name"]');
      items.push({
        href: href,
        name: (nameEl ? nameEl.textContent : link.textContent).replace(/\s+/g, ' ').trim(),
        price: p,
        priceText: (card.querySelector('.price-final strong') || {textContent: ''}).textContent.replace(/\s+/g, ' ').trim(),
        img: img ? img.getAttribute('data-src') : '',
        stock: avail,
        dist: price ? Math.abs(Math.log(p / price)) : 0
      });
    });
    return items;
  }

  function fetchCategory(path) {
    return fetch(path, {credentials: 'same-origin'}).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    });
  }

  function collect(cats, me) {
    var seen = {}, pool = [];
    function sameCount() { return pool.filter(function (x) { return x.same; }).length; }
    function take(path) {
      return fetchCategory(path).then(function (html) {
        parseCards(html, me.path, me.price).forEach(function (it) {
          if (seen[it.href]) return;
          seen[it.href] = 1;
          rate(it, me);
          if (!it.drop) pool.push(it);
        });
      }).catch(function () {});
    }
    var first = cats.slice(0, 1);
    if (me.info.kind) first.push('/vyhladavanie/?string=' + encodeURIComponent(me.info.kind));
    return Promise.all(first.map(take)).then(function () {
      return cats[1] && (sameCount() < MIN_ITEMS || pool.length < MIN_ITEMS) ? take(cats[1]) : null;
    }).then(function () {
      pool.sort(function (x, y) { return y.score - x.score; });
      /* keď je dosť výrobkov rovnakého typu, iné sa k nim nemiešajú */
      var same = pool.filter(function (x) { return x.same; });
      var close = pool.filter(function (x) { return x.close; });
      return (close.length >= 2 ? close : same.length >= 2 ? same : pool).slice(0, MAX_ITEMS);
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function render(form, items, categoryPath) {
    var box = el('section', 'ps-alt');
    box.setAttribute('aria-label', 'Podobné produkty skladom');
    box.appendChild(el('h2', 'ps-alt__title', items.length ? 'Tento produkt je vypredaný. Podobné máme skladom:' : 'Tento produkt je vypredaný'));
    if (items.length) {
      var list = el('ul', 'ps-alt__list');
      items.forEach(function (it) {
        var li = el('li', 'ps-alt__item');
        var a = el('a', 'ps-alt__card');
        a.href = it.href;
        if (it.img) {
          var img = el('img', 'ps-alt__img');
          img.src = it.img; img.alt = ''; img.loading = 'lazy'; img.width = 140; img.height = 140;
          a.appendChild(img);
        }
        a.appendChild(el('span', 'ps-alt__name', it.name));
        a.appendChild(el('span', 'ps-alt__price', it.priceText || (it.price.toFixed(2).replace('.', ',') + ' €')));
        if (it.stock) a.appendChild(el('span', 'ps-alt__stock', it.stock));
        li.appendChild(a);
        list.appendChild(li);
      });
      box.appendChild(list);
    }
    if (categoryPath) {
      var more = el('a', 'ps-alt__more', 'Zobraziť ďalšie produkty v kategórii');
      more.href = categoryPath;
      box.appendChild(more);
    }
    form.insertAdjacentElement('afterend', box);
  }

  function init() {
    if (!document.body.classList.contains('type-detail')) return;
    var form = document.getElementById('product-detail-form');
    if (!form || !form.querySelector('.sold-out-wrapper')) return;
    if (document.querySelector('.ps-alt')) return;

    addStyle();

    var label = form.querySelector('.availability-label');
    if (label) {
      label.textContent = 'Vypredané';
      label.classList.add('ps-soldout-label');
    }
    [].forEach.call(form.querySelectorAll('.shipping-options-row, .ps-ship'), function (n) {
      n.classList.add('ps-soldout-hide');
    });

    var cats = categoryLinks();
    collect(cats, currentProduct()).then(function (items) {
      render(form, items, cats[0] || '');
    }).catch(function () {
      render(form, [], cats[0] || '');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
