'use strict';

const sax = require('sax');
const { parse: parseCsv } = require('csv-parse/sync');

const sources = [
  ['products', 'PREMIUMSTORE_PRODUCTS_EXPORT_URL', 'xml'],
  ['categories', 'PREMIUMSTORE_CATEGORIES_EXPORT_URL', 'csv'],
  ['orders', 'PREMIUMSTORE_ORDERS_EXPORT_URL', 'xml'],
  ['ordersMargin', 'PREMIUMSTORE_ORDERS_MARGIN_EXPORT_URL', 'xml'],
];

function topEntries(map, n = 20) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([tag, count]) => ({ tag, count }));
}

async function fetchSafe(label, envName) {
  const url = process.env[envName];
  if (!url) throw new Error(`${label}: missing secret ${envName}`);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    let res;
    for (let attempt = 1; attempt <= 4; attempt++) {
      res = await fetch(url, {
        headers: { 'user-agent': 'PremiumStore-Agent-Export-Validator/1.0' },
        signal: controller.signal,
      });
      if (res.ok || ![403, 429, 500, 502, 503, 504].includes(res.status) || attempt === 4) break;
      await new Promise((r) => setTimeout(r, attempt * 15000));
    }
    if (!res.ok) throw new Error(`${label}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    return {
      buf,
      contentType: res.headers.get('content-type') || '',
      status: res.status,
    };
  } catch (err) {
    if (err.name === 'AbortError') throw new Error(`${label}: timeout`);
    if (/HTTP \d+/.test(String(err.message))) throw err;
    // Deliberately do not print the authenticated URL.
    throw new Error(`${label}: network/fetch failure`);
  } finally {
    clearTimeout(timer);
  }
}

function inspectXml(buf) {
  const counts = new Map();
  const paths = new Map();
  const stack = [];
  let root = null;
  let parseError = null;

  const parser = sax.parser(true, { trim: false, normalize: false, xmlns: false });
  parser.onopentag = (node) => {
    if (!root) root = node.name;
    counts.set(node.name, (counts.get(node.name) || 0) + 1);
    stack.push(node.name);
    const path = stack.join('/');
    paths.set(path, (paths.get(path) || 0) + 1);
  };
  parser.onclosetag = () => { stack.pop(); };
  parser.onerror = (err) => {
    parseError = err.message;
    parser.resume();
  };
  parser.write(buf.toString('utf8')).close();
  if (parseError) throw new Error(`XML parse failed: ${parseError}`);

  const candidateRecordTags = ['SHOPITEM', 'PRODUCT', 'ITEM', 'ORDER', 'ORDER_ITEM', 'ORDERITEM'];
  const records = {};
  for (const tag of candidateRecordTags) {
    if (counts.has(tag)) records[tag] = counts.get(tag);
  }

  const fields = [
    'CODE', 'SKU', 'EAN', 'NAME', 'URL', 'PRICE_VAT', 'PURCHASE_PRICE',
    'AVAILABILITY', 'CATEGORY_ID', 'CATEGORYTEXT', 'ORDER_CODE', 'ORDER_ID',
    'DATE', 'TOTAL_PRICE', 'PRICE', 'STATUS',
  ];
  const fieldPresence = {};
  for (const tag of fields) {
    if (counts.has(tag)) fieldPresence[tag] = counts.get(tag);
  }

  return {
    root,
    records,
    fieldPresence,
    topTags: topEntries(counts),
    // Structural paths only; never field values. Useful for safely adapting aggregate parsers.
    topPaths: topEntries(paths, 40).map(({ tag, count }) => ({ path: tag, count })),
    relevantPaths: [...paths.entries()]
      .filter(([path]) => /\/(DATE|STATUS|TOTAL_PRICE|WITH_VAT|WITHOUT_VAT|ITEMS|ITEM|AMOUNT)$/.test(path))
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([path, count]) => ({ path, count })),
  };
}

function inspectCsv(buf) {
  const text = buf.toString('utf8').replace(/^\\uFEFF/, '');
  const records = parseCsv(text, {
    delimiter: ';',
    bom: true,
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    relax_quotes: true,
  });
  const headers = records.length ? Object.keys(records[0]) : [];
  return {
    rows: records.length,
    columns: headers.length,
    headers,
    delimiter: 'semicolon',
    parsed: true,
  };
}

(async () => {
  let failed = false;
  const summary = { checkedAt: new Date().toISOString(), results: {} };

  for (const [label, envName, type] of sources) {
    try {
      const { buf, contentType, status } = await fetchSafe(label, envName);
      const detail = type === 'xml' ? inspectXml(buf) : inspectCsv(buf);
      if (label === 'orders' || label === 'ordersMargin') {
        const orderCount = detail.records?.ORDER || 0;
        const required = label === 'ordersMargin'
          ? ['ORDER_ID', 'CODE', 'DATE', 'STATUS', 'PURCHASE_PRICE']
          : ['ORDER_ID', 'DATE', 'TOTAL_PRICE', 'STATUS'];
        summary.results[label] = {
          ok: true,
          httpStatus: status,
          contentType,
          root: detail.root,
          hasOrders: orderCount > 0,
          schemaOk: required.every((field) => (detail.fieldPresence?.[field] || 0) > 0),
          requiredFieldsPresent: Object.fromEntries(required.map((field) => [field, (detail.fieldPresence?.[field] || 0) > 0])),
        };
      } else {
        summary.results[label] = {
          ok: true,
          httpStatus: status,
          contentType,
          bytes: buf.length,
          ...detail,
        };
      }
    } catch (err) {
      failed = true;
      summary.results[label] = { ok: false, error: String(err.message) };
    }
  }

  // Safe aggregate/schema output only. Raw exports and customer PII are never written to disk.
  console.log(JSON.stringify(summary, null, 2));
  if (failed) process.exit(2);
})();
