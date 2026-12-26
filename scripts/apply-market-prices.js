'use strict';
// Ostrý zápis pravidla cien podľa trhu do output/<dodávateľ>.xml (volá finalize-feed).
// Bez data/market-rule.json "enabled": true nerobí nič. Stav (naposledy použitá cena a deň zmeny)
// je v data/market-state/<dodávateľ>.json a commituje ho workflow ako súčasť výstupu.
// Usage: node scripts/apply-market-prices.js --xml=output/kb.xml [--nasucho]
const fs = require('fs');
const path = require('path');
const L = require('./market-price-lib');

const arg = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').slice(n.length + 3);
const XML = arg('xml'); const NASUCHO = process.argv.includes('--nasucho');
if (!XML) { console.error('Chýba --xml'); process.exit(1); }
if (!L.RULE.enabled) { console.log('Pravidlo cien podľa trhu je vypnuté (data/market-rule.json).'); process.exit(0); }
const BENCH = path.join(L.ROOT, 'data', 'market-benchmark.csv');
// Stav je zvlášť pre každý feed, aby súbežné syncy dodávateľov nemali konflikty pri commite.
const STATE = path.join(L.ROOT, 'data', 'market-state', `${path.basename(XML, '.xml')}.json`);
const bench = L.loadBench(BENCH);
const allow = L.loadList(path.join(L.ROOT, 'data', 'market-raise-allowlist.csv'));
const locks = L.loadLocks();
let state = {}; try { state = JSON.parse(fs.readFileSync(STATE, 'utf-8')); } catch (e) {}
const today = new Date().toISOString().slice(0, 10);
const daysAgo = (d) => (Date.parse(today) - Date.parse(d)) / 864e5;

const xml = fs.readFileSync(XML, 'utf-8'); const cnt = { zniz: 0, zvys: 0, drzi: 0 };
const out = xml.replace(/<SHOPITEM>([\s\S]*?)<\/SHOPITEM>/g, (whole, body) => {
  const code = L.tag(body, 'CODE'); const ean = L.tag(body, 'EAN');
  if (!code || (ean && locks[ean])) return whole;
  if (/<ACTION_PRICE>/.test(body) || /<STANDARD_PRICE>/.test(body)) return whole; // akcia/výpredaj sa nemení
  const key = L.keys(code).find((k) => bench.has(k)); if (!key) return whole;
  const base = L.num(L.tag(body, 'PRICE_VAT')); const s = state[key];
  let cur = base;
  if (s && Number.isFinite(s.price)) {
    // zmenu toho istého produktu najskôr po minDays dňoch: do tej doby ostáva naposledy použitá cena
    if (daysAgo(s.date) < L.P.minDays) { cur = s.price; if (Math.abs(cur - base) < 0.005) return whole; return replace(whole, cur); }
    cur = s.price;
  }
  const d = L.decide(cur, bench.get(key), L.num(L.tag(body, 'PURCHASE_PRICE')), L.num(L.tag(body, 'PURCHASE_VAT')),
    !L.P.raiseOnlyAllowlist || (allow && allow.has(key)));
  if (d.action !== 'ZNÍŽIŤ' && d.action !== 'ZVÝŠIŤ') {
    if (s && Math.abs(cur - base) > 0.005) { cnt.drzi++; return replace(whole, cur); }
    return whole;
  }
  state[key] = { price: d.next, date: today };
  d.action === 'ZNÍŽIŤ' ? cnt.zniz++ : cnt.zvys++;
  return replace(whole, d.next);
});
function replace(whole, price) { return whole.replace(/<PRICE_VAT>.*?<\/PRICE_VAT>/, `<PRICE_VAT>${price.toFixed(2)}</PRICE_VAT>`); }
console.log(`${XML}: znížené ${cnt.zniz}, zvýšené ${cnt.zvys}, držané podľa stavu ${cnt.drzi}${NASUCHO ? ' (nasucho, nezapísané)' : ''}`);
if (!NASUCHO) { fs.writeFileSync(XML, out); fs.mkdirSync(path.dirname(STATE), { recursive: true }); fs.writeFileSync(STATE, JSON.stringify(state)); }
