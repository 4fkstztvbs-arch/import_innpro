#!/usr/bin/env node
/* Výmena produktov na homepage (postup: agents/postupy/homepage-vyber.md).
     node scripts/homepage-vyber.js pridat <kluc> <adresa produktu> "<krátky názov>"   doplní produkt do zoznam.json a stiahne fotku
     node scripts/homepage-vyber.js kontrola                                         overí celý výber na živom webe, pri chybe končí kódom 1
   Fotky spracúva ImageMagick (príkaz convert). */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const DIR = path.join(__dirname, '..', 'assets', 'ux', 'dizajn-2027');
const ZOZNAM = path.join(DIR, 'zoznam.json');
const WEB = 'https://www.premiumstore.sk';
const MAX_NAZOV = 60;

const nacitaj = () => JSON.parse(fs.readFileSync(ZOZNAM, 'utf8'));
const uloz = (z) => fs.writeFileSync(ZOZNAM, JSON.stringify(z, null, 1) + '\n');
const foto = (n) => path.join(DIR, 'img', n + '.webp');
const im = (args) => execFileSync('convert', args, { encoding: 'utf8' }).trim();

async function stranka(url) {
  const r = await fetch(WEB + url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; homepage-produkty)' } });
  if (r.status !== 200) return { chyba: 'stránka vracia ' + r.status };
  const h = await r.text();
  const cena = h.match(/itemprop="price"[^>]*content="([\d.]+)"/) || h.match(/content="([\d.]+)"[^>]*itemprop="price"/);
  const obrazok = h.match(/property="og:image" content="([^"]+)"/);
  const dost = h.match(/class="availability-label"[^>]*>([\s\S]*?)<\/span>/);
  const text = dost ? dost[1].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '';
  const stara = /class="price-standard"/.test(h);
  return { cena: cena ? parseFloat(cena[1]) : 0, skladom: /^skladom/i.test(text) || /\d+\s*ks skladom/i.test(text), dostupnost: text, obrazok: obrazok && obrazok[1], stara };
}

function chybaNazvu(n) {
  if (!n || n.length > MAX_NAZOV) return 'názov musí mať 1 až ' + MAX_NAZOV + ' znakov';
  if (/[ěřů]/i.test(n)) return 'názov je po česky';
  return '';
}

/* Na homepage je pod fotkou farebná plocha, preto musí mať fotka biele okraje a slušnú veľkosť. */
function chybaFotky(subor) {
  const [w, h] = im([subor + '[0]', '-format', '%w %h', 'info:']).split(' ').map(Number);
  if (Math.max(w, h) < 400) return 'fotka je malá (' + w + ' × ' + h + ')';
  const okraj = parseFloat(im([subor + '[0]', '-background', 'white', '-alpha', 'remove', '-colorspace', 'Gray', '-gravity', 'NorthWest', '-format',
    '%[fx:min(min(p{0,0},p{w-1,0}),min(p{0,h-1},p{w-1,h-1}))]', 'info:']));
  return okraj < 0.95 ? 'fotka nemá biele pozadie v rohoch' : '';
}

async function pridat(kluc, url, nazov) {
  if (!/^[a-z0-9]+$/.test(kluc || '') || !/^\/[a-z0-9-]+\/$/.test(url || '')) throw new Error('Použitie: pridat <kluc> </adresa-produktu/> "<krátky názov>"');
  const z = nacitaj();
  const zle = chybaNazvu(nazov);
  if (zle) throw new Error(zle);
  const s = await stranka(url);
  if (s.chyba || !s.cena || !s.skladom) throw new Error(url + ': ' + (s.chyba || s.dostupnost || 'bez ceny alebo dostupnosti') + ', produkt sa nedá použiť');
  if (!s.obrazok) throw new Error(url + ': bez fotky');
  const r = await fetch(s.obrazok);
  if (!r.ok) throw new Error('fotka vracia ' + r.status);
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'homepage-')), 'foto');
  fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
  const zlaFotka = chybaFotky(tmp);
  if (zlaFotka) throw new Error(url + ': ' + zlaFotka);
  im([tmp + '[0]', '-background', 'white', '-alpha', 'remove', '-colorspace', 'sRGB', '-fuzz', '4%', '-trim', '+repage', '-resize', '560x560>', '-strip', '-quality', '82', foto(kluc)]);
  z.produkty[kluc] = { nazov, url, foto: kluc };
  uloz(z);
  console.log('Pridané:', kluc, s.cena + ' €', im([foto(kluc), '-format', '%w × %h', 'info:']));
}

async function kontrola() {
  const z = nacitaj();
  const chyby = [];
  const pouzite = new Set([...z.uvod, ...z.najpredavanejsie, ...z.akcia, ...z.potreby.flatMap((p) => p.produkty)]);
  const stav = {};
  const fronta = [...pouzite];
  while (fronta.length) {
    await Promise.all(fronta.splice(0, 5).map(async (k) => {
      const p = z.produkty[k];
      if (!p) { chyby.push(k + ': chýba v časti produkty'); return; }
      const n = chybaNazvu(p.nazov);
      if (n) chyby.push(k + ': ' + n);
      if (!fs.existsSync(foto(p.foto))) chyby.push(k + ': chýba fotka img/' + p.foto + '.webp');
      const s = await stranka(p.url);
      if (s.chyba) chyby.push(k + ': ' + s.chyba);
      else stav[k] = s;
    }));
  }
  const je = (l) => l.filter((k) => stav[k] && stav[k].skladom && stav[k].cena > 0);
  const skupina = (nazov, l, min) => {
    if (new Set(l).size !== l.length) chyby.push(nazov + ': produkt sa opakuje');
    if (je(l).length < min) chyby.push(nazov + ': skladom je ' + je(l).length + ', treba aspoň ' + min);
  };
  skupina('uvod', z.uvod, 5);
  skupina('najpredavanejsie', z.najpredavanejsie, 6);
  if (z.potreby.length !== 6) chyby.push('potreby: musí ostať 6 tém');
  z.potreby.forEach((p) => skupina(p.nazov, p.produkty, 3));
  z.akcia.forEach((k) => { if (stav[k] && !stav[k].stara) chyby.push('akcia ' + k + ': výrobok nemá prečiarknutú cenu, na homepage sa nezobrazí'); });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(z.vyber || '')) chyby.push('vyber: chýba dátum výmeny RRRR-MM-DD');
  const vypredane = [...pouzite].filter((k) => stav[k] && !stav[k].skladom);
  const nepouzite = Object.keys(z.produkty).filter((k) => !pouzite.has(k));
  if (vypredane.length) console.log('Nie sú skladom (homepage ich vynechá):', vypredane.join(', '));
  if (nepouzite.length) console.log('V zásobe, teraz sa nezobrazujú:', nepouzite.join(', '));
  if (chyby.length) { console.error(chyby.join('\n')); process.exit(1); }
  console.log('Výber je v poriadku:', pouzite.size, 'produktov.');
}

const [prikaz, ...arg] = process.argv.slice(2);
(prikaz === 'pridat' ? pridat(...arg) : prikaz === 'kontrola' ? kontrola() : Promise.reject(new Error('Príkazy: pridat, kontrola')))
  .catch((e) => { console.error(e.message); process.exit(1); });
