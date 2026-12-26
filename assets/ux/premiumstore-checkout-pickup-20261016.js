/* PremiumStore – objednávka krok 1: výber výdajného miesta.
   Ak je zvolená doprava na výdajné miesto (Packeta, Balíkobox, SPS...) a miesto nie je vybrané,
   „Pokračovať“ neodošle formulár naprázdno: stránka sa posunie k riadku dopravy, zvýrazní ho
   a otvorí výber miesta. To isté sa stane po návrate s chybou „Výdajné miesto dopravy ... nebolo vybrané“.
   Po prepnutí na takú dopravu sa výber miesta otvorí hneď. */
(function () {
  'use strict';
  if (!document.body || !document.body.classList.contains('in-krok-1')) return;

  var NEVYBRANE = /Zvoľte odberné miesto|Zadajte adresu/i;
  var CHOOSE_SEL = '.sublabel'; // Packeta (new-widget-choose), Balíkobox/Pošta (pickup-point-choose), SPS (externý widget)
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function activeWrapper() {
    var r = document.querySelector('#order-shipping-methods input[name="shippingId"]:checked');
    return r ? r.closest('.radio-wrapper') : null;
  }

  function chooseLink(wrapper) {
    if (!wrapper) return null;
    var links = wrapper.querySelectorAll(CHOOSE_SEL + ' a');
    for (var i = 0; i < links.length; i++) {
      if (NEVYBRANE.test(links[i].textContent)) return links[i];
    }
    return null;
  }

  function naAdresu(wrapper) {
    var n = wrapper && wrapper.querySelector('.shipping-billing-name');
    return !!n && /na adresu/i.test(n.textContent);
  }

  function needsPoint() {
    return chooseLink(activeWrapper());
  }

  function hint(wrapper) {
    var h = wrapper.querySelector('.ps-pickup-hint');
    if (!h) {
      h = document.createElement('div');
      h.className = 'ps-pickup-hint';
      h.setAttribute('role', 'alert');
      h.textContent = naAdresu(wrapper) ? 'Zadajte adresu, na ktorú vám zásielku doručíme.' : 'Vyberte výdajné miesto, kam vám zásielku doručíme.';
      wrapper.appendChild(h);
    }
  }

  function clearHint(wrapper) {
    wrapper.classList.remove('ps-pickup-needed');
    var h = wrapper.querySelector('.ps-pickup-hint');
    if (h) h.remove();
  }

  function prompt(openPicker) {
    var wrapper = activeWrapper();
    var link = chooseLink(wrapper);
    if (!wrapper || !link) return;
    wrapper.classList.add('ps-pickup-needed');
    hint(wrapper);
    wrapper.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    if (openPicker) setTimeout(function () { link.click(); }, reduce ? 0 : 350);
  }

  // 1) Pred odoslaním: bez vybraného miesta formulár neodosielať.
  function guard(e) {
    if (!needsPoint()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    prompt(true);
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('#orderFormButton, #ps-bar button');
    if (t) guard(e);
  }, true);
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'order-form') guard(e);
  }, true);

  // 2) Po prepnutí dopravy na výdajné miesto otvoriť výber hneď.
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.name !== 'shippingId') return;
    document.querySelectorAll('.ps-pickup-needed').forEach(clearHint);
    setTimeout(function () { if (needsPoint()) prompt(true); }, 150);
  });

  // Okno SPS sa otvára len na stlačenie myši. Klávesnica a naše link.click() posielajú iba „click“, preto ho otvoríme za ne.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('#order-shipping-methods a.specify-shipping-method');
    if (!a || e.detail !== 0) return;
    e.preventDefault();
    (a.querySelector('.specified-shipping-method') || a).dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  });

  // 3) Návrat so serverovou chybou: nasmerovať na riadok dopravy.
  function onLoad() {
    var err = document.querySelector('.msg-error');
    if (err && /Výdajné miesto dopravy/i.test(err.textContent) && needsPoint()) prompt(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onLoad);
  else onLoad();

  // Odkaz „Zvoľte odberné miesto“ ako tlačidlo; po výbere miesta zrušiť zvýraznenie (text odkazu sa zmení).
  function sync() {
    document.querySelectorAll('#order-shipping-methods .sublabel a').forEach(function (a) {
      /* SPS na adresu otvára formulár s adresou, Shoptet mu však dáva rovnaký text ako výdajným miestam */
      var t = a.querySelector('.specified-shipping-method');
      if (t && /Zvoľte odberné miesto/i.test(t.textContent) && naAdresu(a.closest('.radio-wrapper'))) t.textContent = 'Zadajte adresu';
      a.classList.toggle('ps-pickup-btn', NEVYBRANE.test(a.textContent));
    });
    document.querySelectorAll('.ps-pickup-needed').forEach(function (w) {
      if (w !== activeWrapper() || !chooseLink(w)) clearHint(w);
    });
  }
  sync();
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
