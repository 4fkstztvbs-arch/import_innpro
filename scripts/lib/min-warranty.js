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

module.exports = { MIN_MONTHS, fixWarranty, fixWarrantyParam };
