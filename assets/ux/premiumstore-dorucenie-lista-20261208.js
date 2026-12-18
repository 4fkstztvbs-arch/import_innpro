/* PS-DORUCENIE-LISTA (predvianočná informačná lišta, 8. 12. 2026)
   Vloží skutočný prvok pod hlavičku, pred obsah stránky (v bežnom toku, nie fixed), vrátane vlastných štýlov,
   takže nezávisí od CSS ani jeho cache. Neprekrýva hlavičku, menu ani vyhľadávanie.
   VYPNUTIE PO SVIATKOCH: nastaviť ENABLED na false (alebo zmazať celý súbor a odstrániť ho zo SOURCES
   v scripts/build-ux-js-bundle.js), spustiť build a zvýšiť ?v= pri premiumstore-bundle-20261009.js
   v pätičke Shoptetu. Pozri assets/ux/dorucenie-lista.md */
(function () {
  var ENABLED = true;
  /* Automatické vypnutie: od tohto dňa (vrátane, miestny čas návštevníka) sa lišta nezobrazí. Formát RRRR-MM-DD. */
  var HIDE_FROM = '2027-01-07';
  var TEXT = 'Doručenie do Vianoc už nie je z dôvodu vyťaženosti kuriérskych služieb a skladov garantované. Objednávky odosielame aj medzi sviatkami, doručenie trvá 4 až 7 dní.';
  var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  if (today >= HIDE_FROM) return;
  if (!ENABLED || !document.body || document.getElementById('ps-dorucenie-lista')) return;
  var st = document.createElement('style');
  st.id = 'ps-dorucenie-lista-css';
  st.textContent = 'html body #ps-dorucenie-lista{display:block!important;box-sizing:border-box;width:auto;margin:12px 16px 0!important;padding:8px 16px!important;background:#fff4d6;border:1px solid #f0d58a;border-radius:8px;color:#4a3a05;font-size:14px!important;font-weight:600!important;line-height:1.35!important;letter-spacing:0!important;text-align:center;white-space:normal;overflow-wrap:anywhere;text-wrap:balance;-webkit-text-size-adjust:100%;position:relative;z-index:1}' +
    '@media (max-width:767px){html body #ps-dorucenie-lista{margin:10px 10px 0!important;padding:6px 10px!important;font-size:11.5px!important;line-height:1.3!important;font-weight:600!important}}';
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
