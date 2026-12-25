// Zoznam značiek pre filter vo výsledkoch hľadania (assets/ux/dizajn-2027/znacky.json).
// Karta produktu v Shoptete značku neobsahuje, preto sa hľadá v názve podľa tohto zoznamu.
// Usage: node scripts/build-search-brands.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Značky, ktoré sú zároveň bežné slová, by v názvoch dávali falošné zhody.
const BEZNE = new Set(['car', 'cat', 'in', 'logo', 'its', 'toner', 'div', 'elite', 'org', 'ppc', 'tpr', 'de', 'alien']);
const pocty = new Map();
for (const f of fs.readdirSync(path.join(root, 'output')).filter((x) => x.endsWith('.xml'))) {
  const xml = fs.readFileSync(path.join(root, 'output', f), 'utf8');
  for (const m of xml.matchAll(/<SHOPITEM[\s\S]*?<\/SHOPITEM>/g)) {
    const text = (t) => ((m[0].match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').trim();
    const znacka = text('MANUFACTURER'), k = norm(znacka);
    // Len značky, ktoré sa v názve produktu naozaj píšu.
    if (k.length < 2 || BEZNE.has(k) || !` ${norm(text('NAME'))} `.includes(` ${k} `)) continue;
    const z = pocty.get(k) || {}; z[znacka] = (z[znacka] || 0) + 1; pocty.set(k, z);
  }
}
const out = [];
for (const z of pocty.values()) {
  const [nazov, n] = Object.entries(z).sort((a, b) => b[1] - a[1])[0];
  if (Object.values(z).reduce((a, b) => a + b, 0) >= 2 && n) out.push(nazov);
}
out.sort((a, b) => a.localeCompare(b, 'sk'));
fs.writeFileSync(path.join(root, 'assets/ux/dizajn-2027/znacky.json'), JSON.stringify(out) + '\n');
console.log(`Značiek: ${out.length}`);
