'use strict';
// Spoločné jadro pravidla cien podľa trhu (výpočet nasucho aj ostrý zápis do feedu).
const fs = require('fs');
const path = require('path');
const { roundPriceDown, roundPriceUp } = require('./round-price');
const ROOT = path.join(__dirname, '..');
const HARD_MIN_MARKUP_PCT = 5; // Martin 2026-12-25: nikdy pod 5 % z nákupnej ceny
const RULE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'market-rule.json'), 'utf-8'));
const P = {
  floorPct: Math.max(HARD_MIN_MARKUP_PCT, Number(RULE.floorMarkupPct) || HARD_MIN_MARKUP_PCT),
  maxDailyPct: RULE.maxDailyPct, lowerAbovePct: RULE.lowerAbovePct, raiseBelowPct: RULE.raiseBelowPct,
  maxRaiseGapPct: RULE.maxRaiseGapPct, raiseOnlyAllowlist: RULE.raiseOnlyAllowlist !== false,
  minDays: RULE.minDaysBetweenChanges,
};
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const tag = (s, t) => s.match(new RegExp(`<${t}>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?</${t}>`, 's'))?.[1]?.trim();

function floorPrice(purchase, vat) { return roundPriceUp(purchase * (1 + (vat ?? 23) / 100) * (1 + P.floorPct / 100)); }

// canRaise: produkt je na zozname povolených na zvýšenie (alebo zoznam sa nevyžaduje)
function decide(price, bench, purchase, vat, canRaise) {
  if (!(price > 0) || !(bench > 0)) return { action: 'VYNECHANÉ', reason: 'chýba cena alebo referencia' };
  if (!(purchase > 0)) return { action: 'VYNECHANÉ', reason: 'bez nákupnej ceny' };
  const floor = floorPrice(purchase, vat);
  const hardFloor = roundPriceUp(purchase * (1 + (vat ?? 23) / 100) * (1 + HARD_MIN_MARKUP_PCT / 100));
  const diffPct = (price - bench) / bench * 100;
  if (price < hardFloor - 0.005) return { action: 'POD PODLAHOU', floor, diffPct, reason: 'cena je už pod minimálnou maržou, pravidlo ju nemení' };
  if (diffPct > P.lowerAbovePct) {
    const target = Math.max(floor, roundPriceDown(bench));
    const step = Math.max(target, roundPriceUp(price * (1 - P.maxDailyPct / 100)));
    if (step < price - 0.005) return { action: 'ZNÍŽIŤ', floor, diffPct, target, next: step };
    return { action: 'BEZ ZMENY', floor, diffPct, reason: 'ďalšie zníženie by išlo pod podlahu' };
  }
  if (diffPct < -P.raiseBelowPct) {
    if (diffPct < -P.maxRaiseGapPct) return { action: 'NEISTÉ', floor, diffPct, reason: 'referencia je príliš vysoko nad našou cenou, pravdepodobne iný produkt' };
    if (!canRaise) return { action: 'BEZ ZMENY', floor, diffPct, reason: 'zvýšenie nie je povolené (zoznam)' };
    const target = roundPriceDown(bench - 0.01);
    const step = Math.min(target, roundPriceDown(price * (1 + P.maxDailyPct / 100)));
    if (step > price + 0.005) return { action: 'ZVÝŠIŤ', floor, diffPct, target, next: step };
  }
  return { action: 'BEZ ZMENY', floor, diffPct, reason: 'v pásme' };
}

const PREFIXES = ['', 'KB_', 'kb_', 'AT_', 'at_', 'PEN_', 'pen_', 'BAS_', 'bas_', 'SOL_', 'sol_', 'MON_', 'mon_', 'WIIM_', 'wiim_'];
const keys = (code) => { if (!code) return []; const o = []; for (const p of PREFIXES) o.push(p + code, p + code.toLowerCase()); return o; };

function loadBench(file) {
  const m = new Map();
  for (const r of fs.readFileSync(file, 'utf-8').split(/\r?\n/).filter(Boolean).slice(1)) { const [id, p] = r.split(','); m.set(id.trim(), num(p)); }
  return m;
}
function loadList(file) {
  try { return new Set(fs.readFileSync(file, 'utf-8').split(/\r?\n/).filter(Boolean).slice(1).map((r) => r.split(',')[0].trim())); } catch (e) { return null; }
}
function loadLocks() { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'price-locks.json'), 'utf-8')).items || {}; } catch (e) { return {}; } }

module.exports = { ROOT, RULE, P, num, tag, decide, keys, loadBench, loadList, loadLocks, floorPrice };
