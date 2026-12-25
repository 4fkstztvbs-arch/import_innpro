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

const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').slice(n.length + 3) || d;
const ROOT = path.join(__dirname, '..');
const OUT = arg('out');
const BENCH = arg('bench', path.join(ROOT, 'data', 'market-benchmark.csv'));
if (!OUT || path.resolve(OUT).startsWith(ROOT + path.sep)) { console.error('Chyba: --out musí byť mimo repozitára (súkromný priečinok).'); process.exit(1); }

const L = require('./market-price-lib');
const { P, num, tag, decide, keys } = L;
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
function loadBench() { return L.loadBench(BENCH); }
const items = loadFeeds(); const bench = loadBench();
const locks = L.loadLocks();
const allow = L.loadList(path.join(ROOT, 'data', 'market-raise-allowlist.csv'));
const stat = { feedPolozky: items.length, benchRiadky: bench.size, sparovane: 0, zamknute: 0 };
const out = []; const byAction = {};
const used = new Set();
for (const it of items) {
  const k = keys(it.code).find((x) => bench.has(x));
  if (!k) continue;
  used.add(k); stat.sparovane++;
  if (it.ean && locks[it.ean]) { stat.zamknute++; continue; }
  const d = decide(it.price, bench.get(k), it.purchase, it.vat, !P.raiseOnlyAllowlist || (allow && allow.has(k)));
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
