'use strict';
const assert = require('assert');
const { applyUpgrades, applyPrepend, toOriginal } = require('../apply-image-upgrades');
const c = 'https://www.basys.sk/media/catalog/product/cache/4/small_image/265x/9df78eab33525d08d6e5fb8d27136e95/';
assert.strictEqual(toOriginal(c + 'b/e/x.png'), 'https://www.basys.sk/media/catalog/product/b/e/x.png');
assert.strictEqual(toOriginal('https://cloud.basys.cz/a.jpg'), 'https://cloud.basys.cz/a.jpg');
const xml = `<SHOP><SHOPITEM><CODE>A1</CODE><IMAGES>
  <IMAGE description="T - obrázok 1">${c}b/e/wide.png</IMAGE>
  <IMAGE description="T - obrázok 2">${c}b/e/big.png</IMAGE>
</IMAGES></SHOPITEM></SHOP>`;
const r = applyUpgrades(xml, { A1: ['https://www.basys.sk/media/catalog/product/b/e/big.png'] });
assert.strictEqual(r.stats.upgraded, 1);
assert.ok(r.xml.indexOf('big.png') < r.xml.indexOf('wide.png'));
assert.ok(!r.xml.includes('/cache/'));
assert.ok(r.xml.includes('obrázok 1">https://www.basys.sk/media/catalog/product/b/e/big.png'));
assert.strictEqual(applyUpgrades(r.xml, { A1: ['https://www.basys.sk/media/catalog/product/b/e/big.png'] }).stats.unchanged, 1);
const mx = `<SHOP><SHOPITEM><CODE>AH-63/SW</CODE><IMAGES>
  <IMAGE description="M AH - obrázok 1">https://pulsepro.audio/uploads/resizedImages/normal_5a5e_C333030AI.jpg</IMAGE>
  <IMAGE description="M AH - obrázok 2">https://pulsepro.audio/uploads/resizedImages/normal_5cda_C333030Z.jpg</IMAGE>
</IMAGES></SHOPITEM></SHOP>`;
const o = 'https://www.monacor-webshop.com/media/JPG/1024/C/C3/C333030Z.jpg';
const rp = applyPrepend(mx, { 'AH-63_SW': [o] });
assert.strictEqual(rp.stats.upgraded, 1);
assert.ok(rp.xml.includes(`obrázok 1">${o}`));
assert.ok(!rp.xml.includes('C333030Z.jpg</IMAGE>\n  <IMAGE') || rp.xml.split('C333030Z').length === 2);
assert.ok(rp.xml.includes('obrázok 2">https://pulsepro.audio/uploads/resizedImages/normal_5a5e_C333030AI.jpg'));
assert.strictEqual(applyPrepend(rp.xml, { 'AH-63_SW': [o] }).stats.unchanged, 1);
console.log('apply-image-upgrades: OK');
