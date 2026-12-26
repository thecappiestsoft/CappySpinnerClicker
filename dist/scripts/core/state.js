// Stan gry, zapis i jego walidacja.
const $ = (i) => document.getElementById(i),
  RM = matchMedia('(prefers-reduced-motion:reduce)').matches,
  R = Math.random,
  KEY = 'kapispinner-gra';
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fresh = () => ({
  v: 2,
  bank: 0,
  run: 0,
  all: 0,
  voy: 0, // zebrane od ostatniego Gwiezdnego rejsu, z tego liczy się yuzu
  cnt: B.map(() => 0),
  up: {},
  ach: {},
  yz: 0,
  ys: 0,
  yu: {},
  sh: 0, // muszelki
  fr: {}, // przyjaciele: poziom
  str: 0, // gwiazdy łącznie
  sts: 0, // gwiazdy wydane
  stu: {},
  ch: '', // trwające wyzwanie
  chd: {},
  skin: 'orange',
  frame: 'wood',
  hat: 'orange',
  acc: 'none',
  fur: 'nut',
  scene: 'auto',
  fx: 'fruit',
  sk: {},
  q: [],
  ql: 0,
  sfx: true,
  mus: true,
  seen: Date.now(),
  st: { taps: 0, turns: 0, rpm: 0, gold: 0, fever: 0, quests: 0, baths: 0, breaks: 0, time: 0, crit: 0, drops: 0, trips: 0, best: 0 },
});
// Wczytuje tylko znane pola o poprawnych typach, także z kodu wklejonego przez gracza.
function clean(d) {
  const s = fresh();
  if (!d || typeof d !== 'object') return s;
  const num = (x) => typeof x === 'number' && isFinite(x) && x >= 0;
  for (const k of ['bank', 'run', 'all', 'yz', 'ys', 'ql', 'seen', 'sh', 'str', 'sts']) if (num(d[k])) s[k] = d[k];
  for (const k of ['sfx', 'mus']) if (typeof d[k] === 'boolean') s[k] = d[k];
  if (Array.isArray(d.cnt)) s.cnt = B.map((_, i) => (num(d.cnt[i]) ? Math.min(5000, Math.floor(d.cnt[i])) : 0));
  for (const k in s.st) if (num(d.st?.[k])) s.st[k] = d.st[k];
  // Zapis z wersji 1 nie zna pola voy: wtedy jeszcze nie było rejsów.
  s.voy = num(d.voy) ? d.voy : s.all;
  FR.forEach((f) => num(d.fr?.[f.id]) && d.fr[f.id] >= 1 && (s.fr[f.id] = Math.min(FMAX, Math.floor(d.fr[f.id]))));
  ST.forEach((x) => d.stu?.[x.id] && (s.stu[x.id] = 1));
  CH.forEach((c) => d.chd?.[c.id] && (s.chd[c.id] = 1));
  if (CH.some((c) => c.id === d.ch) && !s.chd[d.ch]) s.ch = d.ch;
  U.forEach((u) => d.up?.[u.id] && (s.up[u.id] = 1));
  A.forEach((a) => d.ach?.[a.id] && (s.ach[a.id] = 1));
  Y.forEach((y) => d.yu?.[y.id] && (s.yu[y.id] = 1));
  for (const c of CATS) {
    for (const x of c.list) if (d.sk?.[c.pre + x.id]) s.sk[c.pre + x.id] = 1;
    // Założyć można tylko to, co jest już odblokowane.
    const x = c.list.find((x) => x.id === d[c.k]);
    if (x && (s.sk[c.pre + x.id] || x.ok(s))) s[c.k] = x.id;
  }
  if (Array.isArray(d.q))
    s.q = d.q
      .filter((q) => Object.hasOwn(QT, q?.t) && num(q.n) && q.n > 0 && num(q.p))
      .slice(0, 3)
      .map((q) => ({ t: q.t, n: q.n, p: q.p }));
  return s;
}
let S = fresh(),
  M,
  buffs = {},
  rpm = 0,
  ang = 12,
  energy = 0,
  amt = 1,
  squash = 0,
  goldT = 45,
  goldLife = 0,
  goldMax = 14,
  dirty = true,
  lastTap = 0,
  playT = 0,
  level = 0,
  wiped = false;
