// Start gry. Ten plik musi być wczytany jako ostatni.
const ro = new ResizeObserver(() => FX.size());
ro.observe($('stage'));
function start() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY));
  } catch {}
  translate();
  S = clean(raw);
  $('segs').innerHTML = seg('#ffad33');
  $('lsegs').innerHTML = seg('#a6dc55');
  $('ysegs').innerHTML = seg('#ffe23d');
  $('seeds').innerHTML = [...Array(12)]
    .map((_, i) => `<ellipse cy="${i % 2 ? -40 : -24}" rx="3.2" ry="6" transform="rotate(${i * 30})"/>`)
    .join('');
  build();
  FX.size();
  restart();
  news();
  const gone = (Date.now() - S.seen) / 1000;
  if (gone > 5) away(gone);
  requestAnimationFrame((t) => {
    last = t;
    loop(t);
  });
}
// Dodanie do ekranu telefonu i gra bez internetu (tylko na stronie z https).
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
start();
