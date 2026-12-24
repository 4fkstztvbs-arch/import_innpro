/* PremiumStore – vypínač nového dizajnu 2027. Obsah patrí do HTML kódu v záhlaví eshopu, za pôvodné CSS.
   REZIM: 'nahlad'   = nový vzhľad vidí len prehliadač, ktorý otvoril adresu s ?ps-dizajn=1 (?ps-dizajn=0 ho zruší),
          'zapnute'  = nový vzhľad vidia všetci (?ps-dizajn=0 ukáže v danom prehliadači pôvodný),
          'vypnute'  = všade pôvodný vzhľad.
   Pôvodné CSS a JS ostávajú načítané, preto sa zmenou jedného slova vráti stav z 24. 12. 2026. */
(function () {
  var REZIM = 'nahlad';
  var VERZIA = '1';
  var ZDROJ = 'https://4fkstztvbs-arch.github.io/import_innpro/assets/ux/dizajn-2027/';
  if (REZIM === 'vypnute' || /^\/objednavka\//.test(location.pathname)) return;
  var volba = (location.search.match(/[?&]ps-dizajn=([01])/) || [])[1];
  try {
    if (volba) localStorage.setItem('ps-dizajn', volba);
    else volba = localStorage.getItem('ps-dizajn');
  } catch (e) {}
  if (volba === '0' || (REZIM === 'nahlad' && volba !== '1')) return;

  var html = document.documentElement;
  html.classList.add('d27');
  window.psDizajn = { zdroj: ZDROJ, verzia: VERZIA };
  /* poistka: keď sa skript nenačíta, zákazník uvidí pôvodný vzhľad */
  window.psDizajnZrus = function () { if (!window.psDizajn.bezi) html.classList.remove('d27'); };
  setTimeout(window.psDizajnZrus, 7000);
  document.write(
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" media="print" onload="this.media=\'all\'">' +
    '<link rel="stylesheet" href="' + ZDROJ + 'dizajn.css?v=' + VERZIA + '" onerror="psDizajnZrus()">' +
    '<script defer src="' + ZDROJ + 'dizajn.js?v=' + VERZIA + '" onerror="psDizajnZrus()"><\/script>');
})();
