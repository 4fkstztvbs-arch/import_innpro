const test = require('node:test');
const assert = require('node:assert');
const P = require('../lib/preklad-popisov');

const mem = new Map();
const lookup = P.makeLookup(mem);

test('rozloženie a zloženie bez prekladu nezmení HTML', () => {
  const h = '<h2>A &amp; B Čistič</h2><p><br />Text <strong>tučný</strong>&nbsp;koniec</p><script>var a="<p>nebo</p>";</script><p>x < 5</p>';
  assert.equal(P.split(h).map((p) => (p.raw !== undefined ? p.raw : p.src)).join(''), h);
});
test('slovník prekladá názvy, hodnoty a zachová veľkosť písma', () => {
  const r = P.translateHtml('<li><strong>Barva světla:</strong> teplá bílá</li><li>TECHNICKÉ SPECIFIKACE:</li><li>dálkový ovladač: ne</li><td>Hmotnost</td>', lookup);
  assert.match(r.html, /<li>TECHNICKÉ ŠPECIFIKÁCIE:<\/li><li>diaľkový ovládač: nie<\/li><td>Hmotnosť<\/td>/);
});
test('veta z pamäte sa vloží aj so značkami', () => {
  const [u] = P.split('<p>Svítilna <b>EMOS</b> je lehká &amp; odolná.</p>').filter((p) => p.text);
  mem.set(P.keyOf(u.text), 'Svietidlo ⟦1⟧EMOS⟦2⟧ je ľahké & odolné.');
  assert.equal(P.translateHtml('<p>Svítilna <b>EMOS</b> je lehká &amp; odolná.</p>', lookup).html, '<p>Svietidlo <b>EMOS</b> je ľahké &amp; odolné.</p>');
});
test('bez prekladu ostane pôvodný text a blok sa nahlási', () => {
  const r = P.translateHtml('<p>Tohle ještě nikdo nepřeložil.</p>', lookup);
  assert.equal(r.missing.length, 1);
  assert.match(r.html, /nepřeložil/);
});
test('slovenský blok sa neprekladá', () => {
  assert.ok(P.isSlovak('Ďalšie produkty nájdete v kategórii'));
  assert.ok(!P.isSlovak('Sada nebo jednotlivě, díky tomu'));
});
test('záruka je vždy 24 mesiacov', () => {
  for (const h of ['Záruční doba: 2 roky', '<td>Záruka</td><td>5 let</td>', 'Záruka 12 měsíců', '<strong>Záruční doba:</strong> 3 roky'])
    assert.match(P.unifyWarranty(h), /24 měsíců/);
  assert.equal(P.unifyWarranty('Životnost baterie 5 let'), 'Životnost baterie 5 let');
});
test('kontrola zachytí češtinu, čísla, značky a kódy', () => {
  assert.deepEqual(P.check('Příkon 5 W, model AB-12', 'Príkon 5 W, model AB-12'), []);
  assert.ok(P.check('Příkon 5 W', 'Príkon 6 W').includes('čísla'));
  assert.ok(P.check('Lampa ⟦1⟧x⟦2⟧', 'Lampa x').includes('značky HTML'));
  assert.ok(P.check('Sada', 'Súprava, kterou').includes('české slovo'));
  assert.ok(P.check('Model AB-12', 'Model A-B12').some((e) => e.startsWith('kód')));
});
test('odpoveď modelu: dobré bloky do pamäte, zlé a chýbajúce sa zamietnu', () => {
  const { accept, chunk } = require('../preklad-popisov');
  const m = new Map();
  const src = ['Kryt 5 mm', 'Barevná lampa', 'Třetí'];
  const msg = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ bloky: [{ i: 0, t: 'Kryt 5 mm' }, { i: 1, t: 'Barevná řada' }] }) }] };
  assert.equal(accept(src, msg, m).length, 2);
  assert.equal(m.size, 1);
  assert.equal(accept(src, { ...msg, stop_reason: 'max_tokens' }, new Map()).length, 3);
  assert.deepEqual(chunk(['aaa', 'bbb', 'c'], 4), [['aaa'], ['bbb', 'c']]);
});
test('„v balení“ prejde, české „balení“ nie', () => {
  assert.deepEqual(P.check('Vše v jednom balení', 'Všetko v jednom balení'), []);
  assert.deepEqual(P.check('Vysoká bezpečnost při použití', 'Vysoká bezpečnosť pri použití'), []);
  assert.ok(P.check('Obsah balení', 'Obsah balení').includes('české slovo'));
  assert.ok(P.check('Snadné použití', 'Ľahké použití').includes('české slovo'));
});
test('polish opraví predložky a české „i“', () => {
  assert.equal(P.polish('ovládač s vstavaným mikrofónom, z Slovenska, v viacerých, k káblu'), 'ovládač so vstavaným mikrofónom, zo Slovenska, vo viacerých, ku káblu');
  assert.equal(P.polish('nabitie za 5 s snímania'), 'nabitie za 5 s snímania');
  assert.equal(P.polish('doma i vonku, Core i 5'), 'doma aj vonku, Core i 5');
  assert.equal(P.polish('2,4 GHz i 5 GHz'), '2,4 GHz aj 5 GHz');
  assert.equal(P.polish('s ⟦1⟧senzorom⟦2⟧'), 'so ⟦1⟧senzorom⟦2⟧');
});
test('český popisok obrázka nahradí názov výrobku', () => {
  const { tidyAttributes } = require('../preklad-popisov');
  assert.equal(tidyAttributes('<img alt="Přehled funkcí" src="a.jpg">', 'Termostat 5"'), '<img alt="Termostat 5&quot;" src="a.jpg">');
  assert.equal(tidyAttributes('<img alt="AB 740" src="a.jpg">', 'X'), '<img alt="AB 740" src="a.jpg">');
});
test('kontrola prijme 12 V za 12V a tretie strany slovom', () => {
  assert.deepEqual(P.check('Napájení 12V', 'Napájanie 12 V'), []);
  assert.deepEqual(P.check('Rozsah 250-260V', 'Rozsah 250–260 V'), []);
  assert.deepEqual(P.check('Aplikace 3 stran', 'Aplikácie tretích strán'), []);
  assert.ok(P.check('Napájení 12V', 'Napájanie 24 V').length);
});
test('ponuka splátok a odkazy do e-shopu dodávateľa sa vynechajú, návod PDF ostane', () => {
  const { dropSupplierOffers } = require('../preklad-popisov');
  const h = '<p>Panel <a href="https://www.atoselektro.cz/panel/">typ X</a>.</p><h2>Nákup na splátky</h2><p>Splátková kalkulačka</p><hr /><p><a href="https://www.atoselektro.cz/navod.pdf">Návod</a></p>';
  const out = dropSupplierOffers(h);
  assert.doesNotMatch(out, /splátk|atoselektro\.cz\/panel/i);
  assert.match(out, /typ X/);
  assert.match(out, /navod\.pdf/);
});
test('nové české popisy: vybavené a slovenské sa nevypíšu', () => {
  const { newCzech } = require('../preklad-popisov');
  const feeds = new Map([['A', '<p>Dálkový ovládač je lehký, vhodný pro děti</p>'], ['B', '<p>Vhodné pre deti</p>'], ['C', '<p>Pro děti</p>']]);
  assert.deepEqual(newCzech(feeds, new Set(['C'])), ['A']);
});
