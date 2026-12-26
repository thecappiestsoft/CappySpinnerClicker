// Sterowanie: mysz, dotyk, klawiatura.
const pts = new Map(),
  pos = (e) => {
    const s = $('stage').getBoundingClientRect();
    return [e.clientX - s.left, e.clientY - s.top];
  };
const angle = (e) => {
  const r = $('spin').getBoundingClientRect();
  return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958;
};
// Stukać można w całą scenę, nie tylko w koło; przyciski na scenie działają osobno.
$('stage').onmousedown = (e) => {
  if (!e.target.closest('button,.pal')) e.preventDefault();
};
$('stage').onpointerdown = (e) => {
  if (e.button || e.target.closest('button,.pal')) return;
  $('spin').classList.remove('key');
  document.activeElement?.blur?.();
  pts.set(e.pointerId, angle(e));
  tap(...pos(e));
  if (Snd.ctx?.state === 'suspended') Snd.ctx.resume();
};
addEventListener('pointermove', (e) => {
  if (!pts.has(e.pointerId)) return;
  const a = angle(e),
    d = Math.abs(((a - pts.get(e.pointerId) + 540) % 360) - 180);
  pts.set(e.pointerId, a);
  rpm = Math.min(M.max, rpm + Math.min(d, 60) * M.max * 0.0006);
});
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => pts.delete(e.pointerId));
$('spin').onkeyup = () => $('spin').classList.add('key');
$('spin').onkeydown = (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!e.repeat) tap(FX.w / 2, FX.h / 2);
  }
};
addEventListener('keydown', (e) => {
  if (e.key === ' ' && document.activeElement === document.body && !document.querySelector('dialog[open]')) {
    e.preventDefault();
    if (!e.repeat) tap(FX.w / 2, FX.h / 2);
  }
});
$('fever').onpointerdown = (e) => {
  if (!e.button) fever();
};
$('fever').onclick = () => {
  if (energy < 1 && !buffs.fever) toast(L('Jeszcze chwila', 'Almost there'), L('Stukaj, aż pasek energii się zapełni', 'Keep tapping until the energy bar is full'));
};
$('fever').onkeydown = (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && energy >= 1) {
    e.preventDefault();
    fever();
  }
};
// Gdy palec jest na panelu, nie przebudowujemy list, bo kliknięcie by przepadło.
$('panel').addEventListener('pointerdown', () => {
  press = true;
});
for (const k of ['pointerup', 'pointercancel'])
  addEventListener(k, () =>
    setTimeout(() => {
      press = false;
    }, 60),
  );
addEventListener('blur', () => {
  press = false;
});
$('gold').onpointerdown = (e) => {
  e.preventDefault();
  catchGold();
};
$('gold').onclick = () => {
  if (goldLife > 0) catchGold();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    save();
    Snd.ctx?.suspend();
  } else Snd.ctx?.resume();
});
addEventListener('pagehide', save);
