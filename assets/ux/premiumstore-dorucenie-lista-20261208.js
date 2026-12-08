/* PS-DORUCENIE-LISTA (predvianočná informačná lišta, 8. 12. 2026)
   Vloží skutočný prvok pod hlavičku, pred obsah stránky (v bežnom toku, nie fixed), vrátane vlastných štýlov,
   takže nezávisí od CSS ani jeho cache. Neprekrýva hlavičku, menu ani vyhľadávanie.
   VYPNUTIE PO SVIATKOCH: nastaviť ENABLED na false (alebo zmazať celý súbor a odstrániť ho zo SOURCES
   v scripts/build-ux-js-bundle.js), spustiť build a zvýšiť ?v= pri premiumstore-bundle-20261009.js
   v pätičke Shoptetu. Pozri assets/ux/dorucenie-lista.md */
(function () {
  var ENABLED = true;
  var TEXT = 'Vzhľadom na predvianočný čas, nápor objednávok a vyťaženosť kuriérskych služieb je doručenie tovaru 4 až 7 dní.';
  if (!ENABLED || !document.body || document.getElementById('ps-dorucenie-lista')) return;
  var st = document.createElement('style');
  st.id = 'ps-dorucenie-lista-css';
  st.textContent = '#ps-dorucenie-lista{display:block;box-sizing:border-box;width:100%;margin:0;padding:10px 16px;background:#fff4d6;border-bottom:1px solid #f0d58a;color:#4a3a05;font-size:14px;font-weight:600;line-height:1.4;letter-spacing:0;text-align:center;white-space:normal;overflow-wrap:anywhere;position:relative;z-index:1}' +
    '@media (max-width:767px){#ps-dorucenie-lista{padding:8px 12px;font-size:13px;line-height:1.35}}';
  document.head.appendChild(st);
  var el = document.createElement('div');
  el.id = 'ps-dorucenie-lista';
  el.setAttribute('role', 'note');
  el.textContent = TEXT;
  /* Hlavička je na mobile pripnutá (fixed), lišta na začiatku BODY by bola pod ňou skrytá.
     Preto sa vkladá tesne pred obsah stránky, teda pod hlavičku (aj jej náhradný priestor). */
  var anchor = document.querySelector('.content-wrapper') || document.getElementById('content');
  if (anchor && anchor.parentNode) {
    anchor.parentNode.insertBefore(el, anchor);
  } else {
    var h = document.getElementById('header');
    if (h && h.parentNode) h.parentNode.insertBefore(el, h.nextSibling);
    else document.body.insertBefore(el, document.body.firstChild);
  }
})();
