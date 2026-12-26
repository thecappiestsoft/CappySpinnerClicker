// Język gry. L('po polsku', 'in English') wybiera tekst; zmiana języka wczytuje stronę od nowa.
const LANG = (() => {
  try {
    const q = new URLSearchParams(location.search).get('lang') || localStorage.getItem('cappyspinner-jezyk');
    if (q === 'pl' || q === 'en') return q;
    return navigator.language.startsWith('pl') ? 'pl' : 'en';
  } catch {
    return 'pl';
  }
})();
const LOC = LANG === 'pl' ? 'pl-PL' : 'en-GB';
const L = (pl, en) => (LANG === 'pl' ? pl : en);
const dec = (n, min = 0, max = min) =>
  n.toLocaleString(LOC, { minimumFractionDigits: min, maximumFractionDigits: max });
