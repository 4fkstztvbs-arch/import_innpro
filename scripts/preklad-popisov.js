// Preloží chýbajúce bloky českých popisov cez Claude API (dávkové spracovanie) a uloží ich do pamäte prekladov.
//   node scripts/preklad-popisov.js stav                              – koľko blokov chýba (nič neplatí)
//   node scripts/preklad-popisov.js prelozit --usd=5 [--model=haiku|sonnet] [--produkty=50] [--skuska]  – preloží, kým neminie strop
//   node scripts/preklad-popisov.js rozdelit --dir=X [--produkty=50]  – chýbajúce bloky do súborov cs-001.tsv pre prekladateľov
//   node scripts/preklad-popisov.js nacitat --dir=X                  – skontroluje sk-001.tsv a uloží do pamäte
//   node scripts/preklad-popisov.js csv --zive=zive.json --dir=X     – CSV na import do Shoptetu
//   node scripts/preklad-popisov.js nove [--hotovo]                  – nové výrobky s českým popisom; --hotovo ich označí za vybavené
// Kódy produktov sú v data/preklady/kody.json (najprv najnavštevovanejšie, potom skladom, potom ostatné), texty sa berú z output/atos.xml a output/kb.xml.
const fs = require('fs');
const path = require('path');
const P = require('./lib/preklad-popisov');

const ROOT = path.join(__dirname, '..');
// Ceny v USD za milión tokenov v dávkovom režime.
const MODELS = {
  haiku: { id: 'claude-haiku-5-5', in: 0.05, out: 0.25 },
  sonnet: { id: 'claude-sonnet-5-6', in: 1, out: 5 },
};
let model = MODELS.sonnet;
const CHUNK = 5000; // znakov zdrojového textu na požiadavku

const SYSTEM = `Si odborný prekladateľ z češtiny do slovenčiny pre internetový obchod s elektronikou, náradím a domácimi potrebami.
Dostaneš JSON pole blokov {"i": číslo, "t": text}. Každý blok prelož do prirodzenej, gramaticky správnej slovenčiny a vráť všetky bloky s rovnakým číslom.

Pravidlá:
- Prekladaj verne. Nič nepridávaj, nevynechávaj, neskracuj a neopravuj údaje.
- Čísla, jednotky, kódy, modely, značky, normy a adresy nechaj presne tak, ako sú. Číslo zapísané číslicou nepíš slovom ani naopak.
- Značky ⟦1⟧, ⟦2⟧ zachovaj všetky, v rovnakom poradí, pri zodpovedajúcich slovách.
- Zachovaj veľkosť písmen, odrážky, emoji a interpunkciu na začiatku a konci bloku. Blok môže byť len časť vety alebo názov parametra.
- Vo výsledku nesmie ostať české slovo ani písmená ě, ř, ů. Slovenský text a názvy v iných jazykoch nechaj bez zmeny.
- Zákazníkovi sa vyká.

Slovník: žárovka = žiarovka, patice = pätica, stěrač = stierač, zásuvka = zásuvka, prodlužovací přívod = predlžovací prívod, jistič = istič, proudový chránič = prúdový chránič, rozváděč = rozvádzač, svorka = svorka, dálkový ovladač = diaľkový ovládač, sada = súprava, balení = balenie, krabička = škatuľka, řetěz = reťaz, světelný řetěz = svetelná reťaz, úhel = uhol, jmenovitý = menovitý, provozní = prevádzkový, šroub = skrutka, vrut = skrutka do dreva, matice = matica, hmoždinka = hmoždinka, vrták = vrták, nářadí = náradie, kleště = kliešte, dalekohled = ďalekohľad, kapesní = vreckový, svítilna = svietidlo (ručné: baterka), nerezová ocel = nehrdzavejúca oceľ, stmívatelný = stmievateľný, čidlo = snímač, účiník = účinník, homologace = homologizácia, řada = rad, provedení = vyhotovenie, dětské clonky = detské clonky, síťový = sieťový, vestavěný = vstavaný, dvířka = dvierka, sádrokarton = sadrokartón.`;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['bloky'],
  properties: {
    bloky: {
      type: 'array',
      items: { type: 'object', additionalProperties: false, required: ['i', 't'], properties: { i: { type: 'integer' }, t: { type: 'string' } } },
    },
  },
};

function readFeeds() {
  const out = new Map();
  for (const [file, prefix] of [['atos.xml', 'AT_'], ['kb.xml', 'KB_']]) {
    const f = path.join(ROOT, 'output', file);
    if (!fs.existsSync(f)) continue;
    for (const [b] of fs.readFileSync(f, 'utf8').matchAll(/<SHOPITEM\b[\s\S]*?<\/SHOPITEM>/g)) {
      const code = b.match(/<CODE>([\s\S]*?)<\/CODE>/);
      const desc = b.match(/<DESCRIPTION>([\s\S]*?)<\/DESCRIPTION>/);
      if (!code || !desc) continue;
      const c = desc[1].match(/^\s*<!\[CDATA\[([\s\S]*)\]\]>\s*$/);
      out.set(prefix + P.unescapeHtml(code[1]).trim(), c ? c[1].replace(/\]\]\]\]><!\[CDATA\[>/g, ']]>') : P.unescapeHtml(desc[1]));
    }
  }
  return out;
}

function missingBlocks(codes, feeds, lookup) {
  const seen = new Set();
  for (const code of codes) {
    if (feeds.has(code)) for (const t of P.translateHtml(feeds.get(code), lookup).missing) seen.add(t);
  }
  return [...seen];
}

function chunk(texts, size = CHUNK, max = 80) {
  const out = [];
  let cur = [];
  let n = 0;
  for (const t of texts) {
    if (cur.length && (n + t.length > size || cur.length >= max)) { out.push(cur); cur = []; n = 0; }
    cur.push(t);
    n += t.length;
  }
  if (cur.length) out.push(cur);
  return out;
}

const request = (id, texts) => ({
  custom_id: id,
  params: {
    model: model.id,
    max_tokens: 16000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: 'user', content: JSON.stringify(texts.map((t, i) => ({ i, t }))) }],
  },
});

// Horný odhad ceny požiadavky pred odoslaním (čeština má asi 2,2 znaku na token, k výstupu rezerva na úvahu).
const estimate = (texts) => {
  const tok = texts.reduce((a, t) => a + t.length / 2.2 + 12, 0);
  return ((tok + 1100) * model.in + tok * 1.3 * model.out) / 1e6;
};

// Zapíše dobré preklady do pamäte, vráti zoznam zamietnutých s dôvodom.
function accept(texts, message, mem) {
  const bad = [];
  let items = [];
  const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  if (message.stop_reason === 'end_turn') { try { items = JSON.parse(text).bloky; } catch { items = []; } }
  const byI = new Map(items.map((x) => [x.i, x.t]));
  texts.forEach((src, i) => {
    const out = byI.get(i);
    const err = out === undefined ? [`chýba (${message.stop_reason})`] : P.check(src, out);
    if (err.length) bad.push({ src, out, err });
    else mem.set(P.keyOf(src), P.polish(out.trim()));
  });
  return bad;
}

async function runBatch(client, groups, mem) {
  const batch = await client.messages.batches.create({ requests: groups.map((g, k) => request(`b${k}`, g)) });
  console.log(`Dávka ${batch.id}: ${groups.length} požiadaviek`);
  let b = batch;
  while (b.processing_status !== 'ended') {
    await new Promise((r) => setTimeout(r, 30000));
    b = await client.messages.batches.retrieve(batch.id);
  }
  const bad = [];
  let usd = 0;
  for await (const r of await client.messages.batches.results(batch.id)) {
    const g = groups[+r.custom_id.slice(1)];
    if (r.result.type !== 'succeeded') {
      const why = r.result.type === 'errored' ? r.result.error.error.message : r.result.type;
      bad.push(...g.map((src) => ({ src, err: [why] })));
      continue;
    }
    const u = r.result.message.usage;
    usd += (u.input_tokens + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0)) * model.in / 1e6 + u.output_tokens * model.out / 1e6;
    bad.push(...accept(g, r.result.message, mem));
  }
  return { bad, usd };
}

// Preklad cez agentov: bloky sa zapíšu do súborov cs-001.tsv (číslo, tabulátor, text), agent vytvorí sk-001.tsv.
function splitFiles(todo, opt) {
  fs.mkdirSync(opt.dir, { recursive: true });
  const groups = chunk(todo, Number(opt.znaky || 20000), 400);
  groups.forEach((g, k) => fs.writeFileSync(path.join(opt.dir, `cs-${String(k + 1).padStart(3, '0')}.tsv`), `${g.map((t, i) => `${i + 1}\t${t}`).join('\n')}\n`));
  console.log(`Súbory: ${groups.length}`);
}
function readFiles(mem, memDir, opt) {
  const rows = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const i = l.indexOf('\t'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
  const bad = [];
  let ok = 0;
  for (const f of fs.readdirSync(opt.dir).filter((x) => /^sk-\d+\.tsv$/.test(x)).sort()) {
    // Niektoré preklady majú číslo riadka dvakrát, iným chýba; pri rovnakom počte riadkov platí poradie.
    const cs = rows(path.join(opt.dir, f.replace('sk-', 'cs-')));
    const lines = fs.readFileSync(path.join(opt.dir, f), 'utf8').split('\n').filter((l) => l.trim());
    const sk = new Map(lines.map((l, k) => {
      const m = l.match(/^\s*(\d+)\t(?:\1\t)?(.*)$/);
      return m ? [m[1], m[2].trim()] : [lines.length === cs.length ? cs[k][0] : '', l.trim()];
    }));
    for (const [i, src] of cs) {
      const err = sk.has(i) ? P.check(src, P.polish(sk.get(i))) : ['chýba'];
      if (err.length) bad.push({ f, i, src, out: sk.get(i), err });
      else { mem.set(P.keyOf(src), P.polish(sk.get(i))); ok += 1; }
    }
  }
  P.saveMemory(mem, memDir);
  fs.writeFileSync(path.join(opt.dir, 'zamietnute.json'), JSON.stringify(bad, null, 1));
  console.log(`Prijaté: ${ok}, zamietnuté: ${bad.length}`);
}

// Zostaví CSV na import do Shoptetu. zive.json = {kód: {h1, d}} stiahnuté z webu; produkt, ktorého popis na webe
// už nie je pôvodný popis z feedu, alebo mu chýba preklad, sa vynechá a vypíše.
function plain(html) { return P.unescapeHtml(html.replace(/<[^>]*>/g, '')).replace(/[^\p{L}\p{N}]+/gu, ''); }
// České popisky obrázkov nahradí názvom výrobku, prázdne odkazy na e-mail dodávateľa odstráni.
function tidyAttributes(html, name) {
  const safe = name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return html
    .replace(/(\s(?:alt|title)=)("[^"]*"|'[^']*')/gi, (a, k, v) => (/[^\x00-\x7f]|&[a-z]+;/i.test(v) && !P.isSlovak(P.unescapeHtml(v.slice(1, -1))) ? `${k}"${safe}"` : a))
    .replace(/<a\b[^>]*href="mailto:[^"]*atoselektro[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, '$1');
}
// Odkazy do e-shopov dodávateľa (kalkulačka, magazín, kategórie) a ponuka nákupu na splátky, ktorý nemáme, do popisu nepatria.
function dropSupplierOffers(html) {
  return html
    .replace(/<h[23][^>]*>(?:(?!<\/h[23]>)[\s\S])*splátk(?:(?!<\/h[23]>)[\s\S])*<\/h[23]>[\s\S]*?(?=<hr\b|<h[23]\b|$)/gi, '')
    .replace(/[^<>.]*<a\b[^>]*href="[^"]*atoselektro\.cz[^"]*"[^>]*>(?:\s|<span[^>]*>)*(?:našom magazíne|článku)[\s\S]*?<\/a>\.?/gi, '')
    .replace(/<a\b[^>]*href="[^"]*(?:atoselektro|hityshop)\.cz(?![^"]*\.pdf)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, (a, t) => (/kalkulacka|splatky|kliknite|&gt;&gt;/i.test(a) ? '' : t));
}
// Popis z webu bez obalu šablóny a bez hodnotenia; ak ho šablóna mení (odložené obrázky), vráti null.
function liveBody(html) {
  const m = html.match(/^[\s\S]*?<div class="basic-description">([\s\S]*?)<\/div>\s*(?:<div class="(?:rating|extended)[\s\S]*)?$/);
  if (!m || /data-src=|Priemerné hodnotenie/.test(m[1])) return null;
  return m[1].trim();
}
function buildCsv(codes, feeds, lookup, live) {
  const q = (v) => `"${v.replace(/"/g, '""')}"`;
  const rows = [];
  const skipped = {};
  const extra = new Set();
  for (const code of codes) {
    const src = feeds.get(code);
    const page = live[code];
    if (!page || !page.h1) { skipped[code] = 'nie je na webe'; continue; }
    // Ak sa text na webe líši od feedu (napríklad upravené odkazy), prekladá sa text z webu.
    const text = plain(page.d) === plain(src) ? src : liveBody(page.d);
    if (!text) { skipped[code] = 'iný popis na webe'; continue; }
    const { html, missing } = P.translateHtml(dropSupplierOffers(text), lookup);
    if (missing.length) {
      if (text !== src) missing.forEach((t) => extra.add(t)); skipped[code] = `chýba ${missing.length} blokov`; continue; }
    if (/\bKč/.test(html)) { skipped[code] = 'cena v Kč'; continue; }
    rows.push([code, '', page.h1, dropSupplierOffers(tidyAttributes(html, page.h1))].map(q).join(';'));
  }
  return { rows, skipped, extra: [...extra] };
}
function writeCsv(codes, feeds, lookup, opt) {
  const { rows, skipped, extra } = buildCsv(codes, feeds, lookup, JSON.parse(fs.readFileSync(opt.zive, 'utf8')));
  fs.mkdirSync(opt.dir, { recursive: true });
  const size = Number(opt.kusov || 500);
  for (let i = 0; i < rows.length; i += size) {
    fs.writeFileSync(path.join(opt.dir, `popisy-${String(i / size + 1).padStart(2, '0')}.csv`), `\ufeffcode;pairCode;name;description\n${rows.slice(i, i + size).join('\n')}\n`);
  }
  fs.writeFileSync(path.join(opt.dir, 'vynechane.json'), JSON.stringify(skipped, null, 1));
  fs.writeFileSync(path.join(opt.dir, 'chybajuce.json'), JSON.stringify(extra, null, 1));
  const why = {};
  for (const r of Object.values(skipped)) why[r.replace(/\d+/, 'N')] = (why[r.replace(/\d+/, 'N')] || 0) + 1;
  console.log(`V CSV: ${rows.length}, vynechané: ${JSON.stringify(why)}`);
}

// Výrobky z feedu s českým popisom, ktoré ešte nikto nevybavil (zoznam vybavených je v data/preklady/vybavene.txt).
function newCzech(feeds, done) {
  return [...feeds].filter(([code, html]) => !done.has(code) && /[ěřů]/i.test(P.unescapeHtml(html.replace(/<[^>]+>/g, ' ')))).map(([code]) => code);
}

async function main() {
  const [cmd = 'stav', ...rest] = process.argv.slice(2);
  const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
  const feeds = readFeeds();
  if (cmd === 'nove') {
    const file = path.join(P.DIR, 'vybavene.txt');
    const done = new Set(fs.readFileSync(file, 'utf8').split('\n').filter(Boolean));
    const codes = newCzech(feeds, done);
    console.log(codes.join('\n') || 'Žiadne nové české popisy.');
    if ('hotovo' in opt) fs.writeFileSync(file, `${[...done, ...codes].sort().join('\n')}\n`);
    return;
  }
  let codes = JSON.parse(fs.readFileSync(path.join(P.DIR, 'kody.json'), 'utf8')).filter((c) => feeds.has(c));
  if (opt.kody) codes = JSON.parse(fs.readFileSync(opt.kody, 'utf8')).filter((c) => feeds.has(c));
  if (opt.produkty) codes = codes.slice(0, +opt.produkty);
  if (opt.model && !MODELS[opt.model]) throw new Error(`Neznámy model ${opt.model}`);
  model = MODELS[opt.model || 'sonnet'];
  // --skuska uloží výsledok bokom, do spoločnej pamäte sa nedostane.
  const outDir = 'skuska' in opt ? path.join(P.DIR, 'skuska', opt.model || 'sonnet') : P.DIR;
  const memDir = 'skuska' in opt ? outDir : path.join(P.DIR, 'pamat');
  const mem = P.loadMemory(memDir);
  let todo = missingBlocks(codes, feeds, P.makeLookup(mem));
  console.log(`Produkty: ${codes.length}, chýbajúce bloky: ${todo.length}, znaky: ${todo.reduce((a, t) => a + t.length, 0)}, horný odhad: ${chunk(todo).reduce((a, g) => a + estimate(g), 0).toFixed(2)} USD`);
  if (cmd === 'rozdelit') return splitFiles(todo, opt);
  if (cmd === 'nacitat') return readFiles(mem, memDir, opt);
  if (cmd === 'csv') return writeCsv(codes, feeds, P.makeLookup(mem), opt);
  if (cmd !== 'prelozit') return;

  const cap = Number(opt.usd);
  if (!(cap > 0)) throw new Error('Chýba strop --usd=');
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic();
  let spent = 0;
  let rejected = [];
  // Druhý prechod skúsi zamietnuté bloky v menších skupinách.
  for (const size of [CHUNK, 800]) {
    let groups = chunk(todo, size);
    rejected = [];
    while (groups.length) {
      let est = 0;
      let n = 0;
      while (n < groups.length && n < 800 && spent + est + estimate(groups[n]) <= cap) est += estimate(groups[n++]);
      if (!n) { console.log('Strop dosiahnutý, zvyšok ostáva na ďalší beh.'); break; }
      const { bad, usd } = await runBatch(client, groups.slice(0, n), mem);
      spent += usd;
      rejected.push(...bad);
      groups = groups.slice(n);
      P.saveMemory(mem, memDir);
      console.log(`Minuté ${spent.toFixed(2)} USD, v pamäti ${mem.size} blokov, zamietnuté ${rejected.length}`);
      if (bad.length > 200 && bad.length > 0.5 * todo.length) throw new Error(`Väčšina blokov zamietnutá: ${bad[0].err.join(', ')}`);
    }
    todo = rejected.map((x) => x.src);
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'zamietnute.json'), `${JSON.stringify(rejected.slice(0, 3000), null, 1)}\n`);
}

module.exports = { newCzech, tidyAttributes, dropSupplierOffers, buildCsv, chunk, accept, missingBlocks, readFeeds, request, estimate };
if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
