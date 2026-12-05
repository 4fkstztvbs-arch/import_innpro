'use strict';
// Google Merchant: od 31. 1. 2027 min. 500x500 px. Basys (Magento) posiela v feede náhľady 265x265
// (.../media/catalog/product/cache/N/<typ>/265x/<hash>/a/b/subor.png). Originál je bez časti cache/...
// Zoznam: data/basys-image-upgrades.json, kľúč = CODE, hodnota = zoznam originálnych URL; prvá = fotka s menšou stranou >= 500.
// Pre kódy v zozname: všetky basys.sk cache URL sa zmenia na originály a prvá fotka sa presunie na prvé miesto.
// Použitie: node scripts/apply-image-upgrades.js --supplier=basys [--xml=output/basys.xml]
const fs = require('fs');
const path = require('path');
const DATA = path.join(__dirname, '..', 'data', 'basys-image-upgrades.json');

const CACHE_RE = /^(https:\/\/www\.basys\.sk\/media\/catalog\/product)\/cache\/[^/]+\/[^/]+\/(?:\d+x\d*\/)?[0-9a-f]{32}\/(.+)$/;
function toOriginal(url) { const m = url.match(CACHE_RE); return m ? `${m[1]}/${m[2]}` : url; }
const textOf = (l) => l.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
const base = (u) => u.split('/').pop();

function applyUpgrades(xml, upgrades) {
  const stats = { upgraded: 0, unchanged: 0, missing: [] };
  const seen = new Set();
  const out = xml.replace(/<SHOPITEM>[\s\S]*?<\/SHOPITEM>/g, (item) => {
    const code = item.match(/<CODE>([^<]*)<\/CODE>/)?.[1];
    const rule = code && upgrades[code];
    if (!rule || !rule.length) return item;
    seen.add(code);
    return item.replace(/<IMAGES>([\s\S]*?)<\/IMAGES>/, (block, inner) => {
      let lines = inner.match(/<IMAGE(?:\s[^>]*)?>[^<]*<\/IMAGE>/g) || [];
      lines = lines.map((l) => l.replace(/>([^<]*)<\/IMAGE>/, (_, u) => `>${toOriginal(u.trim().replace(/&amp;/g, '&')).replace(/&/g, '&amp;')}</IMAGE>`));
      const primary = base(rule[0]);
      const idx = lines.findIndex((l) => base(textOf(l)) === primary);
      if (idx < 0) { stats.missing.push(code); return block; }
      const ordered = [lines[idx], ...lines.filter((_, i) => i !== idx)]
        .map((l, i) => l.replace(/( - obrázok )\d+(")/, `$1${i + 1}$2`));
      const res = '<IMAGES>\n' + ordered.map((l) => '  ' + l).join('\n') + '\n</IMAGES>';
      if (res === block) { stats.unchanged++; return block; }
      stats.upgraded++; return res;
    });
  });
  for (const c of Object.keys(upgrades)) if (!c.startsWith('_') && !seen.has(c)) stats.missing.push(c);
  return { xml: out, stats };
}

function main() {
  const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
  const supplier = arg('supplier');
  if (supplier !== 'basys') { console.log('Image upgrades: len pre basys, preskakujem'); return; }
  const xmlPath = arg('xml') || path.join(__dirname, '..', 'output', `${supplier}.xml`);
  if (!fs.existsSync(DATA) || !fs.existsSync(xmlPath)) { console.log('Image upgrades: nič na úpravu'); return; }
  const upgrades = JSON.parse(fs.readFileSync(DATA, 'utf-8'));
  const { xml, stats } = applyUpgrades(fs.readFileSync(xmlPath, 'utf-8'), upgrades);
  if (stats.upgraded) fs.writeFileSync(xmlPath, xml, 'utf-8');
  console.log(`Image upgrades (basys): upravených ${stats.upgraded}, už v poriadku ${stats.unchanged}, nenájdených ${stats.missing.length}`);
}
if (require.main === module) main();
module.exports = { applyUpgrades, toOriginal };
