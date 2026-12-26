// Medale. Każdy zwiększa całą produkcję.
const A = [];
const ach = (id, name, desc, ok) => A.push({ id, name, desc, ok });
B.forEach((b, i) =>
  [
    [1, L('Pierwszy krok', 'First step')],
    [50, L('Pół setki', 'Half a hundred')],
    [100, L('Setka', 'Hundred')],
    [200, L('Dwie setki', 'Two hundred')],
  ].forEach(([n, nm]) =>
    ach(`a_${b.id}${n}`, `${nm}: ${PAIR[i].toLowerCase()}`, `${b.name}: ${L('masz', 'own')} ${n}`, (s) => s.cnt[i] >= n),
  ),
);
[
  [1e3, L('Koszyk owoców', 'Fruit basket')],
  [1e5, L('Skrzynka', 'Crate')],
  [1e6, L('Milion!', 'A million!')],
  [1e9, L('Miliard!', 'A billion!')],
  [1e12, L('Bilion spokoju', 'A trillion of calm')],
  [1e15, L('Owocowy ocean', 'Fruit ocean')],
  [1e18, L('Pomarańczowa planeta', 'Orange planet')],
  [1e21, L('Cytrusowy wszechświat', 'Citrus universe')],
  [1e24, L('Sokowa mgławica', 'Juice nebula')],
  [1e27, L('Wielki Cytrus', 'The Great Citrus')],
  [1e30, L('Poza skalą', 'Off the scale')],
  [1e36, L('Kto to policzy?', 'Who is counting?')],
].forEach(([n, nm], k) => ach('a_all' + k, nm, L(`Zbierz łącznie ${fmt(n)}`, `Collect ${fmt(n)} in total`), (s) => s.all >= n));
[
  [100, L('Rozgrzewka', 'Warm-up')],
  [1e3, L('Tysiąc stuknięć', 'A thousand taps')],
  [5e3, L('Żelazny paluszek', 'Iron finger')],
  [2e4, L('Legenda stukania', 'Tapping legend')],
].forEach(([n, nm], k) => ach('a_tap' + k, nm, L(`Stuknij ${dec(n)} razy`, `Tap ${dec(n)} times`), (s) => s.st.taps >= n));
[
  [1e3, L('Karuzela', 'Carousel')],
  [1e4, L('Zawrót głowy', 'Dizzy')],
  [1e5, L('Oś świata', 'Axis of the world')],
].forEach(([n, nm], k) => ach('a_turn' + k, nm, L(`Zrób ${dec(n)} obrotów`, `Make ${dec(n)} spins`), (s) => s.st.turns >= n));
[
  [280, L('Szybko!', 'Fast!')],
  [600, L('Szybciej!', 'Faster!')],
  [1200, L('Turbo', 'Turbo')],
  [1900, L('Kapiświatło', 'Capylight')],
].forEach(([n, nm], k) => ach('a_rpm' + k, nm, L(`Osiągnij ${n} obr./min`, `Reach ${n} rpm`), (s) => s.st.rpm >= n));
[
  [1, L('Złota chwila', 'Golden moment')],
  [7, L('Siódemka', 'Lucky seven')],
  [27, L('Złota łapa', 'Golden paw')],
  [77, L('Złote serce', 'Heart of gold')],
].forEach(([n, nm], k) => ach('a_gold' + k, nm, L(`Złap złote pomarańcze: ${n}`, `Catch golden oranges: ${n}`), (s) => s.st.gold >= n));
[
  [1, L('Kapiszał!', 'Capy frenzy!')],
  [25, L('Dusza imprezy', 'Life of the party')],
].forEach(([n, nm], k) => ach('a_fev' + k, nm, L(`Uruchom kapiszał: ${n}`, `Start a frenzy: ${n}`), (s) => s.st.fever >= n));
[
  [3, L('Pomocna łapka', 'Helping paw')],
  [20, L('Solidna firma', 'Reliable company')],
  [60, L('Niezastąpiona kapibara', 'Irreplaceable capybara')],
].forEach(([n, nm], k) => ach('a_q' + k, nm, L(`Ukończ zadania: ${n}`, `Finish quests: ${n}`), (s) => s.st.quests >= n));
[
  [1, L('Pierwsza kąpiel', 'First bath')],
  [5, L('Stały gość', 'Regular guest')],
  [15, L('Mistrzostwo onsenu', 'Onsen mastery')],
].forEach(([n, nm], k) => ach('a_pre' + k, nm, L(`Weź kąpiel w onsenie: ${n}`, `Take onsen baths: ${n}`), (s) => s.st.baths >= n));
[
  [20, L('Początki warsztatu', 'Workshop basics')],
  [60, L('Majsterkowanie', 'Tinkering')],
  [120, L('Inżynieria spokoju', 'Calm engineering')],
  [200, L('Pełna skrzynka narzędzi', 'Full toolbox')],
].forEach(([n, nm], k) =>
  ach('a_up' + k, nm, L(`Miej naraz ${n} ulepszeń`, `Own ${n} upgrades at once`), (s) => Object.keys(s.up).length >= n),
);
ach(
  'a_break',
  L('Mądra kapibara', 'Wise capybara'),
  L('Wróć po co najmniej 10 minutach przerwy', 'Come back after a break of at least 10 minutes'),
  (s) => s.st.breaks >= 1,
);
// Od wersji 2: medale za postęp trwały
const many = (id, list, desc, val) =>
  list.forEach(([n, nm], k) => ach(id + k, nm, desc(n), (s) => val(s) >= n));
many(
  'a_lvl',
  [
    [5, L('Wprawna łapa', 'Skilled paw')],
    [15, L('Znawstwo łożysk', 'Bearing wisdom')],
    [30, L('Wielkie wirowanie', 'The great whirl')],
    [60, L('Spinner to ja', 'I am the spinner')],
  ],
  (n) => L(`Osiągnij ${n}. poziom spinnera`, `Reach spinner level ${n}`),
  levelOf,
);
many(
  'a_fr',
  [
    [1, L('Staw się zapełnia', 'Not alone in the pond')],
    [6, L('Zgrana paczka', 'Tight crew')],
    [12, L('Cały staw razem', 'The whole pond')],
  ],
  (n) => L(`Zaproś przyjaciół: ${n}`, `Invite friends: ${n}`),
  (s) => nFr(s),
);
ach('a_frmax', L('Na dobre i na złe', 'Through thick and thin'), L('Miej wszystkich przyjaciół na 5. poziomie', 'Have every friend at level 5'), (s) =>
  FR.every((f) => s.fr[f.id] >= FMAX),
);
many(
  'a_trip',
  [
    [1, L('Do gwiazd', 'To the stars')],
    [3, L('Kosmiczna rutyna', 'Cosmic routine')],
    [10, L('Druga strona nieba', 'Far side of the sky')],
  ],
  (n) => L(`Odbądź Gwiezdny rejs: ${n}`, `Go on star voyages: ${n}`),
  (s) => s.st.trips,
);
many(
  'a_ch',
  [
    [1, L('Pod prąd', 'Against the current')],
    [4, L('Lubię trudniej', 'I like it harder')],
    [8, L('Niewzruszony spokój', 'Unshakeable calm')],
  ],
  (n) => L(`Ukończ wyzwania: ${n}`, `Finish challenges: ${n}`),
  (s) => nCh(s),
);
many(
  'a_cos',
  [
    [15, L('Pełna szafa', 'Full wardrobe')],
    [40, L('Ikona stylu', 'Style icon')],
    [70, L('Muzeum mody', 'Fashion museum')],
  ],
  (n) => L(`Odblokuj rzeczy w Szafie: ${n}`, `Unlock wardrobe items: ${n}`),
  (s) => nCos(s),
);
many(
  'a_drop',
  [
    [50, L('Zręczne łapki', 'Quick paws')],
    [500, L('Owocobranie', 'Fruit harvest')],
  ],
  (n) => L(`Złap spadające owoce: ${n}`, `Catch falling fruit: ${n}`),
  (s) => s.st.drops,
);
many(
  'a_crit',
  [
    [50, L('Ale traf!', 'What a hit!')],
    [1000, L('Sam środek', 'Bullseye')],
  ],
  (n) => L(`Traf supertrafy: ${n}`, `Land super hits: ${n}`),
  (s) => s.st.crit,
);
ach('a_all26', L('Pełna wioska', 'Full village'), L('Miej naraz każdy rodzaj budynku', 'Own every kind of building at once'), (s) =>
  s.cnt.every((n) => n > 0),
);
