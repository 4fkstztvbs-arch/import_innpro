'use strict';
// Pravidlo cien podľa trhu (Martin 2026-12-25): cena sa približuje štandardnej cene Googlu
// z Merchant Center (data/market-benchmark.csv), nikdy pod podlahu = nákupná cena s DPH + 5 %
// (rovnaká prirážka ako v importoch, scripts/heureka-pricing-policy.json minMarkupPct).
// Produkt bez nákupnej ceny sa vynechá. Zamknuté ceny (data/price-locks.json, kľúč EAN) sa nemenia.
//
// Teraz len výpočet NASUCHO: nič nezapisuje do feedov ani do repozitára.
// Usage: node scripts/market-price-rule.js --out=/mnt/project-files/eshop-agents/metrics/ceny-nasucho [--bench=data/market-benchmark.csv]
// Do verejného repozitára nepatria výstupy s nákupnými cenami ani maržami, preto je --out povinný a mimo repozitára.

const fs = require('fs');
const path = require('path');
const { roundPriceDown, roundPriceUp } = require('./round-price');
const POLICY = require('./heureka-pricing-policy.json');
const CONFIG = require('../agents/config.json').limity;

const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').slice(n.length + 3) || d;
const ROOT = path.join(__dirname, '..');
const OUT = arg('out');
const BENCH = arg('bench', path.join(ROOT, 'data', 'market-benchmark.csv'));
if (!OUT || path.resolve(OUT).startsWith(ROOT + path.sep)) { console.error('Chyba: --out musí byť mimo repozitára (súkromný priečinok).'); process.exit(1); }

const P = {
  minMarkupPct: POLICY.minMarkupPct,                      // podlaha
  maxDailyPct: CONFIG.cenyZmenaDenneMaxPct || 5,          // denný limit zmeny
  lowerAbovePct: 1,                                       // znižovať, ak sme nad trhom o viac ako 1 %
  raiseBelowPct: 5,
  maxRaiseGapPct: 40,                                     // pri väčšom rozdiele pod trhom sa nezvyšuje (podozrenie na zlé párovanie)                                       // zvyšovať, ak sme pod trhom o viac ako 5 %
};
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const tag = (s, t) => s.match(new RegExp(`<${t}>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?</${t}>`, 's'))?.[1]?.trim();

function decide(price, bench, purchase, vat) {
  if (!(price > 0) || !(bench > 0)) return { action: 'VYNECHANÉ', reason: 'chýba cena alebo referencia' };
  if (!(purchase > 0)) return { action: 'VYNECHANÉ', reason: 'bez nákupnej ceny' };
  const floor = roundPriceUp(purchase * (1 + (vat ?? 23) / 100) * (1 + P.minMarkupPct / 100));
  const diffPct = (price - bench) / bench * 100;
  if (price < floor - 0.005) return { action: 'POD PODLAHOU', floor, diffPct, reason: 'cena je už pod minimálnou maržou, pravidlo ju nemení' };
  if (diffPct > P.lowerAbovePct) {
    const target = Math.max(floor, roundPriceDown(bench));
    const step = Math.max(target, roundPriceUp(price * (1 - P.maxDailyPct / 100)));
    if (step < price - 0.005) return { action: 'ZNÍŽIŤ', floor, diffPct, target, next: step };
    return { action: 'BEZ ZMENY', floor, diffPct, reason: 'ďalšie zníženie by išlo pod podlahu' };
  }
  if (diffPct < -P.raiseBelowPct) {
    if (diffPct < -P.maxRaiseGapPct) return { action: 'NEISTÉ', floor, diffPct, reason: 'referencia je príliš vysoko nad našou cenou, pravdepodobne iný produkt' };
    const target = roundPriceDown(bench - 0.01);
    const step = Math.min(target, roundPriceDown(price * (1 + P.maxDailyPct / 100)));
    if (step > price + 0.005) return { action: 'ZVÝŠIŤ', floor, diffPct, target, next: step };
  }
  return { action: 'BEZ ZMENY', floor, diffPct, reason: 'v pásme' };
}

function loadFeeds() {
  const dir = path.join(ROOT, 'output'); const items = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.xml')).sort()) {
    const xml = fs.readFileSync(path.join(dir, f), 'utf-8');
    for (const m of xml.matchAll(/<SHOPITEM>([\s\S]*?)<\/SHOPITEM>/g)) {
      const b = m[1];
      items.push({ feed: f, code: tag(b, 'CODE'), ean: tag(b, 'EAN'), price: num(tag(b, 'PRICE_VAT')),
        purchase: num(tag(b, 'PURCHASE_PRICE')), vat: num(tag(b, 'PURCHASE_VAT')) });
    }
  }
  return items;
}
function loadBench() {
  const rows = fs.readFileSync(BENCH, 'utf-8').split(/\r?\n/).filter(Boolean).slice(1);
  const map = new Map();
  for (const r of rows) { const [id, price] = r.split(','); map.set(id.trim(), num(price)); }
  return map;
}
// Offer ID z Merchant Center -> kľúče, pod ktorými ho môže mať feed (prefixy sa overujú podľa miery zhody).
const PREFIXES = ['', 'KB_', 'kb_', 'AT_', 'at_', 'PEN_', 'pen_', 'BAS_', 'bas_', 'SOL_', 'sol_', 'MON_', 'mon_', 'WIIM_', 'wiim_'];
const keys = (it) => { const c = it.code; if (!c) return []; const out = [];
  for (const p of PREFIXES) { out.push(p + c, p + c.toLowerCase()); } return out; };

const items = loadFeeds(); const bench = loadBench();
let locks = {}; try { locks = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'price-locks.json'), 'utf-8')).items || {}; } catch (e) {}
const stat = { feedPolozky: items.length, benchRiadky: bench.size, sparovane: 0, zamknute: 0 };
const out = []; const byAction = {};
const used = new Set();
for (const it of items) {
  const k = keys(it).find((x) => bench.has(x));
  if (!k) continue;
  used.add(k); stat.sparovane++;
  if (it.ean && locks[it.ean]) { stat.zamknute++; continue; }
  const d = decide(it.price, bench.get(k), it.purchase, it.vat);
  byAction[d.action] = (byAction[d.action] || 0) + 1;
  if (d.action === 'ZNÍŽIŤ' || d.action === 'ZVÝŠIŤ') out.push({ id: k, feed: it.feed, code: it.code, ean: it.ean, price: it.price, bench: bench.get(k), ...d });
}
stat.benchNesparovane = bench.size - used.size;
fs.mkdirSync(OUT, { recursive: true });
const rel = (o) => (o.next - o.price) / o.price * 100;
out.sort((a, b) => Math.abs(rel(b)) - Math.abs(rel(a)));
const summary = { datum: new Date().toISOString().slice(0, 10), parametre: P, ...stat, poctyPodlaAkcie: byAction,
  klesne: out.filter((o) => o.action === 'ZNÍŽIŤ').length, stupne: out.filter((o) => o.action === 'ZVÝŠIŤ').length,
  najvacsieZmeny: out.slice(0, 15).map((o) => ({ id: o.id, od: o.price, do: o.next, referencia: o.bench, podlaha: o.floor })) };
fs.writeFileSync(path.join(OUT, 'suhrn.json'), JSON.stringify(summary, null, 2));
fs.writeFileSync(path.join(OUT, 'zmeny.csv'), ['id,feed,code,ean,cena,referencia,podlaha,dalsia,akcia',
  ...out.map((o) => [o.id, o.feed, o.code, o.ean, o.price, o.bench, o.floor, o.next, o.action].join(','))].join('\n'));
console.log(JSON.stringify(summary, null, 2));
