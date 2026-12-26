// Akcje gracza i zdarzenia: stuknięcie, krok symulacji, zakupy, kapiszał, złote pomarańcze, kąpiel, medale.
function tap(x, y) {
  const crit = R() < M.crit,
    v = tapV() * (crit ? 10 : 1);
  earn(v);
  S.st.taps++;
  quest('taps', 1);
  rpm = Math.min(M.max, rpm + M.max * 0.055);
  squash = 1;
  if (S.ch !== 'cloudy' && !buffs.fever) energy = Math.min(1, energy + 0.007 * M.fch);
  Snd.init();
  if (crit) {
    S.st.crit++;
    quest('crit', 1);
    Snd.crit();
    shake = 8;
  } else Snd.tap(rpm / M.max);
  if (x != null) {
    if (v) FX.text('+' + fmt(v, 1), x, y, crit);
    FX.burst(x, y, crit ? 16 : 3, crit ? 'conf' : 'tap');
    FX.ring(x, y);
  }
  if (S.st.taps === 12) hint();
}
function step(dt) {
  if (dirty) calc();
  rpm = Math.max(M.max * M.mot, rpm - (5 + rpm * M.fr) * dt);
  const t = (rpm / 60) * dt;
  S.st.turns += t;
  quest('turns', t);
  if (rpm > S.st.rpm) S.st.rpm = rpm;
  if (rpm > M.max * 0.8) quest('fast', dt);
  const v = M.cps * tempo() * boost();
  earn(t * 0.2 * spinV() + v * dt);
  if (v > S.st.best) S.st.best = v;
  S.st.time += dt;
  for (const k in buffs)
    if ((buffs[k] -= dt) <= 0) {
      delete buffs[k];
      if (k === 'fever') $('stage').classList.remove('fever');
    }
  if (!buffs.fever && S.ch !== 'cloudy') energy = Math.min(1, energy + (rpm / M.max) * 0.012 * M.fch * dt);
  if (S.stu.auto && energy >= 1) fever();
  if (levelOf(S) > level) levelUp();
}
function levelUp() {
  const old = level;
  calc();
  if (!old) return;
  toast(L(`Spinner: poziom ${level}`, `Spinner level ${level}`), L('Cała produkcja +1%', 'All production +1%'));
  Snd.up();
  FX.level();
}
function buy(i) {
  if (!canBuild(B[i])) return false;
  const n = nBuy(i),
    p = price(i, n);
  if (S.bank < p) {
    Snd.no();
    return false;
  }
  S.bank -= p;
  S.cnt[i] += n;
  quest('buy', n);
  dirty = true;
  Snd.buy();
  village(i);
  return true;
}
function buyUp(u) {
  if (!u || S.up[u.id] || S.bank < u.cost) {
    Snd.no();
    return false;
  }
  S.bank -= u.cost;
  S.up[u.id] = 1;
  dirty = true;
  Snd.up();
  return true;
}
// Kupuje od najtańszego, dopóki starcza pomarańczy; kupione ulepszenie może odsłonić następne.
function buyAll(limit = S.bank) {
  let n = 0,
    u;
  while ((u = avail()[0]) && u.cost <= Math.min(S.bank, limit) && n < 400) {
    S.bank -= u.cost;
    S.up[u.id] = 1;
    n++;
  }
  if (n) dirty = true;
  return n;
}
function fever() {
  if (energy < 1 || buffs.fever) return;
  energy = 0;
  buffs.fever = M.fdur;
  S.st.fever++;
  quest('fever', 1);
  rpm = M.max;
  $('stage').classList.add('fever');
  Snd.init();
  Snd.fever();
  shake = 12;
  const r = $('stage').getBoundingClientRect();
  FX.burst(r.width / 2, r.height / 2, 60, 'conf');
  toast(L('Kapiszał!', 'Capy frenzy!'), L('Wszystko', 'Everything') + ' ×' + M.fpow);
}
function spawnGold() {
  goldLife = goldMax;
  const g = $('gold');
  g.classList.remove('late');
  g.style.left = 15 + R() * 70 + '%';
  g.style.top = 22 + R() * 45 + '%';
  g.hidden = false;
  Snd.note(1200, 0, 0.5, 0.05, 'sine', 1900);
}
function catchGold() {
  const g = $('gold'),
    r = g.getBoundingClientRect(),
    s = $('stage').getBoundingClientRect();
  g.hidden = true;
  goldLife = 0;
  S.st.gold++;
  quest('gold', 1);
  Snd.init();
  Snd.gold();
  shake = 8;
  FX.burst(r.left - s.left + 42, r.top - s.top + 42, 40, 'gold');
  const k = M.long,
    x = R();
  if (R() < 0.25) gainShells(1);
  if (x < 0.38) {
    buffs.frenzy = 30 * k;
    toast(L('Złota godzina', 'Golden hour'), L('Cała produkcja ×7', 'All production ×7'));
  } else if (x < 0.68) {
    const v = Math.max(50 * M.tap * M.G, Math.min(S.bank * 0.15 + M.cps * 60, M.cps * 900));
    earn(v);
    toast(L('Skarb!', 'Treasure!'), '+' + oranges(v));
  } else if (x < 0.85) {
    buffs.tap = 12 * k;
    toast(L('Superłapka', 'Super paw'), L('Stuknięcia ×30. Stukaj!', 'Taps ×30. Tap away!'));
  } else rain(14 * k);
}
const oranges = (v) => fmt(v) + L(' pomarańczy', ' oranges');
const shells = (n) => L(`muszelki: ${n}`, n === 1 ? '1 shell' : `${n} shells`);
function gainShells(n) {
  S.sh += n;
  toast(L('Muszelki!', 'Shells!'), '+' + n + L('. Wydasz je na przyjaciół i stroje', '. Spend them on friends and outfits'));
}
function rain(n) {
  n = Math.round(n * 1.7);
  if (RM) {
    const v = n * 0.6 * Math.max(8 * M.tap * M.G, M.cps * 25);
    S.st.drops += Math.round(n * 0.6);
    quest('drops', Math.round(n * 0.6));
    earn(v);
    toast(L('Owocowy deszcz', 'Fruit rain'), '+' + oranges(v));
    return;
  }
  toast(L('Owocowy deszcz', 'Fruit rain'), L('Łap, ile się da!', 'Catch as many as you can!'));
  for (let i = 0; i < n; i++)
    setTimeout(() => {
      const b = document.createElement('button');
      b.className = 'drop';
      b.setAttribute('aria-label', L('Złap owoc', 'Catch the fruit'));
      b.style.left = R() * 86 + '%';
      b.style.animationDuration = 3 + R() * 2 + 's';
      const y = R() < 0.12;
      b.innerHTML = `<svg viewBox="-74 -74 148 148"><use href="#${y ? 'melon' : 'orange'}"/></svg>`;
      b.onpointerdown = (e) => {
        e.stopPropagation();
        const v = (y ? 5 : 1) * Math.max(8 * M.tap * M.G, M.cps * 25);
        earn(v);
        S.st.drops++;
        quest('drops', 1);
        const s = $('stage').getBoundingClientRect();
        FX.text('+' + fmt(v), e.clientX - s.left, e.clientY - s.top, y);
        FX.burst(e.clientX - s.left, e.clientY - s.top, 8, 'fruit');
        Snd.pop();
        b.remove();
      };
      b.onanimationend = () => b.remove();
      $('stage').append(b);
    }, i * 380);
}
// Wspólny początek nowego podejścia po kąpieli, rejsie i starcie wyzwania
function freshRun() {
  S.bank = S.run = 0;
  S.cnt = B.map(() => 0);
  const keep = S.stu.diary ? /^(bear|rpm|mot)\d+$/ : null;
  for (const id in S.up) if (!keep?.test(id)) delete S.up[id];
  buffs = {};
  energy = 0;
  rpm = 0;
  goldLife = 0;
  $('gold').hidden = true;
  $('stage').classList.remove('fever');
  if (S.yu.start) {
    S.cnt[0] = 10;
    S.cnt[1] = 5;
  }
  if (S.stu.pack) for (const b of SHOP.slice(0, 4)) S.cnt[b.i] = 20;
  calc();
  village();
}
function takeYuzu() {
  // Stroje zdobyte za liczbę budynków zostają po kąpieli.
  looks();
  const g = yzGain();
  S.yz += g;
  S.st.baths++;
  return g;
}
function bath() {
  if (!yzGain()) return;
  const g = takeYuzu();
  S.ch = '';
  FX.wash('bath');
  freshRun();
  Snd.bath();
  toast(
    L('Ach, jak ciepło!', 'Ah, so warm!'),
    L(`+${g} yuzu na zawsze`, `+${g} yuzu for good`),
  );
  gainShells(3);
  save();
  ui(true);
}
function voyage() {
  const g = starGain();
  if (!g) return;
  looks();
  S.str += g;
  S.st.trips++;
  S.yz = S.ys = S.voy = 0;
  S.yu = {};
  S.ch = '';
  FX.wash('trip');
  freshRun();
  Snd.trip();
  toast(L('Witaj wśród gwiazd!', 'Welcome to the stars!'), L(`Nowe gwiazdy: ${g}`, `New stars: ${g}`));
  gainShells(10);
  save();
  ui(true);
}
function startCh(id) {
  if (yzGain()) takeYuzu();
  else looks();
  S.ch = id;
  FX.wash('bath');
  freshRun();
  Snd.bath();
  toast(CH.find((c) => c.id === id).name, L('Wyzwanie rozpoczęte. Powodzenia!', 'Challenge started. Good luck!'));
  save();
  ui(true);
}
function quitCh() {
  S.ch = '';
  dirty = true;
  save();
  ui(true);
}
function checkCh() {
  const c = CH.find((c) => c.id === S.ch);
  if (!c || S.run < c.goal) return;
  S.ch = '';
  S.chd[c.id] = 1;
  dirty = true;
  Snd.fever();
  FX.burst(FX.w / 2, FX.h / 2, 80, 'conf');
  toast(L('Wyzwanie ukończone: ', 'Challenge complete: ') + c.name, L('Na zawsze: ', 'For good: ') + c.prize);
  gainShells(10);
}
const SAY = {
  skin: L('Nowe ramiona', 'New arms'),
  frame: L('Nowa obudowa', 'New frame'),
  hat: L('Nowa czapka', 'New hat'),
  acc: L('Nowy dodatek', 'New extra'),
  fur: L('Nowe futro', 'New fur'),
  scene: L('Nowy widok', 'New scene'),
  fx: L('Nowy efekt', 'New effect'),
};
function looks(quiet) {
  let n = 0;
  for (const c of CATS)
    for (const x of c.list)
      if (!S.sk[c.pre + x.id] && x.ok(S)) {
        S.sk[c.pre + x.id] = 1;
        if (x.how) {
          n++;
          if (!quiet && n < 3) toast(`${SAY[c.k]}: ${x.name}`, L('Czeka w Szafie', 'Waiting in Style'));
        }
      }
  return n;
}
function medals() {
  checkCh();
  let n = 0;
  for (const a of A)
    if (!S.ach[a.id] && a.ok(S)) {
      S.ach[a.id] = 1;
      n++;
      if (n < 3) toast(L('Medal: ', 'Medal: ') + a.name, a.desc);
    }
  if (n) {
    dirty = true;
    Snd.medal();
  }
  if (looks() || n) ui(true);
}
function save() {
  if (wiped) return;
  S.seen = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
}
const lasted = (sec) =>
  sec < 3600
    ? Math.round(sec / 60) + ' min'
    : dec(sec / 3600, 0, 1) + L(' godz.', ' h');
function away(sec) {
  // zbiory z czasu, gdy gra była zamknięta lub w tle
  if (dirty) calc();
  const max = (S.stu.night ? 24 : 8) * 3600,
    v = M.cps * Math.min(sec, max) * M.away;
  earn(v);
  if (sec >= 600) S.st.breaks++;
  if (v > 0 && sec >= 60 && !$('dlg').open) {
    let p = L(
      `Przerwa trwała ${lasted(sec)}, a kapibary uzbierały ${oranges(v)}.`,
      `The break lasted ${lasted(sec)} and the capybaras collected ${oranges(v)}.`,
    );
    if (sec > max) p += ' ' + L(`Zbierają najwyżej przez ${lasted(max)}`, `They collect for up to ${lasted(max)}.`).replace(/\.?$/, '.');
    ask(L('Miło Cię widzieć!', 'Good to see you!'), p, L('Super!', 'Great!'));
  }
}
