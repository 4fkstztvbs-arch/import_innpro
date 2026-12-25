'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { decide } = require('../market-price-lib');

test('zníženie nejde pod podlahu (nákupná s DPH + prirážka)', () => {
  const d = decide(100, 80, 60, 23, false); // podlaha >= 60*1.23*1.05 = 77.5
  assert.strictEqual(d.action, 'ZNÍŽIŤ');
  assert.ok(d.next >= 60 * 1.23 * 1.05 - 0.01);
  assert.ok(d.next >= 95 - 0.01); // max 5 % za deň
});
test('bez nákupnej ceny sa vynechá', () => {
  assert.strictEqual(decide(100, 80, null, 23, true).action, 'VYNECHANÉ');
});
test('zvýšenie len keď je povolené a nie pri podozrivej referencii', () => {
  assert.strictEqual(decide(80, 100, 50, 23, false).action, 'BEZ ZMENY');
  assert.strictEqual(decide(80, 100, 50, 23, true).action, 'ZVÝŠIŤ');
  assert.strictEqual(decide(50, 100, 30, 23, true).action, 'NEISTÉ');
});
test('cena pod minimálnou maržou sa nemení', () => {
  assert.strictEqual(decide(70, 60, 60, 23, true).action, 'POD PODLAHOU');
});
