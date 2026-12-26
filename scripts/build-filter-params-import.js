// Zostaví CSV pre Shoptet import "Parametre na filtrovanie" (stĺpce filteringProperty:Názov) z výstupných feedov.
// Konfigurácia: data/filter-params/filters.json (kategória -> { názov parametra vo feede: názov filtra v Shoptete }).
// FILTERS_CONFIG=data/filter-params/filters-all.json prepne na úplný zoznam kategórií.
// Usage: node scripts/build-filter-params-import.js [out.csv]
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const cfgFile = process.env.FILTERS_CONFIG || 'data/filter-params/filters.json';
const cfg = JSON.parse(fs.readFileSync(path.join(root, cfgFile), 'utf8'));
const unwrap = (s) => { const m = s.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/); return m ? m[1] : s; };
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
// Do filtra nepatria dlhá voľná veta ani "neuvedené": zákazník by videl nepoužiteľné hodnoty.
const usable = (v) => v.length <= 30 && !/neuv[aáe]d|nezad[aá]n|neuveden/i.test(v);
// Atos a Basys kódy so medzerou Shoptet zachováva (AT_MS-WT 235S); ostatní dodávatelia medzeru menia na _.
const shoptetCode = (prefix, code) => prefix + ((prefix === 'AT_' || prefix === 'BAS_') ? code.trim() : code.trim().replace(/\s+/g, '_'));

const { hodnotaFiltra, bezDiakritiky } = require('./lib/filter-values');
const { normalizeName } = require('./lib/param-normalize');
const { pravidla } = require('../data/filter-params/odvodene.js');
const rows = [];
for (const [supplier, prefix] of Object.entries(cfg.prefixy)) {
  const file = path.join(root, 'output', `${supplier}.xml`);
  if (!fs.existsSync(file)) continue;
  const xml = fs.readFileSync(file, 'utf8');
  for (const it of xml.match(/<SHOPITEM>[\s\S]*?<\/SHOPITEM>/g) || []) {
    const text = (tag) => unwrap(((it.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) || [, ''])[1]).trim());
    const code = text('CODE');
    if (!code) continue;
    const cats = [...it.matchAll(/<CATEGORY>([\s\S]*?)<\/CATEGORY>/g)].map((m) => unwrap(m[1].trim()));
    const params = {};
    for (const p of it.matchAll(/<(?:TEXT_PROPERTY|INFORMATION_PARAMETER)>([\s\S]*?)<\/(?:TEXT_PROPERTY|INFORMATION_PARAMETER)>/g)) {
      const name = unwrap((p[1].match(/<NAME>([\s\S]*?)<\/NAME>/) || [, ''])[1].trim());
      const vals = [...p[1].matchAll(/<VALUE>([\s\S]*?)<\/VALUE>/g)].map((m) => unwrap(m[1].trim())).filter(Boolean);
      if (name && vals.length && !params[name]) params[name] = vals[0];
    }
    const row = {};
    for (const k of cfg.kategorie) {
      if (!cats.includes(k.kategoria)) continue;
      for (const [feedName, filterName] of Object.entries(k.filtre)) {
        const hodnota = params[feedName] || params[normalizeName(feedName)];
        const v = hodnota && usable(hodnota) ? hodnotaFiltra(filterName, hodnota) : '';
        if (v) row[filterName] = v;
      }
    }
    // Pravidlá odvodené z názvu a popisu: dopĺňajú, čo dodávateľ neposlal ako parameter.
    const n = bezDiakritiky(text('NAME'));
    const kontext = { n, t: `${n} ${bezDiakritiky(text('SHORT_DESCRIPTION').replace(/<[^>]+>|&\w+;/g, ' ')).replace(/\s+/g, ' ')}`, p: params };
    for (const r of pravidla) {
      if (!cats.some((c) => r.kategorie.includes(c.split(' > ').pop()))) continue;
      for (const [filterName, fn] of Object.entries(r.filtre)) { const v = fn(kontext); if (v) row[filterName] = v; }
    }
    if (Object.keys(row).length) rows.push({ code: shoptetCode(prefix, code), cats, row });
  }
}
module.exports = { rows };
if (require.main === module) {
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r.row)))];
  // Shoptet vyžaduje pairCode ako druhý stĺpec (prázdny pri produktoch bez variantov).
  const lines = [['code', 'pairCode', ...columns.map((c) => `filteringProperty:${c}`)].map(csv).join(';')];
  for (const r of rows) lines.push([csv(r.code), csv(''), ...columns.map((c) => csv(r.row[c] || ''))].join(';'));
  const out = process.argv[2] || 'filter-params-import.csv';
  fs.writeFileSync(out, '\ufeff' + lines.join('\n') + '\n');
  console.log(`Riadkov: ${rows.length}, stĺpce: ${columns.join(', ')} -> ${out}`);
}
