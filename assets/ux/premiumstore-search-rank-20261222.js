/* PremiumStore – lepšie výsledky vyhľadávania (2026-12-22). Martin schválil 22. 12.
   1. zoradenie: zhoda v názve, hlavný produkt pred príslušenstvom, skladom pred objednávkou,
   2. pri nule skúsi opravený alebo kratší výraz,
   3. skratky na najhľadanejšie značky a kategórie,
   4. oprava názvu na karte „Najpredávanejšie“.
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
      '.ps-rank-on .loadMore{display:none!important}';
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
    search(q, PAGES).then(function (res) {
      if (!res.items.length) return;
      var box = document.getElementById('products');
      if (!box) { box = document.createElement('div'); box.id = 'products'; box.className = 'products products-block'; found.innerHTML = ''; found.appendChild(box); }
      var token = document.querySelector('input[name="__csrf__"]'), shown = 0;
      var more = document.createElement('button'); more.type = 'button'; more.className = 'btn btn-secondary ps-rank-more'; more.textContent = 'Zobraziť ďalšie';
      function page() {
        res.items.slice(shown, shown + STEP).forEach(function (p) {
          var n = document.importNode(p.node, true);
          [].forEach.call(n.querySelectorAll('img[data-src]'), function (im) { im.setAttribute('src', im.getAttribute('data-src').trim()); });
          if (token) [].forEach.call(n.querySelectorAll('form'), function (f) { if (!f.querySelector('input[name="__csrf__"]')) f.appendChild(token.cloneNode()); });
          box.appendChild(n);
        });
        shown += STEP; more.style.display = shown < res.items.length ? '' : 'none';
        document.dispatchEvent(new Event('ShoptetDOMPageMoreProductsLoaded'));
      }
      box.innerHTML = ''; page();
      more.addEventListener('click', page);
      box.parentNode.insertBefore(more, box.nextSibling);
      document.documentElement.classList.add('ps-rank-on');
      var n = note(res); if (n) box.parentNode.insertBefore(n, box);
      var s = shortcut(q); if (s) box.parentNode.insertBefore(s, n || box);
    });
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
