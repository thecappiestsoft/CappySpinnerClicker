// Menu: dźwięk, język, zapis gry, informacje o CappySoft.pl.
function buildMenu() {
  const m = $('menu');
  for (const b of document.querySelectorAll('.menub'))
    b.onclick = () => {
      Snd.init();
      m.showModal();
    };
  $('menuX').onclick = () => m.close();
  m.onclick = (e) => {
    if (e.target === m) m.close();
  };
  for (const k of ['sfx', 'mus'])
    for (const b of document.querySelectorAll(`[data-snd=${k}]`))
      b.onclick = () => {
        S[k] = !S[k];
        Snd.init();
        sound();
      };
  for (const b of document.querySelectorAll('[data-lang]')) {
    b.setAttribute('aria-pressed', b.dataset.lang === LANG);
    b.onclick = () => {
      if (b.dataset.lang === LANG) return;
      save();
      try {
        localStorage.setItem('cappyspinner-jezyk', b.dataset.lang);
      } catch {}
      const u = new URL(location.href);
      u.searchParams.delete('lang');
      if (u.href === location.href) location.reload();
      else location.href = u.href;
    };
  }
  $('how').onclick = () =>
    ask(
      L('Jak grać?', 'How to play'),
      L(
        'Stukaj w spinner, zbieraj pomarańcze i kupuj budynki. Szybki spinner to większa produkcja. Zadania dają muszelki na przyjaciół i stroje. Gdy zrobi się wolno, weź kąpiel w onsenie: zaczniesz od nowa, ale z trwałą premią.',
        'Tap the spinner, collect oranges and buy buildings. A fast spinner means more production. Quests give shells for friends and outfits. When things slow down, take an onsen bath: you start over with a lasting bonus.',
      ),
      L('Jasne!', 'Got it!'),
    );
  $('exp').onclick = async () => {
    save();
    const c = btoa(JSON.stringify(S));
    $('code').value = c;
    try {
      await navigator.clipboard.writeText(c);
      note(L('Skopiowano. Zachowaj kod w bezpiecznym miejscu.', 'Copied. Keep the code somewhere safe.'));
    } catch {
      $('code').select();
      note(L('Zaznacz kod w polu i skopiuj.', 'Select the code in the box and copy it.'));
    }
  };
  $('imp').onclick = () => {
    let d;
    try {
      d = JSON.parse(atob($('code').value.trim()));
      if (!d || !Array.isArray(d.cnt)) throw 0;
    } catch {
      return note(L('To nie jest kod gry. Sprawdź, czy wklejono go w całości.', 'This is not a game code. Check that you pasted all of it.'));
    }
    ask(L('Wczytać ten zapis?', 'Load this save?'), L('Zastąpi obecną grę.', 'It will replace the current game.'), L('Wczytaj', 'Load'), () => {
      S = clean(d);
      S.seen = Date.now();
      $('code').value = '';
      restart();
      save();
      m.close();
    });
  };
  $('wipe').onclick = () =>
    ask(
      L('Zacząć od zera?', 'Start from zero?'),
      L('Zniknie cały postęp, razem z gwiazdami, przyjaciółmi, strojami i medalami.', 'All progress disappears, including stars, friends, outfits and medals.'),
      L('Zaczynam od nowa', 'Start over'),
      () => {
        const { sfx, mus } = S;
        S = fresh();
        S.sfx = sfx;
        S.mus = mus;
        restart();
        save();
        m.close();
      },
    );
  $('dlgN').onclick = () => $('dlg').close();
  let inst = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    inst = e;
    $('inst').hidden = false;
  });
  $('inst').onclick = () => {
    inst?.prompt();
    $('inst').hidden = true;
  };
}
const note = (t) => {
  $('mnote').textContent = t;
};
function sound() {
  Snd.sfx = S.sfx;
  Snd.mus = S.mus;
  Snd.set();
  for (const b of document.querySelectorAll('[data-snd]')) b.setAttribute('aria-pressed', S[b.dataset.snd]);
}
// Stałe napisy strony: polskie są w HTML, angielskie w data-en i data-en-label.
function translate() {
  document.documentElement.lang = LANG;
  if (LANG === 'pl') return;
  for (const e of document.querySelectorAll('[data-en]')) e.textContent = e.dataset.en;
  for (const e of document.querySelectorAll('[data-en-label]')) e.setAttribute('aria-label', e.dataset.enLabel);
  $('code').placeholder = 'Paste a save code here';
}
