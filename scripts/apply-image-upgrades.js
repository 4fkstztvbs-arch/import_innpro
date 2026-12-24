'use strict';
// Google Merchant: od 31. 1. 2027 min. 500x500 px. Basys (Magento) posiela v feede náhľady 265x265
// (.../media/catalog/product/cache/N/<typ>/265x/<hash>/a/b/subor.png). Originál je bez časti cache/...
// Zoznam: data/basys-image-upgrades.json, kľúč = CODE, hodnota = zoznam originálnych URL; prvá = fotka s menšou stranou >= 500.
// Pre kódy v zozname: všetky basys.sk cache URL sa zmenia na originály a prvá fotka sa presunie na prvé miesto.
// Použitie: node scripts/apply-image-upgrades.js --supplier=basys [--xml=output/basys.xml]
const fs = require('fs');
const path = require('path');
const dataPath = (supplier) => path.join(__dirname, '..', 'data', `${supplier}-image-upgrades.json`);

const CACHE_RE = /^(https:\/\/www\.basys\.sk\/media\/catalog\/product)\/cache\/[^/]+\/[^/]+\/(?:\d+x\d*\/)?[0-9a-f]{32}\/(.+)$/;
function toOriginal(url) { const m = url.match(CACHE_RE); return m ? `${m[1]}/${m[2]}` : url; }
const textOf = (l) => l.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
const base = (u) => u.split('/').pop();

const stem = (u) => base(u).replace(/^normal_[0-9a-f]+_/, '').replace(/\.[a-z]+$/i, '').toLowerCase();
const norm = (c) => String(c).replace(/\//g, '_');

// Monacor: pulsepro.audio posiela len 640x480. Oficiálna fotka výrobcu (1024 px) sa dá na 1. miesto,
// rovnaká fotka v malom rozlíšení (rovnaký názov súboru) sa z galérie vyhodí.
function applyPrepend(xml, upgrades) {
  const stats = { upgraded: 0, unchanged: 0, missing: [] };
  const map = {}; for (const [c, v] of Object.entries(upgrades)) if (!c.startsWith('_')) map[norm(c)] = v;
  const seen = new Set();
  const out = xml.replace(/<SHOPITEM>[\s\S]*?<\/SHOPITEM>/g, (item) => {
    const code = item.match(/<CODE>([^<]*)<\/CODE>/)?.[1];
    const rule = code && map[norm(code)];
    if (!rule || !rule.length) return item;
    seen.add(norm(code));
    return item.replace(/<IMAGES>([\s\S]*?)<\/IMAGES>/, (block, inner) => {
      const lines = inner.match(/<IMAGE(?:\s[^>]*)?>[^<]*<\/IMAGE>/g) || [];
      const first = lines[0] || '<IMAGE description="obrázok 1">x</IMAGE>';
      const desc = (first.match(/description="([^"]*)"/)?.[1] || '').replace(/ - obrázok \d+$/, '');
      const url = rule[0].replace(/&/g, '&amp;');
      const rest = lines.filter((l) => stem(textOf(l)) !== stem(rule[0]));
      if (lines[0] && textOf(lines[0]) === rule[0]) { stats.unchanged++; return block; }
      const ordered = [`<IMAGE description="${desc} - obrázok 1">${url}</IMAGE>`, ...rest]
        .map((l, i) => l.replace(/( - obrázok )\d+(")/, `$1${i + 1}$2`));
      stats.upgraded++;
      return '<IMAGES>\n' + ordered.map((l) => '  ' + l).join('\n') + '\n</IMAGES>';
    });
  });
  for (const c of Object.keys(map)) if (!seen.has(c)) stats.missing.push(c);
  return { xml: out, stats };
}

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
  if (!['basys', 'monacor'].includes(supplier)) { console.log(`Image upgrades: pre ${supplier} nič, preskakujem`); return; }
  const DATA = dataPath(supplier);
  const xmlPath = arg('xml') || path.join(__dirname, '..', 'output', `${supplier}.xml`);
  if (!fs.existsSync(DATA) || !fs.existsSync(xmlPath)) { console.log('Image upgrades: nič na úpravu'); return; }
  const upgrades = JSON.parse(fs.readFileSync(DATA, 'utf-8'));
  const { xml, stats } = (supplier === 'monacor' ? applyPrepend : applyUpgrades)(fs.readFileSync(xmlPath, 'utf-8'), upgrades);
  if (stats.upgraded) fs.writeFileSync(xmlPath, xml, 'utf-8');
  console.log(`Image upgrades (${supplier}): upravených ${stats.upgraded}, už v poriadku ${stats.unchanged}, nenájdených ${stats.missing.length}`);
}
if (require.main === module) main();
module.exports = { applyUpgrades, applyPrepend, toOriginal };
