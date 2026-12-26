// Rodzaje zadań: [opis, liczba wymagana na poziomie l, ikona].
const QT = {
  taps: [(n) => L(`Stuknij ${n} razy`, `Tap ${n} times`), (l) => 60 + l * 15, 'spinner'],
  turns: [(n) => L(`Zrób ${n} obrotów`, `Make ${n} spins`), (l) => 120 + l * 60, 'bearing'],
  buy: [(n) => L(`Kup budynki: ${n}`, `Buy buildings: ${n}`), (l) => 8 + l * 2, 'factory'],
  fast: [(n) => L(`Utrzymaj tempo ponad 80% przez ${n} s`, `Keep speed above 80% for ${n} s`), (l) => 10 + l * 2, 'motor'],
  crit: [(n) => L(`Traf supertrafy: ${n}`, `Land super hits: ${n}`), (l) => 3 + l, 'star'],
  gold: [(n) => L(`Złap złotą pomarańczę: ${n}`, `Catch golden oranges: ${n}`), (l) => 1 + Math.floor(l / 8), 'gold'],
  fever: [(n) => L(`Uruchom kapiszał: ${n}`, `Start a capy frenzy: ${n}`), (l) => 1 + Math.floor(l / 5), 'heart'],
  drops: [(n) => L(`Złap spadające owoce: ${n}`, `Catch falling fruit: ${n}`), (l) => 5 + Math.floor(l / 2), 'melon'],
};
