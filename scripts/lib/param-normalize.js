// Zjednotenie názvov a hodnôt parametrov produktov (TEXT_PROPERTY / INFORMATION_PARAMETER) po slovensky.
// Dodávatelia posielajú rovnaký parameter pod rôznymi názvami (Barva, Farba, Color), česky aj poľsky,
// čo v Shoptete vytvára viacero filtrov. Tu sa názvy zjednotia, hodnoty áno/nie a farby sa preložia.
const fs = require('fs');
const path = require('path');

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'param-dict-sk.json'), 'utf8'));
const NAME_MAP = cfg.names;        // celý názov (malými) -> kanonický názov
const DROP = new Set(cfg.drop);    // názvy (malými), ktoré sa nemajú dostať do feedu
const WORDS = cfg.words;           // slovo (malými) -> slovenské slovo
const VALUES = cfg.values || {};   // celá hodnota (malými, bez podčiarkovníkov) -> slovenská hodnota
const COLORS = cfg.colors;         // farebný základ (malými) -> slovenská farba

// Preložené celé názvy a hodnoty (kľúč = text malými po náhrade slov); dopĺňa ich scripts/preklad-parametrov.js.
const PHRASES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'preklady', 'parametre.json'), 'utf8'));

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const matchCase = (src, out) => {
  if (src === src.toUpperCase() && src.length > 1) return out.toUpperCase();
  if (src.charAt(0) !== src.charAt(0).toLowerCase()) return cap(out);
  return out;
};
const wordRe = /[\p{L}]+/gu;

function translateWords(s, map) {
  return s.replace(wordRe, (w, off) => {
    // „Pro“ v názve modelu (iPhone 15 Pro, Bose Pro) nie je česká predložka, tá sa píše malým alebo stojí na začiatku pred malým písmenom.
    if (w !== 'pro' && w.toLowerCase() === 'pro' && !(off === 0 && /^Pro\s+\p{Ll}/u.test(s))) return w;
    // „NO“ je spínací kontakt relé (NO/NC) alebo kód krajiny, nie anglické „nie“.
    if (w === 'NO') return w;
    const t = map[w.toLowerCase()];
    return t === undefined ? w : matchCase(w, t);
  });
}

function normalizeName(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim().replace(/\s*:+$/, '').trim();
  if (!s) return '';
  const key = s.toLowerCase();
  if (DROP.has(key)) return '';
  if (NAME_MAP[key]) return NAME_MAP[key];
  s = translateWords(s, WORDS);
  const k2 = s.toLowerCase();
  if (DROP.has(k2)) return '';
  if (NAME_MAP[k2]) return NAME_MAP[k2];
  if (PHRASES.nazvy[k2] !== undefined) return PHRASES.nazvy[k2];
  return cap(s);
}

const isColorName = (name) => /farb|barv/i.test(name);
const PREFIX = { 'černo': 'čierno', 'čierno': 'čierno', 'šedo': 'sivo', 'sivo': 'sivo', 'bílo': 'bielo', 'bielo': 'bielo', 'zeleno': 'zeleno', 'modro': 'modro', 'červeno': 'červeno', 'žluto': 'žlto', 'žlto': 'žlto', 'hnědo': 'hnedo', 'hnedo': 'hnedo', 'stříbrno': 'striebro', 'strieborno': 'striebro', 'oranžo': 'oranžovo', 'růžo': 'ružovo', 'fialo': 'fialovo' };

function translateColor(v) {
  // "černo-zelená" -> "čierno-zelená": preloží sa každý tvar zvlášť, základ sa mapuje na ženský rod
  return v.replace(/[\p{L}]+/gu, (w, off, str) => {
    const lw = w.toLowerCase();
    if (str[off + w.length] === '-' && PREFIX[lw]) return matchCase(w, PREFIX[lw]);
    const t = COLORS[lw];
    if (t === undefined) return WORDS[lw] !== undefined ? matchCase(w, WORDS[lw]) : w;
    return matchCase(w, t);
  });
}

// "Biela" a "biela" by Shoptet viedol ako dve hodnoty filtra; farby sa píšu malými písmenami.
const lowerFirstWord = (s) => (/^\p{Lu}\p{Ll}+(?:[\s,/-]\p{Ll}+)*$/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

const phraseKey = (s) => s.toLowerCase().replace(/_/g, ' ');

function normalizeValue(name, raw) {
  let v = String(raw === undefined || raw === null ? '' : raw).trim();
  if (!v) return '';
  const l = v.toLowerCase();
  if (l === 'ano' || l === 'áno' || l === 'yes' || l === 'tak') return 'Áno';
  if (l === 'ne' || l === 'nie' || l === 'no' || l === 'nei') return 'Nie';
  const whole = VALUES[l.replace(/_/g, ' ')];
  if (whole !== undefined) return whole;
  if (isColorName(name)) {
    const color = translateColor(v);
    const phrase = PHRASES.hodnoty[phraseKey(color)];
    return lowerFirstWord(phrase === undefined ? color : phrase);
  }
  const out = translateWords(v, WORDS);
  const phrase = PHRASES.hodnoty[phraseKey(out)];
  return phrase === undefined ? out : phrase;
}

// params: [{name, values: [..]}] -> zjednotené, bez duplicít (vyhráva prvý výskyt), bez prázdnych.
function normalizeParams(params) {
  const out = [];
  const seen = new Set();
  for (const p of params) {
    const name = normalizeName(p.name);
    if (!name) continue;
    const values = p.values.map((v) => normalizeValue(name, v)).filter(Boolean);
    if (!values.length) continue;
    const k = name.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ name, values });
  }
  return out;
}

module.exports = { phraseKey, normalizeName, normalizeValue, normalizeParams };
