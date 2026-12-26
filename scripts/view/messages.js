// Okno dialogowe i powiadomienia.
function ask(title, text, yes, fn) {
  $('dlgT').textContent = title;
  $('dlgP').textContent = text;
  $('dlgY').textContent = yes;
  $('dlgN').hidden = !fn;
  $('dlgY').onclick = () => {
    $('dlg').close();
    fn?.();
  };
  if (!$('dlg').open) $('dlg').showModal();
}
function toast(t, d) {
  const e = document.createElement('div'),
    b = document.createElement('b');
  b.textContent = t;
  e.append(b, d);
  $('toasts').append(e);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => e.classList.add('bye'), 3900);
  setTimeout(() => e.remove(), 4200);
}
