#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const js = fs.readFileSync(path.join(__dirname, '../assets/ux/dizajn-2027/dizajn.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../assets/ux/dizajn-2027/dizajn.css'), 'utf8');
const start = js.indexOf('  function prazdnyKosik() {');
const end = js.indexOf('  function nenajdene()', start);
assert.ok(start >= 0 && end > start);
new vm.Script(js);
const fn = js.slice(start, end);
function element(classes = []) {
  const values = new Set(classes);
  return {
    children: [], parentNode: null,
    classList: {
      add: x => values.add(x), remove: x => values.delete(x), contains: x => values.has(x)
    },
    appendChild(n) { this.children.push(n); n.parentNode=this; return n; }
  };
}
function wrapper(empty) {
  const w = element(['cart-wrapper']);
  w.cart = empty ? w.appendChild(element(['cart-empty'])) : null;
  if (empty) w.native = w.cart.appendChild(element(['native-heading']));
  return w;
}
function fixture(initiallyEmpty) {
  let current = initiallyEmpty === null ? null : wrapper(initiallyEmpty);
  let throwRender = false, rendered = 0, logged = 0;
  const events = new Map();
  const context = {
    $: (q, root) => {
      if (q === '#cart-wrapper') return current;
      if (q === '.cart-empty') return root.cart;
      if (q === '.d7-prazdno') return root.children.find(n => n.classList.contains('d7-prazdno')) || null;
      throw new Error('Unsupported selector: '+q);
    },
    rozcestnik: () => { if (throwRender) throw Error('fixture renderer failure'); rendered++; return element(['d7-prazdno']); },
    document: { addEventListener(event, callback) { events.set(event, callback); } },
    console: {error() { logged++; }},
    window: {console: true}
  };
  vm.createContext(context);
  vm.runInContext(fn + '\nprazdnyKosik();', context);
  return {
    current: () => current, replace(empty) { current = wrapper(empty); },
    event() { events.get('ShoptetDOMCartContentLoaded')?.(); },
    fail(value) { throwRender = value; }, rendered: () => rendered, logged: () => logged
  };
}
function custom(w) { return w.cart.children.filter(n => n.classList.contains('d7-prazdno')); }
function active(w) { return w.cart.classList.contains('d7-prazdno-hotovo'); }
let f = fixture(true);
assert.equal(custom(f.current()).length,1); assert.ok(active(f.current()));
f.event(); f.event(); assert.equal(f.rendered(),1); assert.equal(custom(f.current()).length,1);
console.log('PASS initial empty + idempotent native events');
f = fixture(false); assert.equal(f.rendered(),0);
f.replace(true); f.event(); assert.equal(custom(f.current()).length,1); assert.ok(active(f.current()));
console.log('PASS populated cart replaced by empty wrapper via native event');
f.replace(false); f.event(); assert.equal(f.rendered(),1);
f.replace(true); f.event(); assert.equal(f.rendered(),2); assert.equal(custom(f.current()).length,1);
console.log('PASS repeated populated/empty AJAX replacement');
f = fixture(null); f.replace(true); f.event(); assert.equal(custom(f.current()).length,1); assert.ok(active(f.current()));
console.log('PASS initially missing wrapper then native AJAX load');
f = fixture(false); f.replace(true); f.fail(true); f.event(); assert.equal(custom(f.current()).length,0); assert.equal(active(f.current()),false); assert.equal(f.logged(),1);
assert.ok(f.current().cart.children.includes(f.current().native)); f.fail(false); f.event(); assert.equal(custom(f.current()).length,1); assert.ok(active(f.current()));
console.log('PASS failure leaves native content untouched and permits later recovery');
f.current().cart.children.splice(1,1); f.fail(true); f.event(); assert.equal(active(f.current()),false); assert.equal(custom(f.current()).length,0); assert.ok(f.current().cart.children.includes(f.current().native));
console.log('PASS prior enhanced wrapper becomes fail-open if custom disappears');
assert.ok(css.includes('html.d27 .cart-empty.d7-prazdno-hotovo>:not(.d7-prazdno){display:none!important}'));
assert.ok(!css.includes('html.d27 .cart-empty>:not(.d7-prazdno){display:none!important}'));
console.log('PASS CSS hide only after successful render and full source syntax');
