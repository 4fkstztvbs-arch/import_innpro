// Najkratšia záruka v eshope je 24 mesiacov (Martin, 24. 12. 2026). Dodávatelia posielajú aj
// kratšiu veľkoobchodnú záruku (InnPro 12 mesiacov), tá spotrebiteľovi neplatí.
// Dlhšie záruky sa nemenia.
const MIN_MONTHS = 24;

function fixWarranty(value) {
  return /^\d+$/.test(String(value).trim()) && Number(value) < MIN_MONTHS ? String(MIN_MONTHS) : value;
}

function fixWarrantyParam(param) {
  if (!/^(záruka|záručná lehota)$/i.test(param.name.trim())) return param;
  return {
    ...param,
    values: param.values.map((v) => {
      const m = String(v).trim().match(/^(\d+)\s*(mesiac|rok|$)/i);
      if (!m) return v;
      const months = Number(m[1]) * (/^rok/i.test(m[2]) ? 12 : 1);
      return months < MIN_MONTHS ? `${MIN_MONTHS} mesiacov` : v;
    }),
  };
}

// Uložené položky výpredaja obchádzajú úpravu parametrov, preto sa záruka opravuje priamo v ich XML.
function fixWarrantyInXml(xml) {
  return String(xml).replace(/<WARRANTY>\s*(\d+)\s*<\/WARRANTY>/g, (m, w) => `<WARRANTY>${fixWarranty(w)}</WARRANTY>`);
}

// Pamäť výpredaja (data/sklbb-source-items.json): kód -> { sourceFile, block }
function fixWarrantyInCache(cache) {
  for (const entry of Object.values(cache)) if (entry && entry.block) entry.block = fixWarrantyInXml(entry.block);
  return cache;
}

module.exports = { MIN_MONTHS, fixWarranty, fixWarrantyParam, fixWarrantyInXml, fixWarrantyInCache };
