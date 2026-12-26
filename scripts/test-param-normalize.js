const test = require('node:test');
const assert = require('assert');
const { normalizeName, normalizeValue, normalizeParams } = require('./lib/param-normalize');
const { normalizeItem } = require('./normalize-feed-params');

test('názvy sa zjednotia po slovensky', () => {
  assert.strictEqual(normalizeName('Barva'), 'Farba');
  assert.strictEqual(normalizeName('Hmotnost'), 'Hmotnosť');
  assert.strictEqual(normalizeName('Krytí [IP kód]'), 'Stupeň krytia (IP)');
  assert.strictEqual(normalizeName('Registrace - Sleva'), '');
  assert.strictEqual(normalizeName('barva světla'), 'Farba svetla');
});
test('hodnoty áno/nie a farby', () => {
  assert.strictEqual(normalizeValue('X', 'ano'), 'Áno');
  assert.strictEqual(normalizeValue('X', 'ne'), 'Nie');
  assert.strictEqual(normalizeValue('Farba', 'černo-zelená'), 'čierno-zelená');
  assert.strictEqual(normalizeValue('Farba', 'bílá'), 'biela');
  assert.strictEqual(normalizeValue('Farba', 'czarny'), 'čierna');
});
test('duplicity po zjednotení vyhráva prvý výskyt', () => {
  const r = normalizeParams([{ name: 'Barva', values: ['černá'] }, { name: 'Farba', values: ['biela'] }]);
  assert.deepStrictEqual(r, [{ name: 'Farba', values: ['čierna'] }]);
});
test('prepíše blok vo feede', () => {
  const it = '<SHOPITEM><TEXT_PROPERTIES>\n  <TEXT_PROPERTY>\n    <NAME><![CDATA[Barva]]></NAME>\n    <VALUE><![CDATA[bílá]]></VALUE>\n  </TEXT_PROPERTY>\n</TEXT_PROPERTIES></SHOPITEM>';
  const out = normalizeItem(it, { before: 0, after: 0 });
  assert.ok(out.includes('<![CDATA[Farba]]>') && out.includes('<![CDATA[biela]]>'));
});

test('farby sa píšu malými písmenami', () => {
  assert.strictEqual(normalizeValue('Farba', 'Biela'), 'biela');
  assert.strictEqual(normalizeValue('Farba', 'RGBW'), 'RGBW');
});

test('Pro v názve modelu sa neprekladá, predložka áno', () => {
  assert.strictEqual(normalizeValue('Kompatibilita', 'iPhone 15 Pro Max'), 'iPhone 15 Pro Max');
  assert.strictEqual(normalizeValue('Značka', 'Bose Pro'), 'Bose Pro');
  assert.strictEqual(normalizeValue('Použitie', 'Pro děti'), 'Pre děti');
  assert.strictEqual(normalizeValue('Použitie', 'kryt pro telefon'), 'kryt pre telefon');
});

test('poľské názvy a hodnoty sa preložia, interné sa vynechajú', () => {
  assert.deepStrictEqual(normalizeParams([{ name: 'Moc zasilacza', values: ['Sieciowe'] }, { name: 'Pobierz instrukcję', values: ['https://x'] }, { name: 'Druh', values: ['Przewodnictwo_kostne'] }]),
    [{ name: 'Typ napájania', values: ['Sieťové'] }, { name: 'Druh', values: ['Kostné vedenie'] }]);
});

test('zástupné texty dodávateľov sa do feedu nedostanú', () => {
  const out = normalizeItem('<SHOPITEM><SHORT_DESCRIPTION>brak_long_desc</SHORT_DESCRIPTION><DESCRIPTION><div class="long_desc">\nbrak_long_desc\n</div><p>Text</p></DESCRIPTION></SHOPITEM>', { before: 0, after: 0 });
  assert.strictEqual(out, '<SHOPITEM><SHORT_DESCRIPTION></SHORT_DESCRIPTION><DESCRIPTION><p>Text</p></DESCRIPTION></SHOPITEM>');
});

test('celé české názvy a hodnoty sa nahradia prekladom, NO/NC ostáva', () => {
  assert.strictEqual(normalizeName('Bezdrátová síť'), 'Bezdrôtová sieť');
  assert.strictEqual(normalizeValue('Umiestnenie', 'Střední Afrika'), 'Stredná Afrika');
  assert.strictEqual(normalizeValue('Kontakt', '1× NO/NC'), '1× NO/NC');
});
