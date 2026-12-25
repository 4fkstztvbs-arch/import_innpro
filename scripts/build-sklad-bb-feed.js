#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const he = require('he');
const { validateState } = require('./lib/vypredaj-core');
const { fixWarrantyInCache } = require('./lib/min-warranty');

const ROOT = path.join(__dirname, '..');
const STATE_PATH = path.join(ROOT, 'data', 'vypredaj.json');
const CACHE_PATH = path.join(ROOT, 'data', 'sklbb-source-items.json');
const SOURCE_DIR = path.join(ROOT, 'output');
const BB_DIR = path.join(ROOT, 'output-sklad-bb');
const BB_PATH = path.join(BB_DIR, 'sklad-bb.xml');
const PREFIX = 'SKLBB-';
const AVAILABILITY = 'Skladom na predajni';
const SUPPLIER = 'Sklad BB';

function decodeTag(xml, name) {
  const match = String(xml).match(new RegExp('<' + name + '\\b[^>]*>([\\s\\S]*?)<\\/' + name + '>', 'i'));
  if (!match) return null;
  return he.decode(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).trim();
}
function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function atomicWrite(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = file + '.tmp';
  fs.writeFileSync(temp, data, 'utf8');
  fs.renameSync(temp, file);
}
function readJson(file, fallback) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
}
function codeOf(block) { return decodeTag(block, 'CODE'); }
function getBlocks(xml) {
  return [...String(xml).matchAll(/<SHOPITEM\b[^>]*>[\s\S]*?<\/SHOPITEM>/g)].map((m) => m[0]);
}
function replaceTag(block, tag, value) {
  const re = new RegExp('<' + tag + '\\b[^>]*>[\\s\\S]*?<\\/' + tag + '>', 'gi');
  const matches = block.match(re) || [];
  if (matches.length > 1) throw new Error('SHOPITEM obsahuje viacero polí ' + tag + '.');
  const encoded = '<' + tag + '>' + value + '</' + tag + '>';
  if (matches.length) return block.replace(re, encoded);
  const end = block.lastIndexOf('</SHOPITEM>');
  if (end < 0) throw new Error('Neúplný SHOPITEM.');
  return block.slice(0, end) + encoded + '\n' + block.slice(end);
}
function setFlag(block, name, active) {
  const requestedCode = name.toLowerCase();
  const flagsMatch = block.match(/<FLAGS\b[^>]*>([\s\S]*?)<\/FLAGS>/i);
  const entries = new Map();
  if (flagsMatch) {
    const body = flagsMatch[1];
    // Read legacy <ACTION>/<TIP>/<NEW>/<CUSTOM1> entries so source flags survive
    // while the BB copy is written using Shoptet's current <FLAG><CODE> format.
    for (const match of body.matchAll(/<(NEW|TIP|ACTION|CUSTOM\d+)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
      const code = match[1].toLowerCase();
      entries.set(code, { code, active: /^(1|true|yes)$/i.test(he.decode(match[2].trim())) });
    }
    for (const match of body.matchAll(/<FLAG\b[^>]*>([\s\S]*?)<\/FLAG>/gi)) {
      const item = match[1];
      const code = decodeTag(item, 'CODE')?.toLowerCase();
      if (!code) continue;
      const prior = entries.get(code) || { code, active: false };
      const activeValue = decodeTag(item, 'ACTIVE');
      entries.set(code, {
        ...prior,
        active: activeValue == null ? prior.active : /^(1|true|yes)$/i.test(activeValue),
        validFrom: decodeTag(item, 'VALID_FROM') || prior.validFrom || '',
        validUntil: decodeTag(item, 'VALID_UNTIL') || prior.validUntil || '',
      });
    }
  }
  const prior = entries.get(requestedCode) || { code: requestedCode };
  entries.set(requestedCode, { ...prior, code: requestedCode, active: Boolean(active) });
  const flagsXml = '<FLAGS>' + [...entries.values()].map((flag) => {
    return '<FLAG><CODE>' + escapeXml(flag.code) + '</CODE><ACTIVE>' + (flag.active ? '1' : '0') + '</ACTIVE>'
      + (flag.validFrom ? '<VALID_FROM>' + escapeXml(flag.validFrom) + '</VALID_FROM>' : '')
      + (flag.validUntil ? '<VALID_UNTIL>' + escapeXml(flag.validUntil) + '</VALID_UNTIL>' : '')
      + '</FLAG>';
  }).join('') + '</FLAGS>';
  if (flagsMatch) return block.replace(/<FLAGS\b[^>]*>[\s\S]*?<\/FLAGS>/i, flagsXml);
  const end = block.lastIndexOf('</SHOPITEM>');
  if (end < 0) throw new Error('Neúplný SHOPITEM pri zápise príznakov.');
  return block.slice(0, end) + flagsXml + '\n' + block.slice(end);
}

function prepareBbItem(sourceBlock, originalCode, quantity) {
  let block = sourceBlock;
  const sourcePrice = Number(decodeTag(sourceBlock, 'PRICE_VAT'));
  if (!Number.isFinite(sourcePrice) || sourcePrice <= 0) throw new Error('Pre ' + originalCode + ' chýba platná PRICE_VAT.');
  const supplierActionPrice = Number(decodeTag(sourceBlock, 'ACTION_PRICE') || 0);
  const referencePrice = supplierActionPrice > 0 && supplierActionPrice < sourcePrice
    ? supplierActionPrice : sourcePrice;
  const vat = Number(decodeTag(sourceBlock, 'VAT') || decodeTag(sourceBlock, 'PURCHASE_VAT') || 23);
  const purchasePrice = Number(decodeTag(sourceBlock, 'PURCHASE_PRICE') || 0);
  const purchaseInclVat = Number(decodeTag(sourceBlock, 'PURCHASE_PRICE_INCL_VAT') || 0) === 1;
  const purchaseNet = purchaseInclVat ? purchasePrice / (1 + vat / 100) : purchasePrice;
  // Zdrojový blok je už po dodávateľskom aj Heureka cenení. Ak má dodávateľ vlastnú
  // nižšiu akčnú cenu, použijeme ju ako základ, aby Sklad BB nikdy nebol drahší.
  const salePrice = Math.min(referencePrice, Math.round(referencePrice * 95) / 100);
  if (salePrice > referencePrice) throw new Error('Výpredajová cena pre ' + originalCode + ' presahuje aktuálnu cenu dodávateľa.');
  if (purchasePrice > 0 && salePrice / (1 + vat / 100) + 0.000001 < purchaseNet) {
    const err = new Error('Zľava 5 % dostane ' + originalCode + ' pod nákupnú cenu.');
    err.code = 'SALE_BELOW_COST';
    throw err;
  }
  if (!/^[A-Za-z0-9_ /.-]+$/.test(originalCode)) throw new Error('Kód obsahuje nepodporované znaky: ' + originalCode);
  const bbCode = PREFIX + originalCode;
  if (bbCode.length > 64) throw new Error('Kód ' + bbCode + ' prekračuje limit 64 znakov.');
  block = replaceTag(block, 'CODE', escapeXml(bbCode));
  block = replaceTag(block, 'PRICE_VAT', sourcePrice.toFixed(2));
  block = replaceTag(block, 'STANDARD_PRICE', referencePrice.toFixed(2));
  block = replaceTag(block, 'ACTION_PRICE', salePrice.toFixed(2));
  block = setFlag(block, 'ACTION', false);
  block = setFlag(block, 'CUSTOM1', false);
  block = setFlag(block, 'TIP', true);
  block = replaceTag(block, 'AVAILABILITY', '<![CDATA[' + AVAILABILITY + ']]>');
  block = replaceTag(block, 'SUPPLIER', '<![CDATA[' + SUPPLIER + ']]>');
  block = replaceTag(block, 'VISIBLE', '1');
  block = replaceTag(block, 'VISIBILITY', 'visible');
  const stock = block.match(/<STOCK\b[^>]*>([\s\S]*?)<\/STOCK>/i);
  const stockBody = stock ? stock[1].replace(/<AMOUNT\b[^>]*>[\s\S]*?<\/AMOUNT>/i, '') : '';
  const stockNode = '<STOCK><AMOUNT>' + quantity + '</AMOUNT>' + stockBody + '</STOCK>';
  if (stock) block = block.replace(/<STOCK\b[^>]*>[\s\S]*?<\/STOCK>/i, stockNode);
  else block = replaceTag(block, 'STOCK', '<AMOUNT>' + quantity + '</AMOUNT>');
  return block;
}

function main() {
  if (!fs.existsSync(STATE_PATH)) throw new Error('Chýba data/vypredaj.json.');
  const state = validateState(readJson(STATE_PATH, null));
  const cache = readJson(CACHE_PATH, {});
  if (!cache || typeof cache !== 'object' || Array.isArray(cache)) throw new Error('Neplatný data/sklbb-source-items.json.');
  fixWarrantyInCache(cache);
  const feeds = fs.readdirSync(SOURCE_DIR).filter((name) => name.endsWith('.xml')).sort()
    .map((name) => ({ name, file: path.join(SOURCE_DIR, name), xml: fs.readFileSync(path.join(SOURCE_DIR, name), 'utf8') }));
  if (!feeds.length) throw new Error('Chýbajú zdrojové XML v output/.');
  const active = Object.entries(state.items).filter(([, item]) => item.quantity > 0);
  const activeCodes = new Set(active.map(([code]) => code));
  const locations = new Map();
  for (const feed of feeds) for (const block of getBlocks(feed.xml)) {
    const code = codeOf(block);
    if (code) locations.set(code, [...(locations.get(code) || []), { feed, block }]);
  }

  const updatedFeeds = new Map(feeds.map((f) => [f.file, f.xml]));
  const saleBlocks = [];
  const nextCache = { ...cache };
  for (const [code, sale] of active) {
    const matches = locations.get(code) || [];
    if (matches.length > 1) throw new Error('Kód ' + code + ' sa našiel vo viacerých dodávateľských feedoch.');
    const cached = cache[code];
    const sourceBlock = matches[0]?.block || cached?.block;
    if (!sourceBlock) {
      console.warn('Čaká sa na zdrojový produkt ' + code + '; aktívna položka sa zachová v stave.');
      continue;
    }
    let bbItem;
    try {
      bbItem = prepareBbItem(sourceBlock, code, sale.quantity);
    } catch (err) {
      if (err.code !== 'SALE_BELOW_COST') throw err;
      // A single uneconomic item must not block the whole nightly batch. Keep its supplier
      // product in the regular feed and omit only its Sklad BB copy.
      console.warn(err.message + ' Ponechávam štandardný produkt v dodávateľskom feede; Sklad BB kópia sa preskočí.');
      delete nextCache[code];
      continue;
    }
    if (matches.length) nextCache[code] = { sourceFile: matches[0].feed.name, block: sourceBlock };
    saleBlocks.push(bbItem);

    // Kým je tovar aktívny v BB, pôvodný CODE nesmie zostať v dodávateľskom feede:
    // import dodávateľa by ho inak znovu vytvoril ako duplicitný produkt.
    if (matches.length) {
      const feed = matches[0].feed;
      let removed = false;
      const updated = feed.xml.replace(/<SHOPITEM\b[^>]*>[\s\S]*?<\/SHOPITEM>/g, (block) => {
        if (!removed && codeOf(block) === code) { removed = true; return ''; }
        return block;
      });
      updatedFeeds.set(feed.file, updated);
    }
  }

  // Po objednávke pôvodný produkt vráti výhradne čerstvý dodávateľský transform.
  // Ak dodávateľ ho práve nemá, zostane mimo feedu; cache slúži len pre aktívnu BB kópiu.
  for (const code of Object.keys(nextCache)) if (!activeCodes.has(code)) delete nextCache[code];

  for (const [file, xml] of updatedFeeds) atomicWrite(file, xml);
  atomicWrite(CACHE_PATH, JSON.stringify(nextCache, null, 2) + '\n');
  atomicWrite(BB_PATH, '<?xml version="1.0" encoding="utf-8"?>\n<SHOP>\n' + saleBlocks.join('\n') + '\n</SHOP>\n');
  console.log('Sklad BB: ' + saleBlocks.length + ' produktov; aktívnych kódov ' + active.length + '.');
}
try { main(); } catch (err) { console.error('Sklad BB feed sa nepublikuje: ' + err.message); process.exit(1); }
