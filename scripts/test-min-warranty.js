const test = require('node:test');
const assert = require('node:assert');
const { normalizeItem } = require('./normalize-feed-params');
const { fixWarrantyInCache } = require('./lib/min-warranty');

const item = (warranty, name, value) => `<SHOPITEM><WARRANTY>${warranty}</WARRANTY><TEXT_PROPERTIES><TEXT_PROPERTY><NAME><![CDATA[${name}]]></NAME><VALUE><![CDATA[${value}]]></VALUE></TEXT_PROPERTY></TEXT_PROPERTIES></SHOPITEM>`;
const run = (...a) => normalizeItem(item(...a), { before: 0, after: 0 });

test('kratšia záruka sa zdvihne na 24 mesiacov', () => {
  for (const [w, n, v] of [['12', 'Záruka', '12 mesiacov'], ['0', 'Záruka', '3 mesiacov'], ['6', 'Záručná lehota', '1 rok / roky']]) {
    const out = run(w, n, v);
    assert.match(out, /<WARRANTY>24<\/WARRANTY>/);
    assert.match(out, /CDATA\[24 mesiacov\]/);
  }
});

test('24 mesiacov a dlhšia záruka ostáva', () => {
  for (const [w, v] of [['24', '24 mesiacov'], ['36', '3 roky'], ['60', '60 mesiacov']]) {
    const out = run(w, 'Záruka', v);
    assert.ok(out.includes(`<WARRANTY>${w}</WARRANTY>`));
    assert.ok(out.includes(`CDATA[${v}]`));
  }
});

test('iné parametre s mesiacmi sa nemenia', () => {
  assert.ok(run('24', 'Odporúčaný vek', '12 mesiacov').includes('CDATA[12 mesiacov]'));
});

test('uložené položky výpredaja majú aspoň 24 mesiacov', () => {
  const cache = fixWarrantyInCache({
    A: { sourceFile: 'innpro.xml', block: '<SHOPITEM><WARRANTY>12</WARRANTY></SHOPITEM>' },
    B: { sourceFile: 'penta.xml', block: '<SHOPITEM><WARRANTY>60</WARRANTY></SHOPITEM>' },
  });
  assert.match(cache.A.block, /<WARRANTY>24</);
  assert.match(cache.B.block, /<WARRANTY>60</);
});
