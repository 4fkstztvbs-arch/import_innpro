/* Test the actual storefront shipping presentation function without contacting checkout. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = process.env.PS_SHIPPING_TEST_SOURCE || fs.readFileSync(path.join(__dirname, '../assets/ux/dizajn-2027/dizajn.js'), 'utf8');
const start = source.indexOf('  function dopravyPre(form) {');
const end = source.indexOf('  function dopravaProdukt(form) {', start);
assert.ok(start >= 0 && end > start, 'shipping function present');
new vm.Script(source); // Full production syntax.
const meta = value => ({getAttribute: name => name === 'content' ? value : null});
function form(rows, opts = {}) {
  const offer = {};
  const mk = ([label, value, country = 'SK', currency = 'EUR', nested = false]) => ({
    parentElement: nested ? {} : offer,
    querySelectorAll(s) {
      const field = s.match(/\[itemprop="([^"]+)"\]$/)[1];
      const v = ({shippingLabel: label, value, addressCountry: country, currency})[field];
      return v == null ? [] : [meta(v)];
    },
  });
  const list = rows.map(mk);
  offer.querySelectorAll = () => list;
  return {querySelector(s) {
      if (s.startsWith('a.shipping-options')) return opts.noLink ? null : {};
      if (s.startsWith('input[name="amount"]')) return opts.noQuantity ? null : {value: opts.quantity || '1'};
      return opts.variant ? {} : null;
    },
    querySelectorAll() { return opts.multipleOffer ? [offer, {}] : [offer]; },
  };
}
const shipping = vm.runInNewContext(source.slice(start, end) + '\ndopravyPre;', {
  $: (s, r) => r.querySelector(s), $$: (s, r) => Array.from(r.querySelectorAll(s))
});
const rows = (items, opts) => JSON.parse(JSON.stringify(shipping(form(items, opts))));
const visible = (items, opts) => rows(items, opts).map(x => [x[1], x[2]]);
const pickup = ['Osobný odber', '0.00'];
const geis = ['GEIS paletová preprava ( na adresu )', '24.90'];
const packeta = ['Packeta', '4.90'];
const box = ['Balíkobox / Alzabox', '4.90'];
const posta = ['Slovenská pošta na adresu', '4.90'];
const sps = ['SPS doručenie na adresu', '9.90'];
const balikovo = ['Balíkovo', '9.90'];
const fallback = [['Možnosti doručenia', 'zobraziť']];
/* Exact representative native shipping labels and amounts collected from live HTML and
   native :moznosti-dorucenia/ endpoints on 29 Dec 2026. */
test('Whirlpool / Gorenje heavy: GEIS + personal pickup only', () => {
  assert.deepEqual(visible([geis, pickup]), [[geis[0], '24,90 €'], [pickup[0], 'zadarmo']]);
});
test('TP-Link / Datapower light: exact cheapest carrier and exact address method', () => {
  assert.deepEqual(visible([packeta, box, posta, sps, balikovo, geis, pickup]), [
    [packeta[0], '4,90 €'], [posta[0], '4,90 €'], [pickup[0], 'zadarmo'], ['Ďalšie možnosti doručenia', 'zobraziť']
  ]);
});
test('Ottocast / RingConn free: only the native method is free', () => {
  assert.deepEqual(visible([['Packeta','0.00'], box, posta, sps, balikovo, geis, pickup]), [
    [packeta[0], 'zadarmo'], [posta[0], '4,90 €'], [pickup[0], 'zadarmo'], ['Ďalšie možnosti doručenia', 'zobraziť']
  ]);
});
test('Catlink restricted methods: no fabricated postal method', () => {
  assert.deepEqual(visible([packeta, box, sps, geis, pickup]), [
    [packeta[0], '4,90 €'], [sps[0], '9,90 €'], [pickup[0], 'zadarmo'], ['Ďalšie možnosti doručenia', 'zobraziť']
  ]);
});
test('pickup only: no fictional shipping', () => {
  assert.deepEqual(visible([pickup]), [[pickup[0], 'zadarmo']]);
});
test('no pickup: personal pickup never invented', () => {
  assert.deepEqual(visible([geis]), [[geis[0], '24,90 €']]);
});
test('missing native rows or link fails closed', () => {
  assert.deepEqual(visible([]), fallback);
  assert.deepEqual(visible([geis], {noLink: true}), fallback);
});
test('quantity other than one, missing quantity, multiple offers and variants fail closed', () => {
  for (const opts of [{quantity: '2'}, {noQuantity: true}, {multipleOffer: true}, {variant: true}]) {
    assert.deepEqual(visible([geis, pickup], opts), fallback);
  }
});
test('incomplete or conflicting native amounts fail closed', () => {
  for (const data of [[['Packeta','x']], [['Packeta','4.90','SK','USD']], [['Packeta','4.90','']], [['Packeta','4.90'],['Packeta','0.00']], [['Packeta','4.90','SK','EUR',true]]]) {
    assert.deepEqual(visible(data), fallback);
  }
});
test('foreign destinations ignored, duplicates consistent and no false free', () => {
  assert.deepEqual(visible([['Packeta','0','CZ'],geis,geis,pickup]), [[geis[0],'24,90 €'], [pickup[0],'zadarmo']]);
});
