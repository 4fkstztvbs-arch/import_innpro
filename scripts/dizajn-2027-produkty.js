#!/usr/bin/env node
/* Ceny a dostupnosť produktov na homepage nového dizajnu.
   Zoznam je v assets/ux/dizajn-2027/zoznam.json, výsledok v produkty.json. Údaje číta z verejných stránok produktov.
   Súbor sa zapíše len pri zmene alebo keď je starší ako 20 hodín (homepage po 48 hodinách bez obnovy ceny skryje). */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'assets', 'ux', 'dizajn-2027');
const OUT = path.join(DIR, 'produkty.json');
const WEB = 'https://www.premiumstore.sk';

const text = (s) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

function precitaj(html) {
  const cena = html.match(/itemprop="price"[^>]*content="([\d.]+)"/) || html.match(/content="([\d.]+)"[^>]*itemprop="price"/);
  const dost = html.match(/class="availability-label"[^>]*>([\s\S]*?)<\/span>\s*(?:<\/span>|<\/td>)/);
  const kod = html.match(/class="p-code"[\s\S]*?<td>([\s\S]*?)<\/td>/);
  const stara = html.match(/class="price-standard"[^>]*>([\s\S]*?)<\/span>\s*(?:<\/span>|<\/div>)/);
  if (!cena || !dost || !kod) return null;
  const staraCena = stara && parseFloat(text(stara[1]).replace(/[^\d,.]/g, '').replace(',', '.'));
  return {
    cena: parseFloat(cena[1]),
    povodna: staraCena > parseFloat(cena[1]) ? staraCena : null,
    skladom: /^skladom/i.test(text(dost[1])) || /\d+\s*ks skladom/i.test(text(dost[1])),
    kod: text(kod[1])
  };
}

async function nacitaj(url) {
  let stav = '';
  for (let pokus = 0; pokus < 3; pokus++) {
    try {
      const r = await fetch(WEB + url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; homepage-produkty)' } });
      if (r.status === 404) return null;
      if (r.ok) return precitaj(await r.text());
      stav = 'HTTP ' + r.status;
    } catch (e) { stav = e.message; }
    await new Promise((ok) => setTimeout(ok, 1500 * (pokus + 1)));
  }
  throw new Error('nedostupné (' + stav + '): ' + url);
}

(async () => {
  const zoznam = JSON.parse(fs.readFileSync(path.join(DIR, 'zoznam.json'), 'utf8'));
  const stare = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
  const produkty = {};
  const kluce = Object.keys(zoznam.produkty);
  let chyby = 0;
  while (kluce.length) {
    /* po dvoch s prestávkou: pri rýchlejšom čítaní eshop server dočasne zablokuje */
    await Promise.all(kluce.splice(0, 2).map(async (k) => {
      const p = zoznam.produkty[k];
      try {
        const u = await nacitaj(p.url);
        if (u && u.cena > 0) produkty[k] = { ...p, ...u };
        else console.warn('Bez údajov, vynechané:', k);
      } catch (e) { chyby++; console.warn(e.message); }
    }));
    if (chyby > 3) break;
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  if (chyby > 3) { console.error('Príliš veľa chýb, súbor sa nemení.'); process.exit(1); }
  const zoradene = {};
  Object.keys(zoznam.produkty).forEach((k) => { if (produkty[k]) zoradene[k] = produkty[k]; });
  const obsah = { ...zoznam, produkty: zoradene };
  const { aktualizovane, ...bezCasu } = stare || {};
  const rovnake = stare && JSON.stringify(bezCasu) === JSON.stringify(obsah);
  if (rovnake && Date.now() - Date.parse(aktualizovane) < 20 * 3600e3) { console.log('Bez zmeny'); return; }
  fs.writeFileSync(OUT, JSON.stringify({ ...obsah, aktualizovane: new Date().toISOString() }, null, 1) + '\n');
  console.log('Zapísané', Object.keys(zoradene).length, 'produktov, skladom', Object.values(zoradene).filter((p) => p.skladom).length);
})();
