/* PremiumStore – lepšie výsledky vyhľadávania (2026-12-22). Martin schválil 22. 12.
   1. zoradenie: zhoda v názve, hlavný produkt pred príslušenstvom, skladom pred objednávkou,
   2. pri nule skúsi opravený alebo kratší výraz,
   3. skratky na najhľadanejšie značky a kategórie,
   4. oprava názvu na karte „Najpredávanejšie“,
   5. filter (skladom, značka, cena, príslušenstvo) a zoradenie na stránke výsledkov (25. 12. 2026).
   Shoptet poradie nevie, preto sa berie prvých 120 jeho výsledkov a zoradí sa v prehliadači. */
(function () {
  if (window.__psRank) return; window.__psRank = 1;
  var STEP = 24, PAGES = 5;

  function norm(s) {
    s = (s || '').toLowerCase();
    return (s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s).replace(/\s+/g, ' ').trim();
  }
  // „20 000 mAh“ sa číta ako 20000.
  function words(s) { return norm(s).replace(/(\d) (?=000(?!\d))/g, '$1').split(/[^a-z0-9]+/).filter(Boolean); }

  // Slová, podľa ktorých spoznáme príslušenstvo (ak ho zákazník sám nehľadá).
  var ACC = /^(puzdr|kryt|obal|sklo|ochrann|foli|drziak|stojan|polick|konzol|kabel|redukci|adapter|nabijac|napajac|zdroj|bateri|akumulator|nahradn|naramok|remienok|nausnik|filter|vrecka|kefa|sada|suprava|vymenn|diaľkov|dialkov|ramik|ramcek|prislusenstv|taska|brasna|kufor|uchyt|montazn|konektor|cistiac|pripravok|popruh|hrot|tryska|objektiv|teleobjektiv|predlzovac)/;

  // Iné slová pre to isté. Kľúč sa porovnáva s textom bez diakritiky.
  var SYN = [
    { test: /extern\w* bateri\w*|\bpower bank\w*/, q: 'powerbanka' },
    { test: /\bsluchatk\w*/, q: 'slúchadlá' },
    { test: /vianocn\w* (osvetleni|svetl)\w*/, q: 'vianočná reťaz' }
  ];

  var SHORTCUTS = [
    { test: /energi[sz]e|eilik/, href: '/znacka/energize-lab/', title: 'Roboty Eilik (Energize Lab)' },
    { test: /sonof|sonoff/, href: '/znacka/sonoff/', title: 'Všetko od Sonoff' },
    { test: /telesin/, href: '/znacka/telesin/', title: 'Všetko od Telesin' },
    { test: /zavaz|flytec|lodk/, href: '/zavazacie-lodky/', title: 'Zavážacie loďky' }
  ];

  function stem(t) { return t.length >= 5 && !/\d/.test(t) ? t.slice(0, -1) : t; }
  function has(nameWords, t) {
    var st = stem(t);
    return nameWords.some(function (w) {
      if (/^\d+$/.test(t)) return w === t || (w.indexOf(t) === 0 && /^[a-z]+$/.test(w.slice(t.length)));
      return t.length >= 5 && !/\d/.test(t) ? w.indexOf(st) === 0 : w === t;
    });
  }
  // Vyššie číslo = vyššie vo výsledkoch.
  function score(p, toks, wantsAcc) {
    var nw = words(p.name), hit = 0, i;
    for (i = 0; i < toks.length; i++) if (has(nw, toks[i])) hit++;
    var match = !toks.length ? 0 : hit === toks.length ? 3 : hit ? 1 : 0;
    var phrase = toks.length > 1 && (' ' + nw.join(' ') + ' ').indexOf(' ' + toks.join(' ')) > -1 ? 1 : 0;
    var acc = !wantsAcc && (nw.slice(0, 2).some(function (w) { return ACC.test(w); }) || / pre | na /.test(' ' + norm(p.name) + ' '));
    p.acc = acc;
    return match * 100 + (acc ? 0 : 20) + phrase * 5 + (p.stock ? 2 : 0);
  }
  function rank(list, q) {
    var toks = words(q).filter(function (t) { return t.length > 1 || /\d/.test(t); });
    var wantsAcc = toks.some(function (t) { return ACC.test(t); });
    return list.map(function (p, i) { return { p: p, i: i, s: score(p, toks, wantsAcc) }; })
      .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
      .map(function (x) { x.p.score = x.s; return x.p; });
  }

  function parse(html) {
    var d = new DOMParser().parseFromString(html, 'text/html');
    return [].map.call(d.querySelectorAll('[data-testid="productItem"]'), function (el) {
      var node = el.closest('.product') || el;
      var n = node.querySelector('[data-testid="productCardName"]'), a = node.querySelector('a.name, a.image, a[href]');
      var av = node.querySelector('.availability'), pr = node.querySelector('.price-final strong'), img = node.querySelector('img');
      var st = av ? av.textContent.replace(/\s+/g, ' ').trim() : '';
      return { node: node, name: n ? n.textContent.replace(/\s+/g, ' ').trim() : '', href: a ? a.getAttribute('href') : '', stock: !!st && !/objedn|vypredan|nedostup|dostupn[eé] od/i.test(st), stockText: st,
        price: pr ? pr.textContent.replace(/\s+/g, ' ').trim() : '', img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '').trim() : '' };
    });
  }
  var cache = {};
  function get(q, offset) {
    return fetch('/action/productSearch/ajaxNextContent?string=' + encodeURIComponent(q) + '&offset=' + offset, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.ok ? r.text() : ''; }).then(parse);
  }
  function pool(q, pages) {
    var key = pages + ':' + q;
    if (cache[key]) return cache[key];
    cache[key] = get(q, 0).then(function (first) {
      if (first.length < STEP) return first;
      var more = [], i;
      for (i = 1; i < pages; i++) more.push(get(q, i * STEP));
      return Promise.all(more).then(function (r) { return r.reduce(function (a, b) { return a.concat(b); }, first); });
    });
    return cache[key];
  }

  // Výsledky so synonymami, prípadne s opraveným výrazom.
  function search(q, pages) {
    var nq = norm(q), syn = null, i;
    for (i = 0; i < SYN.length; i++) if (SYN[i].test.test(nq)) { syn = nq.replace(SYN[i].test, SYN[i].q); break; }
    return Promise.all([pool(q, pages), syn ? pool(syn, pages) : Promise.resolve([])]).then(function (r) {
      var seen = {};
      var main = rank(r[1], syn || q), own = rank(r[0], q);
      // Pri synonyme idú najprv jeho najlepšie zhody, potom pôvodné.
      var all = syn ? main.filter(function (p) { return p.score >= 320; }).concat(own) : own;
      all = all.filter(function (p) { if (seen[p.href]) return false; seen[p.href] = 1; return true; });
      if (all.length) return { q: q, used: q, items: all, weak: !syn && !own.some(function (p) { return p.score >= 100; }) };
      return retry(q, pages);
    });
  }
  function retry(q, pages) {
    var w = q.trim().split(/\s+/), tries = [];
    if (w.length > 1) w.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (x) { if (x.length >= 3) tries.push(x); });
    w.forEach(function (x) { if (x.length >= 6 && !/\d/.test(x)) tries.push(x.slice(0, -2)); });
    return tries.reduce(function (p, t) {
      return p.then(function (res) {
        if (res) return res;
        return pool(t, pages).then(function (l) { return l.length ? { q: q, used: t, items: rank(l, t) } : null; });
      });
    }, Promise.resolve(null)).then(function (res) { return res || { q: q, used: q, items: [] }; });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css() {
    if (document.getElementById('ps-rank-css')) return;
    var s = document.createElement('style'); s.id = 'ps-rank-css';
    s.textContent = '.ps-short{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px;padding:12px 14px;border:1px solid #cfd8d5;border-radius:10px;background:#f3f8f6;color:#167450!important;font-weight:700;text-decoration:none}' +
      '.ps-note{margin:0 0 12px;font-size:14px;color:#4b5560}' +
      '.ps-rank-more{display:block;margin:18px auto}' +
      '.ps-rank-on .loadMore{display:none!important}' +
      '.ps-sf-m{height:88px;margin:0 0 18px}@media(max-width:767px){.ps-sf-m{height:140px}}.ps-sf{margin:0 0 18px}.ps-sf__r{display:flex;flex-wrap:wrap;gap:10px}' +
      '.ps-sf__s{position:relative;display:block;margin:0}.ps-sf__s>span{position:absolute;left:19px;top:6px;font-size:12px;line-height:16px;color:#536477;pointer-events:none}' +
      '.ps-sf__s select{height:52px;min-width:190px;max-width:260px;margin:0;padding:20px 34px 4px 18px;border:1px solid #b9c6d4;border-radius:26px;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'14\' fill=\'none\' stroke=\'%2317283c\' stroke-width=\'2\'%3E%3Cpath d=\'M2 5l5 5 5-5\'/%3E%3C/svg%3E") no-repeat right 14px center;-webkit-appearance:none;appearance:none;color:#17283c;font:700 15px/20px inherit;font-family:inherit;text-overflow:ellipsis;cursor:pointer}' +
      '.ps-sf__c{display:flex;align-items:center;gap:10px;height:52px;margin:0;padding:0 18px;border:1px solid #b9c6d4;border-radius:26px;background:#fff;color:#17283c;font-size:15px;font-weight:700;cursor:pointer}.ps-sf .ps-sf__c input{position:static!important;-webkit-appearance:auto!important;appearance:auto!important;flex:none;display:block!important;visibility:visible!important;width:20px!important;height:20px!important;margin:0!important;opacity:1!important;accent-color:#285a98}.ps-sf .ps-sf__c span{padding:0!important}.ps-sf .ps-sf__c span:before,.ps-sf .ps-sf__c span:after{display:none!important}' +
      '.ps-sf__s select:hover,.ps-sf__c:hover{border-color:#285a98}.ps-sf__c:has(input:checked){border-color:#285a98;background:#eaf0f5}' +
      '.ps-sf :focus-visible{outline:3px solid #6fa3df;outline-offset:2px}' +
      '.ps-sf__n{margin:12px 0 0;font-size:15px;color:#17283c}.ps-sf__n button{min-height:44px;margin-left:8px;padding:0 8px;border:0;background:none;color:#285a98;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}' +
      '@media(max-width:767px){.ps-sf__r{display:grid;grid-template-columns:1fr 1fr}.ps-sf__s select{width:100%;min-width:0;max-width:none}.ps-sf__c{padding:0 12px;font-size:14px}}';
    document.head.appendChild(s);
  }
  function shortcut(q) {
    var nq = norm(q), i;
    for (i = 0; i < SHORTCUTS.length; i++) if (SHORTCUTS[i].test.test(nq)) {
      var a = document.createElement('a'); a.className = 'ps-short'; a.href = SHORTCUTS[i].href;
      a.innerHTML = '<span>' + esc(SHORTCUTS[i].title) + '</span><span aria-hidden="true">→</span>';
      return a;
    }
    return null;
  }
  function note(res) {
    var t = res.used !== res.q ? 'Na „' + res.q + '“ sme nič nenašli. Zobrazujeme výsledky pre „' + res.used + '“.'
      : res.weak ? 'Presný produkt „' + res.q + '“ sme nenašli. Zobrazujeme podobné výsledky.' : '';
    if (!t) return null;
    var p = document.createElement('p'); p.className = 'ps-note'; p.textContent = t; return p;
  }

  function resultsPage() {
    if (!document.body.classList.contains('type-search')) return;
    var q = ''; try { q = new URLSearchParams(location.search).get('string') || ''; } catch (e) {}
    var found = document.getElementById('products-found') || document.getElementById('content');
    if (!q || !found) return;
    css();
    /* skratka hneď a miesto pre filter vopred, aby výsledky po načítaní neposkočili */
    var teraz = document.getElementById('products'), sk = null, miesto = null;
    if (teraz && teraz.parentNode && teraz.querySelectorAll('.product').length > 5) {
      sk = shortcut(q); if (sk) teraz.parentNode.insertBefore(sk, teraz);
      miesto = document.createElement('div'); miesto.className = 'ps-sf-m'; teraz.parentNode.insertBefore(miesto, teraz);
    }
    function uvolni() { if (miesto && miesto.parentNode) miesto.parentNode.removeChild(miesto); miesto = null; }
    search(q, PAGES).then(function (res) {
      if (!res.items.length) { uvolni(); return; }
      var box = document.getElementById('products');
      if (!box) { box = document.createElement('div'); box.id = 'products'; box.className = 'products products-block'; found.innerHTML = ''; found.appendChild(box); }
      var token = document.querySelector('input[name="__csrf__"]'), shown = 0, view = res.items;
      var more = document.createElement('button'); more.type = 'button'; more.className = 'btn btn-secondary ps-rank-more'; more.textContent = 'Zobraziť ďalšie';
      function page() {
        view.slice(shown, shown + STEP).forEach(function (p) {
          var n = document.importNode(p.node, true);
          [].forEach.call(n.querySelectorAll('img[data-src]'), function (im) { im.setAttribute('src', im.getAttribute('data-src').trim()); });
          if (token) [].forEach.call(n.querySelectorAll('form'), function (f) { if (!f.querySelector('input[name="__csrf__"]')) f.appendChild(token.cloneNode()); });
          box.appendChild(n);
        });
        shown += STEP; more.style.display = shown < view.length ? '' : 'none';
        document.dispatchEvent(new Event('ShoptetDOMPageMoreProductsLoaded'));
      }
      function show(list) { view = list; shown = 0; box.innerHTML = ''; page(); }
      show(res.items);
      more.addEventListener('click', page);
      box.parentNode.insertBefore(more, box.nextSibling);
      document.documentElement.classList.add('ps-rank-on');
      var n = note(res); if (n) box.parentNode.insertBefore(n, box);
      var s = sk ? null : shortcut(q); if (s) box.parentNode.insertBefore(s, n || box);
      brands().then(function (list) { uvolni(); filterBar(res.items, list, box, show); }).catch(uvolni);
    }, uvolni);
  }

  // Značky sú v samostatnom súbore, lebo karta produktu značku neobsahuje.
  function brands() {
    return fetch('https://4fkstztvbs-arch.github.io/import_innpro/assets/ux/dizajn-2027/znacky.json')
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }
  function plain(s) { return ' ' + norm(s).replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
  function brandOf(name, list) {
    var n = plain(name), best = '', at = 1e9;
    list.forEach(function (b) {
      var i = n.indexOf(b.k);
      if (i > -1 && (i < at || (i === at && b.k.length > best.k.length))) { best = b; at = i; }
    });
    return best ? best.n : '';
  }
  function euro(t) { var m = String(t).replace(/[\s\u00a0]/g, '').replace(',', '.').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
  function count(n) { return n + (n === 1 ? ' produkt' : n > 1 && n < 5 ? ' produkty' : ' produktov'); }
  // Tri až štyri cenové pásma podľa skutočných cien, zaokrúhlené na pekné čísla.
  function bands(items) {
    var c = items.map(function (p) { return p.eur; }).filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; });
    if (c.length < 8) return [];
    var nice = [5, 10, 20, 30, 50, 100, 150, 200, 300, 500, 1000, 2000], lim = [];
    [0.25, 0.5, 0.75].forEach(function (q) {
      var v = c[Math.floor(c.length * q)], l = nice.reduce(function (a, b) { return Math.abs(b - v) < Math.abs(a - v) ? b : a; });
      if (lim.indexOf(l) < 0 && l > c[0] && l < c[c.length - 1]) lim.push(l);
    });
    if (!lim.length) return [];
    return lim.map(function (l, i) { return i ? { od: lim[i - 1], po: l, t: lim[i - 1] + ' až ' + l + ' €' } : { od: 0, po: l, t: 'do ' + l + ' €' }; })
      .concat({ od: lim[lim.length - 1], po: Infinity, t: 'nad ' + lim[lim.length - 1] + ' €' });
  }
  function filterBar(items, names, box, show) {
    if (items.length < 6 || document.querySelector('.ps-sf')) return;
    var list = names.map(function (n) { return { n: n, k: plain(n) }; }), cnt = {};
    items.forEach(function (p) { p.eur = euro(p.price); p.brand = brandOf(p.name, list); if (p.brand) cnt[p.brand] = (cnt[p.brand] || 0) + 1; });
    var zn = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || a.localeCompare(b, 'sk'); }), pasma = bands(items);
    var naSklade = items.filter(function (p) { return p.stock; }).length, prisl = items.filter(function (p) { return p.acc; }).length;
    function sel(id, label, opts) { return '<label class="ps-sf__s"><span>' + label + '</span><select data-f="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
    function chk(id, label) { return '<label class="ps-sf__c"><input type="checkbox" data-f="' + id + '"><span>' + label + '</span></label>'; }
    var bar = document.createElement('div'); bar.className = 'ps-sf'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Filter výsledkov');
    bar.innerHTML = '<div class="ps-sf__r">' +
      (zn.length > 1 ? sel('brand', 'Značka', [['', 'Všetky značky']].concat(zn.map(function (b) { return [b, b + ' (' + cnt[b] + ')']; }))) : '') +
      (pasma.length ? sel('band', 'Cena', [['', 'Všetky ceny']].concat(pasma.map(function (b, i) { return [i, b.t]; }))) : '') +
      sel('sort', 'Zoradiť', [['', 'Najvhodnejšie'], ['asc', 'Od najlacnejších'], ['desc', 'Od najdrahších']]) +
      (naSklade && naSklade < items.length ? chk('stock', 'Iba skladom') : '') +
      (prisl && prisl < items.length ? chk('noacc', 'Bez príslušenstva') : '') +
      '</div><p class="ps-sf__n" role="status"></p>';
    var stav = bar.querySelector('.ps-sf__n');
    function val(id) { var e = bar.querySelector('[data-f="' + id + '"]'); return !e ? '' : e.type === 'checkbox' ? e.checked : e.value; }
    function apply() {
      var b = val('brand'), pi = val('band'), so = val('sort'), st = val('stock'), na = val('noacc'), pa = pi === '' ? null : pasma[pi];
      var v = items.filter(function (p) {
        return (!b || p.brand === b) && (!st || p.stock) && (!na || !p.acc) && (!pa || (p.eur >= pa.od && p.eur < pa.po));
      });
      if (so) v = v.slice().sort(function (x, y) { return (isNaN(x.eur) - isNaN(y.eur)) || (so === 'asc' ? x.eur - y.eur : y.eur - x.eur); });
      show(v);
      status(v.length, b || pi !== '' || st || na);
    }
    function status(n, filtered) {
      stav.textContent = n ? (items.length >= STEP * PAGES && !filtered ? 'Najvhodnejších ' : '') + count(n) : 'Tejto kombinácii nezodpovedá žiadny produkt. ';
      if (!filtered) return;
      var z = document.createElement('button'); z.type = 'button'; z.textContent = 'Zrušiť filter';
      z.addEventListener('click', function () {
        [].forEach.call(bar.querySelectorAll('[data-f]'), function (e) { if (e.type === 'checkbox') e.checked = false; else if (e.getAttribute('data-f') !== 'sort') e.value = ''; });
        apply(); bar.querySelector('[data-f]').focus();
      });
      stav.appendChild(z);
    }
    bar.addEventListener('change', apply);
    box.parentNode.insertBefore(bar, box);
    status(items.length, false);
  }

  function whisperer() {
    var input = document.querySelector('.js-search-input'), box = document.querySelector('.search');
    if (!input || !box || !window.MutationObserver) return;
    var timer = null;
    function li(p) {
      return '<li class="searchWhisperer__products__listItem" data-testid="productItem"><a href="' + esc(p.href) + '" class="searchWhisperer__product">' +
        '<div class="searchWhisperer__product__image"><img src="' + esc(p.img) + '" alt=""></div><div class="searchWhisperer__product__infoWrapper">' +
        '<div class="searchWhisperer__product__name" data-testid="productCardName">' + esc(p.name) + '</div>' +
        '<div class="searchWhisperer__product__availability"><span class="availability-label"' + (p.stock ? ' style="color:#3c840f"' : '') + '>' + esc(p.stockText) + '</span></div>' +
        '<div class="searchWhisperer__product__price">' + esc(p.price) + '</div></div></a></li>';
    }
    function enhance() {
      var w = box.querySelector('.searchWhisperer'), q = (input.value || '').trim();
      if (!w || q.length < 3) return;
      var t = w.querySelector('.ps-bs__name');
      if (t && / \| PremiumStore\.sk$/.test(t.textContent)) t.textContent = t.textContent.replace(/ \| PremiumStore\.sk$/, '');
      var s = shortcut(q);
      if (s && !w.querySelector('.ps-short')) { css(); w.insertBefore(s, w.firstChild); }
      var ul = w.querySelector('.searchWhisperer__products__list');
      if (!ul || ul.getAttribute('data-ps-q') === q) return;
      ul.setAttribute('data-ps-q', q); css();
      search(q, 2).then(function (res) {
        if (!ul.isConnected || (input.value || '').trim() !== q || !res.items.length) return;
        ul.innerHTML = res.items.slice(0, 10).map(li).join('');
      });
    }
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(enhance, 120); }).observe(box, { childList: true, subtree: true });
  }

  window.PSSearchRank = { search: search, rank: rank };
  resultsPage();
  whisperer();
})();
