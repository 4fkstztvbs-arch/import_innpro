/* PremiumStore – dizajn 2027: úvod homepage zobrazený hneď počas načítania stránky.
   Načítava ho vlozit-do-zahlavia.html pred dizajn.js. dizajn.js tento úvod nenahrádza, len ho doplní o produkty a ďalšie sekcie.
   Text musí byť rovnaký ako v dizajn.js (funkcia homepage). Bez tohto súboru homepage funguje rovnako, len sa úvod ukáže neskôr. */
(function () {
  'use strict';
  var N = window.psDizajn, d = document, html = d.documentElement;
  if (!N || location.pathname !== '/' || !window.MutationObserver) return;
  if (window.fetch) N.produkty = fetch(N.zdroj + 'produkty.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });

  function vloz() {
    var stare = d.getElementById('content-wrapper');
    if (!stare || !d.body.classList.contains('type-index')) return !!stare;
    var m = d.createElement('main');
    m.className = 'd7-home'; m.id = 'd7-obsah'; m.setAttribute('data-skory', '1');
    m.innerHTML = '<section class="d7-uvod"><div class="d7-w d7-uvod-m"><div class="d7-uvod-t"><h1>Technika, s ktorou vám vieme aj poradiť.</h1>' +
      '<p>Do domácnosti, dielne, auta aj na voľný čas. Nájdite si, čo potrebujete, alebo zavolajte do našej predajne v Banskej Bystrici.</p>' +
      '<div class="d7-tls"><a class="d7-tl" href="#potreby">Vybrať podľa potreby</a><a class="d7-tl obrys" href="tel:+421484151999"><svg class="d7-ik" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.500 3.500 9.500 4l1.500 4-2 1.800a12 12 0 0 0 5.200 5.200l1.800-2 4 1.500.5 3c0 1.500-1.200 2.500-2.500 2.500C10.500 20 4 13.500 4 6c0-1.300 1-2.500 2.500-2.500Z"/></svg>+421 48 4151999</a></div></div><div class="d7-uvod-p"></div></div></section>';
    stare.parentNode.insertBefore(m, stare);
    return true;
  }
  var o = new MutationObserver(function () { if (vloz()) o.disconnect(); });
  o.observe(d, { childList: true, subtree: true });

  /* keď sa nový dizajn nespustí, vráti sa pôvodná homepage bez tohto úvodu */
  var z = new MutationObserver(function () {
    var c = html.classList;
    if (c.contains('d27-ok')) { z.disconnect(); return; }
    if (c.contains('d27')) return;
    z.disconnect(); o.disconnect();
    var m = d.querySelector('#d7-obsah[data-skory]');
    if (m) m.parentNode.removeChild(m);
  });
  z.observe(html, { attributes: true, attributeFilter: ['class'] });
})();
