// Ekonomia: mnożniki, ceny, dochód, zadania.
// Premia z yuzu: +2% za każde do 1000, dalej rośnie wolniej (pierwiastek).
const yzB = (n) => (n <= 1000 ? 0.02 * n : 20 * Math.sqrt(n / 1000));
function calc() {
  const m = {
    b: B.map(() => 1),
    tap: 1,
    pct: 0,
    fr: 0.36,
    max: 300,
    mot: 0,
    gold: 1,
    ach: 0.01,
    crit: 0.03,
    fdur: 12,
    fch: 1,
    all: 1,
    away: S.yu.sleep ? 1 : 0.5,
    long: S.yu.long ? 1.5 : 1,
    yz: 1,
    price: 1,
    fpow: S.yu.party ? 8 : 5,
  };
  for (const u of U) if (S.up[u.id]) u.eff(m, S);
  if (S.yu.muscle) m.mot += 0.25;
  if (S.yu.nest) m.gold *= 0.75;
  if (S.yu.luck) m.crit += 0.05;
  if (S.yu.cosmo) m.all *= 2;
  if (S.yu.calm) m.all *= 3;
  if (S.yu.deep) m.all *= 4;
  if (S.yu.old) m.all *= 5;
  if (S.yu.thumb) m.tap *= 5;
  if (S.yu.sale) m.price *= 0.95;
  for (const f of FR) if (S.fr[f.id]) f.eff(m, S.fr[f.id]);
  if (S.stu.paws) m.tap *= 3;
  if (S.stu.sweet) m.yz += 0.25;
  if (S.stu.nova) m.all *= 3;
  if (S.stu.super) m.all *= 10;
  if (S.stu.cheap) m.price *= 0.9;
  const d = S.chd;
  if (d.quiet) m.all *= 1.25;
  if (d.plain) m.all *= 1.25;
  if (d.village) m.all *= 1.5;
  if (d.lazy) m.all *= 2;
  if (d.paws) m.tap *= 2;
  if (d.sticky) m.mot += 0.1;
  if (d.dear) m.price *= 0.95;
  if (d.cloudy) m.gold *= 0.85;
  m.mot = Math.min(0.9, m.mot);
  // utrudnienia trwającego wyzwania
  if (S.ch === 'lazy') m.all *= 0.01;
  if (S.ch === 'dear') m.price *= 10;
  if (S.ch === 'sticky') {
    m.fr *= 5;
    m.mot = 0;
  }
  if (S.ch === 'paws') m.b = m.b.map((x) => x * 0.1);
  level = levelOf(S);
  m.G = m.all * (1 + m.ach * nAch(S)) * (1 + yzB(S.yz)) * (1 + 0.1 * S.str) * (1 + 0.01 * level);
  m.each = B.map((b, i) => b.cps * m.b[i] * m.G);
  m.cps = m.each.reduce((a, c, i) => a + c * S.cnt[i], 0);
  M = m;
  dirty = false;
}
const tempo = () => 1 + rpm / M.max;
const boost = () => (buffs.frenzy ? 7 : 1) * (buffs.fever ? M.fpow : 1);
const spinV = () => (M.tap * M.G + M.pct * M.cps) * boost();
const tapV = () => (S.ch === 'quiet' ? 0 : spinV() * (buffs.tap ? 30 : 1));
const earn = (n) => {
  S.bank += n;
  S.run += n;
  S.all += n;
  S.voy += n;
};
const price = (i, n) => (B[i].cost * M.price * 1.15 ** S.cnt[i] * (1.15 ** n - 1)) / 0.15;
function maxBuy(i) {
  let n = Math.max(0, Math.floor(Math.log(S.bank / price(i, 1) * 0.15 + 1) / Math.log(1.15) + 1e-9));
  while (n > 0 && price(i, n) > S.bank) n--; // błąd zaokrąglenia nie może zablokować zakupu
  return n;
}
const nBuy = (i) => (amt === 'max' ? Math.max(1, maxBuy(i)) : amt);
const canBuild = (b) => S.ch !== 'village' || SHOP.indexOf(b) < 8;
const avail = () =>
  S.ch === 'plain' ? [] : U.filter((u) => !S.up[u.id] && u.req(S)).sort((a, b) => a.cost - b.cost);
function quest(t, n) {
  for (const q of S.q) if (q.t === t && q.p < q.n) q.p = Math.min(q.n, q.p + n);
}
function fillQ() {
  while (S.q.length < 3) {
    const o = Object.keys(QT).filter(
      (t) => !S.q.some((q) => q.t === t) && (!['gold', 'drops'].includes(t) || S.st.gold > 0),
    );
    const t = o[Math.floor(R() * o.length)];
    S.q.push({ t, n: QT[t][1](Math.min(20, S.ql)), p: 0 });
  }
}
const qReward = () => Math.max(30 * M.tap * M.G, M.cps * 240) * (S.yu.quest ? 2 : 1);
const qShells = () => 2 + (S.stu.shell ? 2 : 0);

// Kąpiel: yuzu za wszystko, co zebrano od ostatniego rejsu
// Do 500 sztuk potęga 0,4, dalej dwa razy wolniej, żeby kolejne rejsy miały sens.
const yzRaw = (v) => ((y) => (y <= 500 ? y : 500 * Math.sqrt(y / 500)))((v / 1e10) ** 0.4),
  yzNeed = (y) => 1e10 * (y <= 500 ? y : 500 * (y / 500) ** 2) ** 2.5,
  yzTotal = () => Math.floor(yzRaw(S.voy) * M.yz + 1e-9),
  yzGain = () => Math.max(0, yzTotal() - S.yz),
  yzNext = () => Math.max(0, yzNeed((S.yz + yzGain() + 1) / M.yz) - S.voy);
// Gwiezdny rejs: gwiazdy za całe yuzu, od 200 sztuk
const starsFor = (y) => (y < 200 ? 0 : Math.floor((y / 200) ** 0.6 + 1e-9)),
  starGain = () => starsFor(S.yz),
  starNext = () => Math.ceil(200 * (starGain() + 1) ** (1 / 0.6) - 1e-6) - S.yz;
const frCost = (f) => f.cost * ((S.fr[f.id] || 0) + 1);
