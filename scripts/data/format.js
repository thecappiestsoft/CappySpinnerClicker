// Skracanie dużych liczb: 1,2 tys., 3,4 mln itd.
const UNITS = L(
  'tys. mln mld bln bld trln trld kwdl kwdr kwnl kwnr sekst. sekstyl. sept. septyl. okt. oktyl. non. nonyl.',
  'k M B T Qa Qi Sx Sp Oc No Dc Ud Dd Td Qad Qid Sxd Spd Ocd',
).split(' ');
function fmt(n, d) {
  if (!isFinite(n)) return '∞';
  if (n < 999.5) return dec(n, 0, d && n < 100 ? 1 : 0);
  n = Math.max(n, 1000);
  const k = Math.min(UNITS.length, Math.floor(Math.log10(n) / 3 + 1e-7));
  const v = n / 10 ** (3 * k);
  if (v >= 1e4) return n.toExponential(2).replace('.', L(',', '.')).replace('e+', ' · 10^');
  return dec(Math.floor(v * 100 + 1e-6) / 100, 0, v < 100 ? 2 : 1) + ' ' + UNITS[k - 1];
}
