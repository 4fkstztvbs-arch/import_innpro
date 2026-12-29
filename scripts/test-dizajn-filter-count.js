'use strict';
/* Natívny výsledný počet je jediný zdroj pre mobilné tlačidlo. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../assets/ux/dizajn-2027/dizajn.js'), 'utf8');
new vm.Script(source);
function extract(a, b) {
  const start = source.indexOf(a), end = source.indexOf(b, start);
  assert.ok(start >= 0 && end > start);
  return source.slice(start, end);
}
const counts = extract('  function pocetVypisu(cw)', '  function listaKat()');
const watch = extract('  function sledujVypis()', '  /* ---------- produkt ---------- */');
const grammar = source.match(/  function sklonuj\(n\) \{[^\n]+\}/)[0];
let cw, wrapper, closeCalls = 0;
const listeners = new Map(), close = { click() { closeCalls++; } };
const filter = { closest() { return wrapper; } };
const top = { textContent: '' };
function box(value, header = false, size = 3) {
  const strong = header ? Array.from({ length: size - 1 }, (_, i) => ({ textContent: String(i + 1) })) : [];
  strong.push({ textContent: String(value) });
  return { textContent: (header ? 'Stránka 1 z 2 - ' : '') + value + ' položiek celkom',
    classList: { contains: c => header && c === 'category-header-pagination' }, strong };
}
function native(a, b = a) { cw = { boxes: [box(a), box(b, true)] }; return cw; }
function makeWrapper() { return { child: null, appendChild(e) { this.child = e; return e; } }; }
const one = (selector, r) => {
  if (selector === '#filters') return filter;
  if (selector === '.category-content-wrapper') return cw;
  if (selector === '#content-wrapper') return {};
  if (selector === '.d7-lista > strong') return top;
  if (selector === '.d7-f-hotovo') return r.child;
  if (selector === 'button') return r.button;
  if (selector === '.dkLab-filters-close-button') return close;
  return null;
};
const many = (selector, r) => selector === 'strong' ? r.strong :
  selector === '.itemsTotal, .category-header-pagination' ? r.boxes : [];
const context = { $: one, $$: many, jeKat: true, txt: e => e ? e.textContent.replace(/\s+/g,' ').trim() : '',
  uzol: () => ({ button: { textContent: '', handlers: [], addEventListener(ev, fn) { this.handlers.push(fn); } } }),
  document: { addEventListener(ev, fn) { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); } },
  MutationObserver: function () { this.observe = () => {}; }, clearTimeout() {}, setTimeout() {}, vypis() {} };
vm.createContext(context);
vm.runInContext(grammar + '\n' + counts + '\n' + watch, context);
const label = () => wrapper.child.button.textContent;
const fire = ev => (listeners.get(ev) || []).forEach(fn => fn());
wrapper = makeWrapper();native(18);
context.obnovTlacidloFiltra(cw);assert.equal(label(), 'Zobraziť 18 produktov');
context.sledujVypis();
for (const n of [8,2,1,3,4,5,0,1234]) {
  const v = n === 1234 ? '1\u00a0234' : n;
  native(v);
  fire('ShoptetDOMPageContentLoaded');
  assert.equal(label(), 'Zobraziť ' + n + (n === 1 ? ' produkt' : n >= 2 && n <= 4 ? ' produkty' : ' produktov'));
  assert.equal(wrapper.child.button.handlers.length, 1);
}
native(8, 2);fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť produkty');
for (const value of ['2abc', '-2', '1 23', '9007199254740992']) {
  native(value);fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť produkty');
}
cw = { boxes: [box(2,true,2)] };fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť produkty');
cw = { boxes: [] };fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť produkty');
native(321);fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť 321 produktov');
fire('ShoptetDOMPageMoreProductsLoaded');assert.equal(label(),'Zobraziť 321 produktov');
for (const ev of ['ShoptetPageFilterValueChange','ShoptetPagePriceFilterChange','ShoptetPageFiltersCleared','ShoptetPageFiltersRecalledFromHistory']) {
  fire(ev);assert.equal(label(),'Zobraziť produkty');
  context.obnovTlacidloFiltra(cw);assert.equal(label(),'Zobraziť produkty');
  fire('ShoptetDOMPageMoreProductsLoaded');assert.equal(label(),'Zobraziť produkty');
  native(21);fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť 21 produktov');
}
wrapper = makeWrapper();native(2);fire('ShoptetDOMPageContentLoaded');assert.equal(label(),'Zobraziť 2 produkty');
fire('ShoptetDOMPageContentLoaded');assert.equal(wrapper.child.button.handlers.length,1);
wrapper.child.button.handlers[0]();assert.equal(closeCalls,1);
for (const arr of listeners.values()) assert.equal(arr.length,1);
assert.equal(listeners.size,6);
assert.equal(top.textContent,'2 produkty');
console.log('PASS: native totals, grammar, zero, conflict/unknown, pending, repeated result/more, replaced panel, one listener and native close.');
