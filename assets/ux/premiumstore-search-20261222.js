/* PremiumStore – výsledky vyhľadávania (2026-10-09): pomoc pri nulových výsledkoch. */
(function () {
  if (!document.body || !document.body.classList.contains('type-search')) return;
  var h2 = document.querySelector('#content > h2');
  if (!h2) return;

  var q = '';
  try { q = (new URLSearchParams(location.search).get('string') || '').toLowerCase(); } catch (e) {}
  var plain = q.normalize ? q.normalize('NFD').replace(/[̀-ͯ]/g, '') : q;

  // Pravidlo pre konkrétny výraz (rozcestník).
  var A = window.PSSearchAssist, rl = A && A.rule(q);
  if (rl) {
    var rh = document.createElement('div');
    rh.innerHTML = A.ruleHtml(rl, false);
    h2.parentNode.insertBefore(rh.firstChild, h2.nextSibling);
  }

  // Žiadne výsledky: čo skúsiť a kam ďalej.
  var found = document.getElementById('products-found');
  var none = found && !found.querySelector('.product');
  if (none) {
    var d = document.createElement('div');
    d.className = 'ps-noresults';
    d.innerHTML = '<h3>Skúste to inak</h3>' +
      '<p>Skontrolujte preklepy, použite kratší výraz alebo značku a model. Alebo začnite v niektorej z kategórií:</p>' +
      '<ul><li><a href="/televizory/">Televízory</a></li><li><a href="/sluchadla/">Slúchadlá</a></li><li><a href="/powerbanky/">Powerbanky</a></li>' +
      '<li><a href="/domace-spotrebice/">Domáce spotrebiče</a></li><li><a href="/smart-termostaty-a-hlavice/">Smart termostaty</a></li></ul>' +
      '<p>Produkt nevidíte? <a href="/kontakty/">Napíšte nám</a> alebo zavolajte na +421 48 4151999 (Po–Pia 9:00–17:00), poradíme a zistíme dostupnosť.</p>';
    found.appendChild(d);
    if (A) A.withDict(function (dict) {
      var html = A.suggestHtml(A.suggest(q, dict));
      if (html) d.insertAdjacentHTML('afterbegin', html);
    });
  }
})();
