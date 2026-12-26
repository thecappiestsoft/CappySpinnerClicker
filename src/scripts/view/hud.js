// Licznik, paski tempa i energii, poziom, wyzwanie, kraina.
function hud() {
  set($('bank'), 'textContent', fmt(Math.floor(S.bank)));
  set($('cps'), 'textContent', L(
    `${fmt(M.cps * tempo() * boost(), 1)} na sekundę, stuknięcie ${fmt(tapV(), 1)}`,
    `${fmt(M.cps * tempo() * boost(), 1)} per second, tap ${fmt(tapV(), 1)}`,
  ));
  const k = rpm / M.max;
  $('tempo').firstElementChild.style.transform = `scaleX(${k})`;
  set(
    $('tempo').lastElementChild,
    'textContent',
    `${Math.round(rpm)} ${L('obr./min, produkcja', 'rpm, production')} ×${dec(tempo(), 1)}`,
  );
  const f = buffs.fever ? buffs.fever / M.fdur : energy;
  $('zen').firstElementChild.style.transform = `scaleX(${f})`;
  set(
    $('zen').lastElementChild,
    'textContent',
    buffs.fever
      ? `${L('Kapiszał', 'Frenzy')} ×${M.fpow}: ${Math.ceil(buffs.fever)} s`
      : S.ch === 'cloudy'
        ? L('Dziś bez kapiszału', 'No frenzy today')
        : energy >= 1
          ? L('Gotowe! Naciśnij Kapiszał', 'Ready! Press Frenzy')
          : `${L('Energia', 'Energy')} ${Math.floor(energy * 100)}%`,
  );
  cls($('fever'), 'on', energy >= 1 && !buffs.fever);
  const l = [];
  if (buffs.frenzy) l.push(`${L('Produkcja', 'Production')} ×7: ${Math.ceil(buffs.frenzy)} s`);
  if (buffs.tap) l.push(`${L('Stuknięcia', 'Taps')} ×30: ${Math.ceil(buffs.tap)} s`);
  const h = l.map((x) => `<span>${x}</span>`).join('');
  if ($('buffs').innerHTML !== h) $('buffs').innerHTML = h;
  // poziom spinnera i trwające wyzwanie
  const a = levelXp(level),
    z = levelXp(level + 1);
  set($('lvl').lastElementChild, 'textContent', `${L('Poziom', 'Level')} ${level}`);
  $('lvl').firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, (xpOf(S) - a) / (z - a)))})`;
  const c = CH.find((c) => c.id === S.ch);
  if ($('chal').hidden !== !c) $('chal').hidden = !c;
  if (c) {
    $('chal').firstElementChild.style.transform = `scaleX(${Math.min(1, S.run / c.goal)})`;
    set($('chal').lastElementChild, 'textContent', `${c.name}: ${fmt(Math.floor(S.run))} / ${fmt(c.goal)}`);
  }
  if (goldLife > 0) cls($('gold'), 'late', goldLife < 4);
  const pick = worn('scene').era;
  const era = pick ?? (S.run >= 1e15 ? 4 : S.run >= 1e11 ? 3 : S.run >= 1e8 ? 2 : S.run >= 1e5 ? 1 : 0);
  if ($('stage').dataset.era !== String(era)) $('stage').dataset.era = era;
  Snd.hot = !!buffs.fever;
  Snd.whirr(document.hidden ? 0 : Math.min(1, rpm / 1200));
}
