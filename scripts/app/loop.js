// Główna pętla, wiadomości i restart.
let press = false,
  last = 0,
  a1 = 0,
  a2 = 0,
  a3 = 0,
  a4 = 0,
  st = 0;
function loop(t) {
  const raw = (t - last) / 1000;
  last = t;
  const dt = Math.min(0.05, raw);
  if (raw > 5) away(raw);
  else step(Math.max(0, Math.min(raw, 5)));
  a1 += dt;
  a2 += dt;
  a3 += dt;
  a4 += dt;
  st += dt;
  if (a1 > 0.07) {
    a1 = 0;
    hud();
  }
  if (a2 > 0.25 && !press) {
    a2 = 0;
    ui();
  }
  if (a3 > 1 && !press) {
    a3 = 0;
    medals();
    // Zarządczyni kupuje ulepszenia warte najwyżej jedną piątą zapasu.
    if (S.stu.clerk) buyAll(S.bank * 0.2);
    hint();
  }
  if (a4 > 10) {
    a4 = 0;
    save();
    news();
  }
  if (st > ($('stage').dataset.amb ? 0.35 : 0.7) && !RM) {
    st = 0;
    $('stage').dataset.amb ? FX.weather() : FX.steam();
  }
  if (goldLife > 0) {
    if ((goldLife -= dt) <= 0) S.stu.catch ? catchGold() : ($('gold').hidden = true);
  } else if (S.ch !== 'cloudy' && (goldT -= dt) <= 0) {
    goldT = (60 + R() * 70) * M.gold;
    spawnGold();
  }
  // Po 20 minutach gry kapibara proponuje przerwę.
  if ((playT += dt) > 1200) {
    playT = 0;
    toast(
      L('Kapibara proponuje przerwę', 'The capybara suggests a break'),
      L('Rozprostuj się i napij wody. Pomarańcze zbiorą się same.', 'Stretch and drink some water. The oranges will collect themselves.'),
    );
    Snd.medal();
  }
  drawSpin(t, dt);
  FX.draw(dt);
  requestAnimationFrame(loop);
}
let ni = -1;
function news() {
  const l = NEWS.filter((n) => S.all >= n[0]);
  let i;
  do i = Math.floor(R() * l.length);
  while (i === ni && l.length > 1);
  ni = i;
  $('news').style.opacity = 0;
  setTimeout(() => {
    $('news').textContent = l[i][1];
    $('news').style.opacity = 1;
  }, 400);
}
// Podpowiedzi pierwszych kroków
function hint() {
  const t =
    S.st.taps < 12
      ? L('Stukaj w spinner!', 'Tap the spinner!')
      : !S.cnt.some((n) => n) && !S.st.baths && S.bank >= 15 && tab !== 'shop'
        ? L('Masz na Kapibarkę! Otwórz Sklep', 'You can afford a capybara! Open the Shop')
        : '';
  $('hint').hidden = !t;
  set($('hint'), 'textContent', t);
}
function restart() {
  buffs = {};
  energy = 0;
  rpm = 0;
  $('stage').classList.remove('fever');
  goldLife = 0;
  $('gold').hidden = true;
  for (const k in page) delete page[k];
  calc();
  looks(true);
  fillQ();
  dress();
  village();
  sound();
  hint();
  pals();
  upKey = '';
  ui(true);
  hud();
}
