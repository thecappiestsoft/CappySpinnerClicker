// Rysowanie spinnera, kapibary, przyjaciół i wioski.
const eyes = {
  calm: '<use href="#calm"/>',
  bliss: '<use href="#bliss"/>',
  dizzy: '<g transform="translate(55 -45) scale(.75)"><g id="sw"><use href="#dizzy"/></g></g>',
};
let mood = 'calm',
  blink = 3;
function seg(col) {
  return [...Array(9)]
    .map(
      (_, i) =>
        `<path d="M0-13L11-46Q0-57-11-46z" fill="${col}" stroke="${col}" stroke-width="5" stroke-linejoin="round" transform="rotate(${i * 40})"/>`,
    )
    .join('');
}
function dress() {
  const k = worn('skin'),
    f = worn('frame'),
    fur = worn('fur');
  fur.c.forEach((c, i) => document.documentElement.style.setProperty('--f' + (i + 1), c));
  $('spin').style.setProperty('--fa', f.a);
  $('spin').style.setProperty('--fb', f.b);
  cls($('spin'), 'neon', f.id === 'neon');
  $('lobes').innerHTML = [0, 120, 240]
    .map(
      (a) => `<g transform="rotate(${a}) translate(0 -165)"><circle r="75" style="fill:var(--fa)"/><use href="#${k.id}"/></g>`,
    )
    .join('');
  $('blur').innerHTML =
    '<circle r="184" stroke="#f3dcb2" stroke-width="130"/>' +
    k.col.map((c, i) => `<circle r="${109 + i * 28}" stroke="${c}" stroke-width="29"/>`).join('');
  $('hat').innerHTML = `<use href="#h-${S.hat}"/>`;
  $('acc').innerHTML = `<use href="#a-${S.acc}"/>`;
  $('stage').dataset.amb = worn('scene').amb;
}
function drawSpin(t, dt) {
  ang = (ang + rpm * 6 * dt) % 360;
  const k = rpm / M.max,
    b = Math.max(0, Math.min(1, (rpm - 230) / 300));
  $('rot').setAttribute('transform', `rotate(${ang})`);
  $('shade').setAttribute('transform', `rotate(${ang})`);
  $('blur').setAttribute('opacity', b * 0.92);
  $('rot').setAttribute('opacity', 1 - b * 0.8);
  squash = Math.max(0, squash - dt * 6);
  blink -= dt;
  if (blink < -0.14) blink = 2 + R() * 4;
  const m = buffs.fever || k > 0.93 ? 'dizzy' : k > 0.5 || blink < 0 ? 'bliss' : 'calm';
  if (m !== mood) $('eyes').innerHTML = eyes[(mood = m)];
  if (RM) return;
  const z = Math.sin(squash * 3.14),
    sc = 1 - z * 0.035;
  $('grab').setAttribute('transform', `scale(${sc})`);
  $('capy').setAttribute(
    'transform',
    `translate(0 ${80 * z * 0.12}) scale(${1 + z * 0.05} ${1 - z * 0.12}) rotate(${Math.sin(t / 160) * 4 * k})`,
  );
  $('hat').setAttribute(
    'transform',
    `translate(0 ${-Math.abs(Math.sin(t / 110)) * 9 * k - z * 14}) rotate(${Math.sin(t / 130) * 8 * k} 48 -66)`,
  );
  $('sw')?.setAttribute('transform', `rotate(${(t / 2) % 360})`);
  shake = Math.max(0, shake - dt * 30);
  $('spin').style.transform = shake ? `translate(${(R() - 0.5) * shake}px,${(R() - 0.5) * shake}px)` : '';
}
// i: budynek właśnie kupiony, podskakuje w wiosce
function village(i = -1) {
  const w = S.cnt[0] && !RM ? Math.min(5, 1 + Math.floor(S.cnt[0] / 10)) : 0;
  // Pokazujemy najwyżej 12 rodzajów (8 na telefonie), inaczej ikony byłyby nieczytelne.
  $('village').innerHTML =
    SHOP.filter((b) => S.cnt[b.i])
      .slice(PH.matches ? -8 : -12)
      .map(
        (b) =>
          `<div class="${b.i === i ? 'new' : ''}"><svg viewBox="0 0 48 48"><use href="#i-${b.id}"/></svg><b>${S.cnt[b.i]}</b></div>`,
      )
      .join('') +
    [...Array(w)]
      .map(
        (_, i) =>
          `<div class="walk" style="animation-delay:${-i * 5.3}s"><svg viewBox="0 0 48 48" style="animation-delay:${-i * 0.13}s"><use href="#i-capy"/></svg></div>`,
      )
      .join('');
}
// Miejsca przyjaciół na wodzie: [od lewej w %, od dołu w % sceny]
const SPOT = [[6, 27], [90, 29], [15, 34], [82, 36], [4, 40], [95, 41], [22, 25], [75, 24], [12, 20], [88, 19], [28, 18], [70, 17]];
function pals(i = -1) {
  $('pals').innerHTML = FR.filter((f) => S.fr[f.id])
    .map(
      (f) =>
        `<div class="pal ${f.i === i ? 'new' : ''}" data-f="${f.i}" style="--x:${SPOT[f.i][0]}%;--y:${SPOT[f.i][1]}%;--d:${(-f.i * 0.47).toFixed(2)}s"><svg viewBox="0 0 100 100"><use href="#fr-${f.id}"/></svg></div>`,
    )
    .join('');
}
