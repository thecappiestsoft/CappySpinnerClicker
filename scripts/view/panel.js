// Panel z zakładkami. Na telefonie to wysuwany arkusz ze stronami zamiast przewijania.
const TABS = [
  ['shop', L('Sklep', 'Shop'), 'shop'],
  ['ups', L('Ulepsz', 'Upgrade'), 'ups'],
  ['quests', L('Zadania', 'Quests'), 'list'],
  ['bath', 'Onsen', 'spring'],
  ['crew', L('Ekipa', 'Friends'), 'shell'],
  ['look', L('Szafa', 'Style'), 'hanger'],
  ['more', L('Medale', 'Medals'), 'cup'],
];
const SUBS = {
  bath: [
    ['bathe', L('Kąpiel', 'Bath'), 'spring'],
    ['yuzu', 'Yuzu', 'yuzu'],
    ['stars', L('Gwiazdy', 'Stars'), 'ustar'],
    ['chals', L('Wyzwania', 'Trials'), 'flag'],
  ],
  look: [
    ['skin', '', 'spinner'],
    ['frame', '', 'bearing'],
    ['hat', '', 'grad'],
    ['acc', '', 'bow'],
    ['fur', '', 'capy'],
    ['scene', '', 'eye'],
    ['fx', '', 'spark'],
  ].map(([k, , i]) => [k, CATS.find((c) => c.k === k).name, i]),
  more: [
    ['medals', L('Medale', 'Medals'), 'cup'],
    ['stats', L('Statystyki', 'Stats'), 'spinner'],
  ],
};
const sub = { bath: 'bathe', look: 'skin', more: 'medals' };
const PH = matchMedia('(max-width: 650px), (orientation: landscape) and (max-height: 500px)');
const LAND = matchMedia('(orientation: landscape) and (max-height: 500px)');
let tab = PH.matches && !LAND.matches ? null : 'shop',
  upKey = '',
  lookKey = '';
const page = {};
const set = (e, k, v) => {
    if (e[k] !== v) e[k] = v;
  },
  cls = (e, c, on) => {
    if (e.classList.contains(c) !== !!on) e.classList.toggle(c, !!on);
  };
const glyph = (n) =>
  ({
    grad: '<svg class="tic" viewBox="2 -100 98 50" aria-hidden="true"><use href="#h-grad"/></svg>',
    bow: '<svg class="tic" viewBox="36 -18 52 52" aria-hidden="true"><use href="#a-bow"/></svg>',
  })[n] || `<svg class="tic" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${n}"/></svg>`;

function openTab(k) {
  tab = k;
  $('body').scrollTop = 0;
  Snd.init();
  Snd.pop();
  ui(true);
}
// strzałki przełączają zakładki, jak w innych programach
const arrows = (box) =>
  box.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const l = [...box.children],
      n = l[(l.indexOf(document.activeElement) + d + l.length) % l.length];
    n.focus();
    n.click();
  });

function build() {
  $('tabs').innerHTML = TABS.map(
    ([k, n, i]) => `<button role="tab" id="t-${k}" data-t="${k}" aria-controls="p-${k}">${glyph(i)}<span>${n}</span></button>`,
  ).join('');
  for (const [k] of TABS) $('p-' + k).setAttribute('aria-labelledby', 't-' + k);
  $('tabs').onclick = (e) => {
    const k = e.target.closest('[data-t]')?.dataset.t;
    if (k) openTab(k === tab && PH.matches && !LAND.matches ? null : k);
  };
  arrows($('tabs'));
  for (const t in SUBS) {
    const box = $('sub-' + t);
    box.innerHTML = SUBS[t]
      .map(
        ([k, n, i]) =>
          `<button role="tab" data-s="${k}" id="s-${k}" aria-controls="v-${t === 'look' ? 'look' : k}" aria-label="${n}">${glyph(i)}<span>${n}</span></button>`,
      )
      .join('');
    box.onclick = (e) => {
      const k = e.target.closest('[data-s]')?.dataset.s;
      if (!k) return;
      sub[t] = k;
      openTab(t);
    };
    arrows(box);
  }
  const turn = (d) => {
    page[where()] = (page[where()] || 0) + d;
    Snd.pop();
    paging(true);
  };
  $('pgP').onclick = () => turn(-1);
  $('pgN').onclick = () => turn(1);
  // przesunięcie palcem w bok też zmienia stronę
  let sx = null,
    sy = 0;
  $('body').addEventListener('pointerdown', (e) => {
    sx = e.clientX;
    sy = e.clientY;
  });
  $('body').addEventListener('pointerup', (e) => {
    if (sx === null || !PH.matches || $('pager').hidden) return;
    const d = e.clientX - sx;
    sx = null;
    if (Math.abs(d) > 50 && Math.abs(d) > 2 * Math.abs(e.clientY - sy)) {
      swiped = performance.now();
      turn(d < 0 ? 1 : -1);
    }
  });
  let swiped = -1e9;
  $('body').addEventListener(
    'click',
    (e) => {
      if (performance.now() - swiped < 80) e.stopPropagation();
    },
    true,
  );
  for (const m of [PH, LAND])
    m.addEventListener('change', () => {
      if (!tab && (!PH.matches || LAND.matches)) tab = 'shop';
      ui(true);
    });

  $('amt').innerHTML = [1, 10, 100, 'max']
    .map((a) => `<button id="amt-${a}" data-a="${a}">${a === 'max' ? L('Maks.', 'Max') : '×' + a}</button>`)
    .join('');
  $('amt').onclick = (e) => {
    const a = e.target.dataset.a;
    if (a) {
      amt = a === 'max' ? a : +a;
      ui();
    }
  };
  $('list').innerHTML = SHOP.map(
    (b) =>
      `<button class="item" id="b-${b.id}" data-i="${b.i}">${icon(b.id)}<span><b></b><small></small><span class="pr"></span></span><em></em></button>`,
  ).join('');
  $('list').onclick = (e) => {
    const b = e.target.closest('[data-i]');
    if (b) {
      Snd.init();
      if (buy(+b.dataset.i)) bump(b);
      ui();
    }
  };
  $('ulist').onclick = (e) => {
    const b = e.target.closest('[data-u]');
    if (b) {
      Snd.init();
      buyUp(U.find((u) => u.id === b.dataset.u));
      ui();
    }
  };
  $('buyall').onclick = () => {
    Snd.init();
    const n = buyAll();
    n ? Snd.up() : Snd.no();
    if (n) toast(L('Kupione ulepszenia', 'Upgrades bought'), String(n));
    ui();
  };
  $('qlist').onclick = (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    const i = +b.dataset.q,
      q = S.q[i];
    if (!q || q.p < q.n) return;
    const v = qReward(),
      m = qShells();
    earn(v);
    S.sh += m;
    S.st.quests++;
    S.ql++;
    S.q.splice(i, 1);
    fillQ();
    Snd.init();
    Snd.medal();
    FX.burst(FX.w / 2, FX.h / 2, 30, 'conf');
    toast(L('Zadanie wykonane', 'Quest complete'), `+${oranges(v)}, ${shells(m)}`);
    save();
    ui(true);
  };
  $('ylist').onclick = (e) => {
    const y = Y.find((y) => y.id === e.target.closest('[data-y]')?.dataset.y);
    if (!y) return;
    if (S.yu[y.id] || S.yz - S.ys < y.cost) return Snd.no();
    S.ys += y.cost;
    S.yu[y.id] = 1;
    bought();
  };
  $('slist').onclick = (e) => {
    const x = ST.find((x) => x.id === e.target.closest('[data-x]')?.dataset.x);
    if (!x) return;
    if (S.stu[x.id] || S.str - S.sts < x.cost) return Snd.no();
    S.sts += x.cost;
    S.stu[x.id] = 1;
    FX.level();
    bought();
  };
  $('flist').onclick = (e) => {
    const f = FR.find((f) => f.id === e.target.closest('[data-f]')?.dataset.f);
    if (!f) return;
    Snd.init();
    const l = S.fr[f.id] || 0;
    if (l >= FMAX || S.sh < frCost(f)) return Snd.no();
    S.sh -= frCost(f);
    S.fr[f.id] = l + 1;
    dirty = true;
    Snd.friend();
    toast(f.name, l ? L(`Poziom ${l + 1}. Coraz lepiej!`, `Level ${l + 1}. Better and better!`) : L('Dołącza do stawu!', 'Joins the pond!'));
    pals(f.i);
    save();
    ui(true);
  };
  $('bathgo').onclick = () =>
    ask(
      L('Czas na kąpiel?', 'Time for a bath?'),
      L(
        `Oddajesz pomarańcze, budynki i ulepszenia, a dostajesz ${yzGain()} yuzu. Medale, stroje, przyjaciele i zakupy za yuzu zostają.`,
        `You give up oranges, buildings and upgrades and get ${yzGain()} yuzu. Medals, outfits, friends and yuzu purchases stay.`,
      ),
      L('Wskakuję', 'Jump in'),
      bath,
    );
  $('tripgo').onclick = () =>
    ask(
      L('Lecimy do gwiazd?', 'Off to the stars?'),
      L(
        `Oddajesz też yuzu i zakupy za yuzu, a dostajesz gwiazdy: ${starGain()}. Gwiazdy, medale, stroje, przyjaciele i wyzwania zostają na zawsze.`,
        `You also give up yuzu and yuzu purchases and get stars: ${starGain()}. Stars, medals, outfits, friends and trials stay forever.`,
      ),
      L('Startujemy', 'Lift off'),
      voyage,
    );
  $('clist').onclick = (e) => {
    const c = CH.find((c) => c.id === e.target.closest('[data-c]')?.dataset.c);
    if (!c || S.chd[c.id]) return;
    if (S.ch === c.id)
      return ask(
        L('Przerwać wyzwanie?', 'Stop the trial?'),
        L('Utrudnienie zniknie, a budynki zostaną. Nagrody nie będzie, ale zawsze można spróbować znowu.', 'The handicap goes away and your buildings stay. No prize, but you can always try again.'),
        L('Przerywam', 'Stop'),
        quitCh,
      );
    ask(
      c.name,
      L(
        `${c.desc}. Zaczynasz jak po kąpieli (yuzu do odebrania też dostaniesz). Cel: ${oranges(c.goal)}. Nagroda na zawsze: ${c.prize}.`,
        `${c.desc}. You start fresh, as after a bath (you also collect any waiting yuzu). Goal: ${oranges(c.goal)}. Prize for good: ${c.prize}.`,
      ),
      L('Zaczynam', 'Start'),
      () => startCh(c.id),
    );
  };
  $('cos').onclick = (e) => {
    const c = CATS.find((c) => c.k === sub.look),
      x = c.list.find((x) => x.id === e.target.closest('[data-k]')?.dataset.k);
    if (!x) return;
    Snd.init();
    if (!S.sk[c.pre + x.id]) {
      if (!x.cost || S.sh < x.cost) {
        Snd.no();
        return toast(x.name, x.cost ? L(`Brakuje muszelek: ${x.cost - S.sh}`, `Shells missing: ${x.cost - S.sh}`) : L('Warunek: ', 'To unlock: ') + x.how);
      }
      S.sh -= x.cost;
      S.sk[c.pre + x.id] = 1;
      Snd.friend();
    } else Snd.pop();
    S[c.k] = x.id;
    dress();
    squash = 1;
    save();
    ui(true);
  };
  $('pals').onpointerdown = (e) => {
    const p = e.target.closest('.pal');
    if (!p) return;
    e.stopPropagation();
    p.classList.remove('new');
    void p.offsetWidth;
    p.classList.add('new');
    Snd.init();
    Snd.pop();
  };
  buildMenu();
}
function bought() {
  dirty = true;
  Snd.up();
  save();
  ui(true);
}
function bump(b) {
  b.classList.remove('bump');
  void b.offsetWidth;
  b.classList.add('bump');
}

// klucz strony: zakładka i jej część
const where = () => tab + (sub[tab] || '');
const show = (e, on) => {
  if (e.hidden === on) e.hidden = !on;
};
const row = (a, ic, name, desc, pr, no, done) =>
  `<button class="item ${no ? 'no' : ''} ${done ? 'have' : ''}" ${a} ${done ? 'disabled' : ''}>${ic}<span><b>${name}</b><small>${desc}</small><span class="pr">${pr}</span></span></button>`;
const HAVE = L('Kupione', 'Owned');

function ui(full) {
  if (dirty) calc();
  const app = $('app');
  if (app.dataset.open !== String(tab ? 1 : 0)) app.dataset.open = tab ? 1 : 0;
  for (const [k] of TABS) {
    const on = k === tab;
    $('t-' + k).setAttribute('aria-selected', on);
    show($('p-' + k), on);
  }
  for (const t in SUBS)
    for (const [k] of SUBS[t]) {
      $('s-' + k).setAttribute('aria-selected', sub[t] === k);
      if (t !== 'look') show($('v-' + k), sub[t] === k);
    }
  const av = avail(),
    yLeft = S.yz - S.ys,
    sLeft = S.str - S.sts;
  const dots = {
    't-shop': tab !== 'shop' && SHOP.some((b) => canBuild(b) && S.bank >= price(b.i, 1) && !S.cnt[b.i]),
    't-ups': av.some((u) => u.cost <= S.bank),
    't-quests': S.q.some((q) => q.p >= q.n),
    's-bathe': yzGain() > Math.max(4, S.yz * 0.5),
    's-yuzu': Y.some((y) => !S.yu[y.id] && yLeft >= y.cost),
    's-stars': starGain() > Math.max(0, S.str * 0.5) || ST.some((x) => !S.stu[x.id] && sLeft >= x.cost),
    't-crew': FR.some((f) => (S.fr[f.id] || 0) < FMAX && S.sh >= frCost(f)),
  };
  dots['t-bath'] = dots['s-bathe'] || dots['s-yuzu'] || dots['s-stars'];
  for (const k in dots) cls($(k), 'dot', dots[k]);

  if (tab === 'shop') uiShop();
  if (tab === 'ups') uiUps(av, full);
  if (tab === 'quests') uiQuests();
  if (tab === 'bath') uiBath(full, yLeft, sLeft);
  if (tab === 'crew') uiCrew(full);
  if (tab === 'look') uiLook(full);
  if (tab === 'more') uiMore(full);
  paging(full);
}
function uiShop() {
  for (const b of $('amt').children) b.setAttribute('aria-pressed', b.dataset.a === String(amt));
  let hid = 0;
  SHOP.forEach((b, pos) => {
    const i = b.i,
      e = $('b-' + b.id),
      known = S.cnt[i] > 0 || S.all >= b.cost * 0.4 || pos < 2,
      on = (known || hid++ < 2) && canBuild(b);
    show(e, on);
    if (!on) return;
    const n = nBuy(i),
      p = price(i, n),
      sp = e.children[1].children;
    cls(e, 'no', S.bank < p);
    cls(e, 'lock', !known);
    set(sp[0], 'textContent', known ? b.name : '???');
    set(
      sp[1],
      'textContent',
      !known
        ? L('Jeszcze tajemnica', 'Still a secret')
        : S.cnt[i]
          ? `${fmt(M.each[i], 1)}/s, ${Math.round(((M.each[i] * S.cnt[i]) / M.cps) * 100)}% ${L('całości', 'of total')}`
          : `${b.desc}, ${fmt(M.each[i], 1)}/s`,
    );
    set(sp[2], 'textContent', (n > 1 ? `×${n}: ` : '') + fmt(p));
    set(e.children[2], 'textContent', S.cnt[i] ? String(S.cnt[i]) : '');
  });
}
function uiUps(av, full) {
  const l = av.slice(0, 24),
    key = l.map((u) => u.id).join();
  if (key !== upKey || full) {
    upKey = key;
    $('ulist').innerHTML =
      l.map((u) => row(`data-u="${u.id}"`, icon(u.icon, 't' + u.t), u.name, u.desc, fmt(u.cost))).join('') ||
      `<p class="note">${
        S.ch === 'plain'
          ? L('W tym wyzwaniu radzimy sobie bez ulepszeń.', 'In this trial we manage without upgrades.')
          : L('Na razie wszystko kupione. Dokup budynki, a pojawią się nowe ulepszenia.', 'Everything is bought for now. Get more buildings to unlock new upgrades.')
      }</p>`;
  }
  l.forEach((u, i) => cls($('ulist').children[i], 'no', S.bank < u.cost));
  set($('uinfo'), 'textContent', `${Object.keys(S.up).length} / ${U.length}`);
  $('buyall').disabled = !l.some((u) => u.cost <= S.bank);
}
function uiQuests() {
  const key = S.q.map((q) => q.t + q.n + (q.p >= q.n)).join();
  if ($('qlist').dataset.k !== key) {
    $('qlist').dataset.k = key;
    $('qlist').innerHTML = S.q
      .map(
        (q, i) =>
          `<div class="item ${q.p >= q.n ? 'done' : ''}">${icon(QT[q.t][2])}<span><b>${QT[q.t][0](q.n)}</b><span class="bar" role="img"><i></i></span></span><button class="pill go" data-q="${i}"></button></div>`,
      )
      .join('');
  }
  S.q.forEach((q, i) => {
    const e = $('qlist').children[i],
      bar = e.querySelector('.bar'),
      p = `${Math.floor(q.p)}/${q.n}`;
    bar.firstChild.style.transform = `scaleX(${q.p / q.n})`;
    bar.setAttribute('aria-label', p);
    e.lastChild.disabled = q.p < q.n;
    set(e.lastChild, 'textContent', q.p < q.n ? p : L('Odbierz', 'Collect'));
  });
  set($('qinfo'), 'textContent', L('Nagroda za każde: ', 'Reward for each: ') + `${oranges(qReward())}, ${shells(qShells())}.`);
}
function uiBath(full, yLeft, sLeft) {
  if (sub.bath === 'bathe') {
    const g = yzGain();
    set($('yzg'), 'textContent', '+' + fmt(g));
    $('bathgo').disabled = !g;
    set($('yzn'), 'textContent', L(`Do następnego yuzu brakuje ${oranges(yzNext())}.`, `Next yuzu in ${oranges(yzNext())}.`));
    set(
      $('yzh'),
      'textContent',
      L(
        `Zebrane yuzu: ${fmt(S.yz)}. Daje produkcję +${fmt(yzB(S.yz) * 100)}%, także po wydaniu.`,
        `Yuzu collected: ${fmt(S.yz)}. It gives +${fmt(yzB(S.yz) * 100)}% production, even after you spend it.`,
      ),
    );
  }
  if (sub.bath === 'yuzu') {
    set($('ynote'), 'textContent', L(`Yuzu do wydania: ${fmt(yLeft)}`, `Yuzu to spend: ${fmt(yLeft)}`));
    if (full)
      $('ylist').innerHTML = Y.map((y) =>
        row(`data-y="${y.id}"`, icon(y.icon, 't5'), y.name, y.desc, S.yu[y.id] ? HAVE : fmt(y.cost) + ' yuzu', yLeft < y.cost, S.yu[y.id]),
      ).join('');
  }
  if (sub.bath === 'stars') {
    const g = starGain();
    $('tripgo').disabled = !g;
    set(
      $('tripgo'),
      'textContent',
      g ? L(`Gwiezdny rejs: +${fmt(g)}`, `Star voyage: +${fmt(g)}`) : L('Gwiezdny rejs od 200 yuzu', 'Star voyage from 200 yuzu'),
    );
    set(
      $('snote'),
      'textContent',
      L(
        `Gwiazdy: ${fmt(S.str)}, do wydania ${fmt(sLeft)}. Każda daje na zawsze +10% produkcji. Do następnej brakuje ${fmt(starNext())} yuzu.`,
        `Stars: ${fmt(S.str)}, to spend: ${fmt(sLeft)}. Each gives +10% production forever. Next one in ${fmt(starNext())} yuzu.`,
      ),
    );
    if (full)
      $('slist').innerHTML = ST.map((x) =>
        row(`data-x="${x.id}"`, icon(x.icon, 't6'), x.name, x.desc, S.stu[x.id] ? HAVE : L('Gwiazdy: ', 'Stars: ') + x.cost, sLeft < x.cost, S.stu[x.id]),
      ).join('');
  }
  if (sub.bath === 'chals') {
    set(
      $('cnote'),
      'textContent',
      S.st.baths
        ? L(`Podejście z utrudnieniem, nagroda na zawsze. Ukończone: ${nCh(S)} z ${CH.length}.`, `A run with a twist, a prize for good. Done: ${nCh(S)} of ${CH.length}.`)
        : L('Wyzwania otworzą się po pierwszej kąpieli.', 'Trials open after your first bath.'),
    );
    if (full)
      $('clist').innerHTML = S.st.baths
        ? CH.map((c) =>
            row(
              `data-c="${c.id}"`,
              icon(c.icon, S.chd[c.id] ? 't5' : 't3'),
              c.name,
              c.desc,
              S.chd[c.id] ? L('Ukończone: ', 'Done: ') + c.prize : S.ch === c.id ? L('Trwa. Stuknij, aby przerwać', 'Running. Tap to stop') : `${L('Cel', 'Goal')} ${fmt(c.goal)}: ${c.prize}`,
              false,
              S.chd[c.id],
            ),
          ).join('')
        : '';
  }
}
function uiCrew(full) {
  set($('fnote'), 'textContent', L('Muszelki: ', 'Shells: ') + fmt(S.sh));
  if (!full && $('flist').dataset.k === String(S.sh)) return;
  $('flist').dataset.k = S.sh;
  $('flist').innerHTML = FR.map((f) => {
    const l = S.fr[f.id] || 0,
      c = frCost(f),
      top = l >= FMAX;
    return row(
      `data-f="${f.id}"`,
      `<svg class="ic fr ${l ? '' : 'off'}" viewBox="-6 -6 112 112" aria-hidden="true"><use href="#fr-${f.id}"/></svg>`,
      f.name,
      f.desc + (l ? '' : L(' na poziom', ' per level')),
      `<span class="pips" role="img" aria-label="${L('Poziom', 'Level')} ${l}/${FMAX}">${[...Array(FMAX)].map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>${top ? L('Komplet', 'Complete') : (l ? L('Rozwiń: ', 'Level up: ') : L('Zaproś: ', 'Invite: ')) + c}`,
      S.sh < c,
      top,
    );
  }).join('');
}
const VIEW = {
  skin: (x) => `<svg viewBox="-74 -74 148 148"><use href="#${x.id}"/></svg>`,
  frame: (x) =>
    `<svg viewBox="-255 -262 510 440"><use href="#shape" style="fill:${x.a};stroke:${x.a}"/><g transform="scale(.93)"><use href="#shape" style="fill:${x.b};stroke:${x.b}"/></g><circle r="100" style="fill:${x.a}"/><circle r="84" fill="#a8e6da"/></svg>`,
  hat: (x) => `<svg viewBox="-22 -130 150 140"><use href="#head"/><use href="#calm"/><use href="#h-${x.id}"/></svg>`,
  acc: (x) => `<svg viewBox="-96 -98 226 185"><use href="#head"/><use href="#calm"/><use href="#a-${x.id}"/></svg>`,
  fur: (x) =>
    `<svg viewBox="-96 -85 226 170" style="--furfill:${x.c[0]};${x.c.map((c, i) => `--f${i + 1}:${c}`).join(';')}"><use href="#head"/><use href="#calm"/></svg>`,
  scene: (x) => `<div class="mini" data-era="${x.era ?? 0}">${x.era === null ? '<b>?</b>' : ''}</div>`,
  fx: (x) =>
    `<svg viewBox="-24 -24 48 48">${[[-10, -8, 0.9], [11, -4, 1.1], [-1, 12, 0.8]]
      .map(([a, b, z], i) => {
        const c = x.col[i % x.col.length],
          t = `transform="translate(${a} ${b}) scale(${z})"`;
        if (x.k === 'f') return `<g ${t}><g transform="scale(.13)"><use href="#orange"/></g></g>`;
        if (x.k === 'bubble') return `<circle ${t} r="8" fill="#bfeaf5" stroke="#5cb8d6" stroke-width="2"/>`;
        if (x.k === 'spark') return `<path ${t} d="M0-10V10M-10 0H10M-7-7L7 7M7-7L-7 7" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
        return `<path ${t} d="${SHAPE[x.k]}" fill="${c}" stroke="#3a2015" stroke-opacity=".35" stroke-width="1"/>`;
      })
      .join('')}</svg>`,
};
function uiLook(full) {
  const c = CATS.find((c) => c.k === sub.look),
    have = c.list.filter((x) => S.sk[c.pre + x.id]).length,
    key = c.k + S[c.k] + have + '|' + S.sh;
  set($('lname'), 'textContent', `${c.name}: ${have} / ${c.list.length}`);
  set($('lsh'), 'textContent', L('Muszelki: ', 'Shells: ') + fmt(S.sh));
  if (!full && key === lookKey) return;
  lookKey = key;
  $('cos').innerHTML = c.list
    .map((x) => {
      const o = S.sk[c.pre + x.id];
      return `<button data-k="${x.id}" class="${o ? '' : x.cost ? 'buy' : 'lock'} ${!o && x.cost && S.sh >= x.cost ? 'can' : ''}" aria-pressed="${S[c.k] === x.id}">${VIEW[c.k](x)}${x.name}<small>${o ? '' : x.cost ? `${glyph('shell')}${x.cost}` : x.how}</small></button>`;
    })
    .join('');
}
function uiMore(full) {
  if (sub.more === 'medals') {
    set($('mh'), 'textContent', L(`Medale: ${nAch(S)} z ${A.length}. Każdy zwiększa produkcję.`, `Medals: ${nAch(S)} of ${A.length}. Each one boosts production.`));
    // zdobyte na początku, żeby było widać kolekcję
    if (full)
      $('medals').innerHTML = [...A]
        .sort((a, b) => (S.ach[b.id] || 0) - (S.ach[a.id] || 0))
        .map((a) => `<div class="${S.ach[a.id] ? 'got' : ''}"><b>${a.name}</b>${a.desc}</div>`)
        .join('');
    return;
  }
  $('stats').innerHTML = [
    [L('Zebrane łącznie', 'Collected in total'), fmt(S.all)],
    [L('Najwięcej na sekundę', 'Best per second'), fmt(S.st.best)],
    [L('Poziom spinnera', 'Spinner level'), level],
    [L('Stuknięcia', 'Taps'), fmt(S.st.taps)],
    [L('Obroty', 'Spins'), fmt(S.st.turns)],
    [L('Najwyższe tempo', 'Top speed'), Math.round(S.st.rpm) + L(' obr./min', ' rpm')],
    [L('Złote pomarańcze', 'Golden oranges'), S.st.gold],
    [L('Ukończone zadania', 'Quests done'), S.st.quests],
    [L('Kąpiele i rejsy', 'Baths and voyages'), `${S.st.baths} + ${S.st.trips}`],
    [L('Szafa', 'Wardrobe'), `${nCos(S)} / ${CATS.reduce((a, c) => a + c.list.length, 0)}`],
    [
      L('Czas gry', 'Time played'),
      Math.floor(S.st.time / 3600) + L(' godz. ', ' h ') + Math.floor((S.st.time / 60) % 60) + ' min',
    ],
  ]
    .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
    .join('');
}

// Telefon: tyle pozycji, ile mieści się na ekranie, reszta na kolejnych stronach.
let pgKey = '';
function paging(force) {
  const box = tab && [...$('p-' + tab).querySelectorAll('.pg')].find((e) => e.getClientRects().length);
  if (!PH.matches || !box) {
    show($('pager'), false);
    if (box) for (const e of box.children) cls(e, 'off', false);
    pgKey = '';
    return;
  }
  const l = [...box.children].filter((e) => !e.hidden),
    k = where(),
    key = [k, l.length, $('body').clientHeight, innerWidth, page[k], l[0]?.dataset.i ?? l[0]?.dataset.u].join();
  if (key === pgKey && !force) return;
  for (const e of l) cls(e, 'off', false);
  // pierwsze pozycje kolejnych stron, liczone z prawdziwych wysokości wierszy
  const split = () => {
    const st = getComputedStyle(box),
      gap = parseFloat(st.rowGap) || 0,
      cols = st.gridTemplateColumns.split(' ').length,
      max = box.clientHeight - parseFloat(st.paddingBottom),
      first = [0];
    let used = -gap;
    for (let i = 0; i < l.length; i += cols) {
      const h = Math.max(...l.slice(i, i + cols).map((e) => e.offsetHeight));
      if (used + gap + h > max + 1 && i > first.at(-1)) {
        first.push(i);
        used = -gap;
      }
      used += gap + h;
    }
    return first;
  };
  if (l.length) {
    show($('pager'), false);
    let f = split();
    if (f.length > 1) {
      show($('pager'), true);
      f = split();
    }
    const last = f.length - 1,
      p = (page[k] = Math.max(0, Math.min(last, page[k] || 0)));
    l.forEach((e, i) => cls(e, 'off', i < f[p] || i >= (f[p + 1] ?? l.length)));
    set($('pgT'), 'textContent', `${p + 1} / ${last + 1}`);
    $('pgP').disabled = p === 0;
    $('pgN').disabled = p === last;
  } else show($('pager'), false);
  pgKey = [k, l.length, $('body').clientHeight, innerWidth, page[k], l[0]?.dataset.i ?? l[0]?.dataset.u].join();
}
