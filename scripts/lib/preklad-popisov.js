// Preklad dlhých popisov (čeština -> slovenčina) po blokoch (odsek, bunka, položka zoznamu).
// Blok sa preloží raz a uloží do pamäte prekladov (data/preklady/pamat), HTML značky sa nemenia.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', '..', 'data', 'preklady');
const INLINE = new Set(['a', 'b', 'i', 'u', 'em', 'strong', 'span', 'sup', 'sub', 'small', 'big', 'font', 'mark', 'code', 's', 'ins']);
const RAW = /^(script|style|textarea|iframe|noscript)$/;
const TAG = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', deg: '°', times: '×', hellip: '…', bull: '•', reg: '®', trade: '™', copy: '©', plusmn: '±', sup2: '²', sup3: '³', frac12: '½', frac14: '¼', micro: 'µ', euro: '€', middot: '·', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', sbquo: '‚', laquo: '«', raquo: '»', Omega: 'Ω', ohm: 'Ω', oslash: 'ø', Oslash: 'Ø', le: '≤', ge: '≥', rarr: '→', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', yacute: 'ý', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Yacute: 'Ý', scaron: 'š', Scaron: 'Š', auml: 'ä', ouml: 'ö', uuml: 'ü', ocirc: 'ô' };
function unescapeHtml(s) {
  return s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z][a-z0-9]*));/gi, (m, d, h, n) => {
    if (d) return String.fromCodePoint(+d);
    if (h) return String.fromCodePoint(parseInt(h, 16));
    return ENT[n] === undefined ? m : ENT[n];
  });
}
const escapeHtml = (s) => s.replace(/&(?![a-zA-Z][a-zA-Z0-9]*;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Záruka je v eshope všade 24 mesiacov, dodávateľské údaje sa zjednotia ešte pred prekladom.
function unifyWarranty(html) {
  return html.replace(/((?:záruk[aouy]|záruční (?:doba|lhůta|doby)|záručná doba)(?![^<]{0,30}(?:kapacit|životnost))[^<\d.]{0,30}(?:<[^>]+>\s*|&nbsp;|\s)*)(\d+)(\s|&nbsp;)*(?:let|lety|roky|roků|rokov|rok|měsíc[eůi]?|mesiac(?:e|ov)?)(?![\p{L}])/giu, '$124 měsíců');
}

// Rozloží HTML na časti: { raw } sa kopíruje, { text, tags, pre, post } je blok na preklad.
function split(html) {
  const parts = [];
  let buf = '';
  let rawUntil = null;
  const flush = () => {
    if (!buf) return;
    const tags = [];
    let t = buf.replace(TAG, (m) => { tags.push(m); return `⟦${tags.length}⟧`; });
    t = unescapeHtml(t).replace(/\s+/g, ' ');
    const lead = t.match(/^(?:\s|⟦\d+⟧)*/)[0];
    let rest = t.slice(lead.length);
    const trail = rest.match(/(?:\s|⟦\d+⟧)*$/)[0];
    rest = rest.slice(0, rest.length - trail.length);
    if (/\p{L}{2}/u.test(rest.replace(/⟦\d+⟧/g, ''))) {
      // značky v bloku sa prečíslujú od 1, aby rovnaký text mal rovnaký kľúč
      const inner = [];
      const text = rest.replace(/⟦(\d+)⟧/g, (m, n) => { inner.push(tags[n - 1]); return `⟦${inner.length}⟧`; });
      const fill = (s) => s.replace(/⟦(\d+)⟧/g, (m, n) => tags[n - 1]);
      parts.push({ text, tags: inner, pre: fill(lead), post: fill(trail), src: buf });
    } else parts.push({ raw: buf });
    buf = '';
  };
  let last = 0;
  for (const m of html.matchAll(TAG)) {
    const name = (m[1] || '').toLowerCase();
    const between = html.slice(last, m.index);
    last = m.index + m[0].length;
    if (rawUntil) {
      parts.push({ raw: between + m[0] });
      if (m[0].startsWith('</') && name === rawUntil) rawUntil = null;
      continue;
    }
    buf += between;
    if (INLINE.has(name)) { buf += m[0]; continue; }
    flush();
    parts.push({ raw: m[0] });
    if (RAW.test(name) && !m[0].startsWith('</') && !m[0].endsWith('/>')) rawUntil = name;
  }
  if (rawUntil) parts.push({ raw: html.slice(last) });
  else { buf += html.slice(last); flush(); }
  return parts;
}

const CZ = /[ěřůĚŘŮ]/;
const SK_ONLY = /[ľĺŕôĽĹŔÔ]/;
const word = (list) => new RegExp(`(?<![\\p{L}])(?:${list})(?![\\p{L}])`, 'iu');
const CZ_WORDS = word('nebo|jsou|který|která|které|kterou|kterým|není|lze|pouze|díky|být|bude|již|také|více|než|vaše|vaší|vašeho|když|jejich|ovšem|nejsou|umožňuje|zajišťuje|slouží|napájení|barva|balení|použití|délka|šířka|výška|proto|např|stěrač|žárovka|dle|skrze|mezi|uvnitř|všech|všechny|jako je|můžete|snadno|snadná|snadné|velmi|další|podle|záruční|hodin denně');
const SK_WORDS = word('alebo|sú|ktorý|ktorá|ktoré|ktorú|ktorým|nie je|možno|vďaka|byť|už|taktiež|viac|ako|vaše|keď|pre|farba|balenia|použitie|dĺžka|šírka|žiarovka|podľa|medzi|všetky|ďalšie|príslušenstvo|umožňuje|slúži|nájdete|výrobky|náradie|zosilňovače');

// Blok je už po slovensky (nevyžaduje preklad).
function isSlovak(text) {
  if (/\d/.test(text) && !/\p{Ll}{2}/u.test(text) && !/[^\x00-\x7F⟦⟧•–—°×²³Ω±]/.test(text)) return true; // len kódy a jednotky
  if (CZ.test(text)) return false;
  if (SK_ONLY.test(text)) return true;
  return SK_WORDS.test(text) && !CZ_WORDS.test(text);
}

const keyOf = (text) => crypto.createHash('sha1').update(text).digest('hex').slice(0, 16);

// --- slovník krátkych textov: celý blok, alebo „názov: hodnota“ ---
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
function matchCase(src, out) {
  const letters = src.replace(/[^\p{L}]/gu, '');
  if (letters.length > 2 && letters === letters.toUpperCase()) return out.toUpperCase();
  const f = src.match(/\p{L}/u);
  return f && f[0] !== f[0].toLowerCase() ? cap(out) : out;
}
function makeDictionary(dict) {
  const map = new Map(Object.entries(dict).map(([k, v]) => [k.toLowerCase(), v]));
  const one = (s) => {
    const m = s.match(/^([•\-–\s]*)(.*?)([\s:.,]*)$/u);
    if (!m || !m[2] || !/\p{L}/u.test(m[2])) return s;
    if (!/\p{L}{2}/u.test(m[2]) || /^[\d\s.,×x~/–-]+\s?[a-zA-ZΩ°²³%/]{1,4}$/u.test(m[2])) return s;
    const t = map.get(m[2].toLowerCase());
    return t === undefined ? undefined : m[1] + matchCase(m[2], t) + m[3];
  };
  return (text) => {
    if (text.length > 140) return undefined;
    const whole = one(text);
    if (whole !== undefined) return whole;
    // „názov: hodnota“ aj s tučným názvom; preložiť sa musia dať všetky časti
    const pieces = text.split(/(⟦\d+⟧|: )/);
    if (pieces.length < 3) return undefined;
    const done = pieces.map((x, k) => (k % 2 || !x.trim() ? x : (x.match(/^\s*/)[0] + (one(x.trim()) ?? '\0') + x.match(/\s*$/)[0])));
    return done.some((x) => x.includes('\0')) ? undefined : done.join('');
  };
}

// --- kontrola prekladu ---
const numbers = (s) => (s.replace(/⟦\d+⟧/g, ' ').match(/\d+/g) || []).sort().join('|');
const holders = (s) => (s.match(/⟦\d+⟧/g) || []).join('');
const codes = (s) => (s.replace(/⟦\d+⟧/g, ' ').match(/(?<![\p{L}\d])(?=[A-Z\d-]*[A-Z])(?=[A-Z\d-]*\d)[A-Z\d]+(?:-[A-Z\d]+)*(?![\p{L}\d])/gu) || []);
const LEFTOVER = word('nebo|jsou|který|která|které|kterou|kterým|kteří|není|lze|pouze|díky|nejsou|dle|skrze|barva|délka|šířka|stěrač|stěrače|žárovka|napájení|zajišťuje|splňuje|je-li|např|ovládání|připojení|měření|osvětlení');
// „v balení“ a „pri použití“ je správna slovenčina, „balení“ a „použití“ inde je čeština.
const LOCATIVE = /(?<![\p{L}])(?<!(?:v|vo|pri|po|o|škálu|škála|množstvo|spektrum)\s(?:⟦\d+⟧\s?)?(?:[\p{L}\d]+\s){0,2}(?:⟦\d+⟧)?)(?:balení|použití)(?![\p{L}])/iu;
// „3 stran“ v zmysle tretích strán sa smie napísať slovom.
// Medzera v tisícoch (3 680 W) sa neporovnáva.
const ordinal = (x) => x.replace(/(?<=(?<!\d)\d{1,3})[ \u00a0](?=\d{3}(?!\d))/g, '').replace(/(?<!\d)3\.? str[aá]n(?!\p{L})/giu, 'tretích strán');
function check(src, out) {
  const e = [];
  if (!out || !out.trim()) return ['prázdny preklad'];
  if (CZ.test(out)) e.push('česká hláska');
  if (LEFTOVER.test(out) || LOCATIVE.test(out)) e.push('české slovo');
  if (holders(src) !== holders(out)) e.push('značky HTML');
  if (numbers(ordinal(src)) !== numbers(ordinal(out))) e.push('čísla');
  // „12V“ a „12 V“, spojovník a pomlčka sú to isté.
  const tight = (x) => x.replace(/[\s\u00a0]+/g, '').replace(/[–—]/g, '-');
  const have = tight(out);
  const missing = codes(src).filter((c) => !have.includes(tight(c)));
  if (missing.length) e.push(`kód ${missing[0]}`);
  const r = out.length / src.length;
  if (src.length > 40 && (r < 0.6 || r > 1.6)) e.push('dĺžka');
  return e;
}

// Drobné opravy častých chýb prekladu: vokalizácia predložiek a české „i“ vo význame „aj“.
function polish(t) {
  const m = '((?:⟦\\d+⟧)*)';
  const voc = (prep, next, long) => (x) => x.replace(new RegExp(`(?<![\\p{L}\\d.,/-])(?<!\\d\\s)(${prep})(\\s|&nbsp;)${m}(?=${next})`, 'giu'), (a, p, sp, tag) => `${p === p.toUpperCase() ? long[0].toUpperCase() + long.slice(1) : long}${sp}${tag}`);
  return [
    voc('s', '(?:[sšzž]\\p{Ll}|vs[tš])', 'so'),
    voc('z', '(?:[sšzž]\\p{Ll}|vs[tš])', 'zo'),
    voc('v', '[vf]\\p{Ll}', 'vo'),
    voc('k', '[kg]\\p{Ll}', 'ku'),
    (x) => x.replace(/(?<=\p{Ll}{2} ?(?:⟦\d+⟧)?) i (?=(?:⟦\d+⟧)?\p{Ll}{2})/gu, ' aj '),
    (x) => x.replace(/hýždě/g, 'sedacie svaly').replace(/Hýždě/g, 'Sedacie svaly'),
    (x) => x.replace(/(?<=\d ?(?:GHz|MHz|V|W|A)) i (?=\d)/g, ' aj '),
  ].reduce((x, f) => f(x), t);
}

// Preloží celý popis. Vráti { html, missing } – missing sú bloky bez prekladu.
function translateHtml(html, lookup) {
  const missing = [];
  let out = '';
  for (const p of split(unifyWarranty(html))) {
    if (p.raw !== undefined) { out += p.raw; continue; }
    if (isSlovak(p.text)) { out += p.src; continue; }
    const t = lookup(p.text);
    if (t === undefined) { missing.push(p.text); out += p.src; continue; }
    out += p.pre + escapeHtml(t).replace(/⟦(\d+)⟧/g, (m, n) => p.tags[n - 1]) + p.post;
  }
  return { html: out, missing };
}

// --- pamäť prekladov: 16 súborov podľa prvého znaku kľúča ---
function loadMemory(dir = path.join(DIR, 'pamat')) {
  const mem = new Map();
  if (!fs.existsSync(dir)) return mem;
  for (const f of fs.readdirSync(dir)) {
    if (!/^[0-9a-f]\.json$/.test(f)) continue;
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))) mem.set(k, v);
  }
  return mem;
}
function saveMemory(mem, dir = path.join(DIR, 'pamat')) {
  fs.mkdirSync(dir, { recursive: true });
  const shards = {};
  for (const k of [...mem.keys()].sort()) (shards[k[0]] = shards[k[0]] || {})[k] = mem.get(k);
  for (const [c, o] of Object.entries(shards)) fs.writeFileSync(path.join(dir, `${c}.json`), `${JSON.stringify(o, null, 0).replace(/","/g, '",\n"')}\n`);
}
function makeLookup(mem = loadMemory(), dict = JSON.parse(fs.readFileSync(path.join(DIR, 'slovnik.json'), 'utf8'))) {
  const d = makeDictionary(dict);
  return (text) => {
    const m = mem.get(keyOf(text));
    return m !== undefined ? m : d(text);
  };
}

module.exports = { split, unifyWarranty, isSlovak, keyOf, makeDictionary, check, polish, translateHtml, loadMemory, saveMemory, makeLookup, unescapeHtml, DIR };
