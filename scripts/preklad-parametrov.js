// České názvy a hodnoty parametrov vo feedoch: výpis nepreložených a doplnenie prekladov do data/preklady/parametre.json.
// Usage:
//   node scripts/preklad-parametrov.js vypis            -> JSON [{ "druh": "nazov|hodnota", "parameter", "text" }]
//   node scripts/preklad-parametrov.js pridaj subor.json -> rovnaký zoznam s doplneným poľom "preklad"
const fs = require('fs');
const path = require('path');
const { phraseKey } = require('./lib/param-normalize');

const ROOT = path.join(__dirname, '..');
const DICT = path.join(ROOT, 'data', 'preklady', 'parametre.json');
const FEEDS = ['atos', 'kb', 'innpro', 'penta', 'solight', 'basys', 'monacor'];
const CZECH = /[ěřů]|(?<!\p{L})(?:jsou|není|nebo|také|při|pouze|včetně|délka|kůže|barva|zajišťuje|díky|napájení|nabíjení|připojení|zařízení|provedení|velikost|životnost|hmotnost|napětí|ovládání|osvětlení|měření)(?!\p{L})/iu;
const unwrap = (s) => s.trim().replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1').trim();

function findCzech(xml) {
  const found = new Map();
  const add = (druh, parameter, text) => {
    if (CZECH.test(text)) found.set(druh + phraseKey(text), druh === 'nazov' ? { druh, text } : { druh, parameter, text });
  };
  for (const [, , nm, rest] of xml.matchAll(/<(TEXT_PROPERTY|INFORMATION_PARAMETER)>\s*<NAME>([\s\S]*?)<\/NAME>([\s\S]*?)<\/\1>/g)) {
    const name = unwrap(nm);
    add('nazov', '', name);
    for (const [, v] of rest.matchAll(/<VALUE>([\s\S]*?)<\/VALUE>/g)) add('hodnota', name, unwrap(v));
  }
  return [...found.values()];
}

const digits = (s) => (s.match(/\d+/g) || []).sort().join(' ');
// Vráti zoznam odmietnutých položiek; ostatné zapíše do slovníka.
function addTranslations(dict, rows) {
  const bad = [];
  for (const r of rows) {
    const t = String(r.preklad || '').trim();
    if (!t || CZECH.test(t) || digits(t) !== digits(r.text)) { bad.push(r); continue; }
    (r.druh === 'nazov' ? dict.nazvy : dict.hodnoty)[phraseKey(r.text)] = t;
  }
  return bad;
}

if (require.main === module) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd === 'vypis') {
    const xml = FEEDS.map((f) => path.join(ROOT, 'output', `${f}.xml`)).filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    console.log(JSON.stringify(findCzech(xml), null, 1));
  } else if (cmd === 'pridaj' && file) {
    const dict = JSON.parse(fs.readFileSync(DICT, 'utf8'));
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    const bad = addTranslations(dict, rows);
    const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
    fs.writeFileSync(DICT, JSON.stringify({ nazvy: sorted(dict.nazvy), hodnoty: sorted(dict.hodnoty) }, null, 1) + '\n');
    console.log(`Pridané: ${rows.length - bad.length}, odmietnuté: ${bad.length}`);
    bad.forEach((r) => console.log(`  ${r.text} => ${r.preklad || ''}`));
  } else {
    console.error('Usage: node scripts/preklad-parametrov.js vypis | pridaj subor.json');
    process.exit(1);
  }
}
module.exports = { findCzech, addTranslations };
