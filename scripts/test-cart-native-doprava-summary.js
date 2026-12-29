/* Regression for truthful pre-checkout cart shipping summary. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = process.env.PS_CART_TEST_SOURCE || fs.readFileSync(path.join(__dirname, '../assets/ux/premiumstore-bundle-20261009.js'), 'utf8');
new vm.Script(source);
const start = source.indexOf("    if (x && !$('.d7p-doruc', x)) {");
const end = source.indexOf("    text($('.summary .price-label.price-primary')", start);
assert.ok(start >= 0 && end > start, 'cart shipping display block exists');
const run = vm.runInNewContext('function addPanel(x){'+source.slice(start,end)+'}; addPanel;', {
  $: (sel,x) => x.children.length ? x.children[0] : null,
  uzol: html => html
});
function panel() { return {children:[], appendChild(x) { this.children.push(x); }}; }
test('neutral cart summary directs customers to actual options next step, no invented rates or eligibility', () => {
  const x = panel();
  run(x);
  assert.equal(x.children.length, 1);
  assert.match(x.children[0], /Možnosti doručenia/);
  assert.match(x.children[0], /obsah vášho košíka/);
  assert.match(x.children[0], /Doprava a platba/);
  assert.match(x.children[0], /podľa tovaru a množstva/);
  assert.doesNotMatch(x.children[0], /€|zadarmo|Packeta|SPS|GEIS|AlzaBox|Slovenská pošta|3 až 5/i);
});
test('repeated cart mutations do not append duplicate panels', () => {
  const x = panel();
  run(x); run(x);
  assert.equal(x.children.length, 1);
});
test('missing cart extras do not cause panel mutation', () => { assert.doesNotThrow(() => run(null)); });
