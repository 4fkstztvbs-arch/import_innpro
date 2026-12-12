'use strict';

// Sťahuje a parsuje orders.xml export zo Shoptetu (Nastavení -> Objednávky -> Export,
// URL s tokenom v query stringu). Vracia pole objednávok s pomocnými funkciami na
// dohľadanie objednávky podľa čísla alebo emailu zákazníka.
//
// Používa sa aj samostatne (CLI) na rýchlu kontrolu, aj ako modul zo scan-support-emails.js.

const { XMLParser } = require('fast-xml-parser');

// Product codes are identifiers; keep numeric-looking values such as 085534 as strings.
const parser = new XMLParser({ ignoreAttributes: true, textNodeName: '#text', parseTagValue: false });

function field(order, tag) {
  const v = order ? order[tag] : undefined;
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') return String(v['#text'] || '');
  return String(v).trim();
}

async function fetchOrders(url) {
  if (!url) {
    throw new Error('Chýba URL orders.xml exportu (ORDERS_XML_URL).');
  }
  // Export zo Shoptetu občas krátko vráti 403/429/5xx (limit požiadaviek); pár opakovaní s pauzou to pokryje.
  let res;
  for (let attempt = 1; attempt <= 4; attempt++) {
    res = await fetch(url);
    if (res.ok || ![403, 429, 500, 502, 503, 504].includes(res.status) || attempt === 4) break;
    await new Promise((r) => setTimeout(r, attempt * 20000));
  }
  if (!res.ok) {
    throw new Error(`Nepodarilo sa stiahnuť orders.xml: HTTP ${res.status}`);
  }
  const xml = await res.text();
  const doc = parser.parse(xml);
  const raw = doc.ORDERS?.ORDER || [];
  return Array.isArray(raw) ? raw : [raw];
}

// Vráti { order, matchedBy }. matchedBy rozlišuje, AKO sme sa k objednávke dostali:
// - 'code'           - presná zhoda na požadované číslo objednávky (najspoľahlivejšie)
// - 'email'          - žiadne číslo sa nepýtalo, najnovšia objednávka daného emailu
// - 'email-fallback' - číslo BOLO požadované, ale v exporte sa nenašlo (napr. stornovaná
//                       objednávka mimo exportu) - toto NIE JE odpoveď na pôvodnú otázku,
//                       len najbližší dostupný kontext, treba to takto aj prezentovať
// - 'none'           - nič sa nenašlo
function findOrder(orders, { email, orderCode } = {}) {
  if (orderCode) {
    const byCode = orders.find((o) => field(o, 'CODE') === String(orderCode));
    if (byCode) return { order: byCode, matchedBy: 'code' };
  }
  if (email) {
    const matches = orders
      .filter((o) => field(o.CUSTOMER, 'EMAIL').toLowerCase() === email.toLowerCase())
      .sort((a, b) => new Date(field(b, 'DATE')) - new Date(field(a, 'DATE')));
    if (matches.length) return { order: matches[0], matchedBy: orderCode ? 'email-fallback' : 'email' };
  }
  return { order: null, matchedBy: 'none' };
}

function summarizeOrder(order) {
  if (!order) return null;
  return {
    code: field(order, 'CODE'),
    date: field(order, 'DATE'),
    status: field(order, 'STATUS'),
    totalWithVat: field(order.TOTAL_PRICE, 'WITH_VAT'),
    currency: field(order.CURRENCY, 'CODE'),
    packageNumber: field(order, 'PACKAGE_NUMBER'),
  };
}

module.exports = { fetchOrders, findOrder, summarizeOrder, field };

if (require.main === module) {
  (async () => {
    const orders = await fetchOrders(process.env.ORDERS_XML_URL);
    console.log(`Načítaných ${orders.length} objednávok.`);
    const email = process.argv[2];
    if (email) {
      const { order, matchedBy } = findOrder(orders, { email });
      console.log(`Najnovšia objednávka pre ${email} (${matchedBy}):`, summarizeOrder(order));
    }
  })().catch((err) => {
    console.error('Chyba:', err.message);
    process.exit(1);
  });
}
