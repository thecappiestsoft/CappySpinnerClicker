// Ulepszenia za pomarańcze. up() dodaje jedno, series() całą serię.
const TIER = [
  [1, 10, L('na dobry początek', 'for a good start')],
  [5, 50, L('z witaminą C', 'with vitamin C')],
  [25, 500, L('na łożyskach', 'on bearings')],
  [50, 5e4, L('w trybie zen', 'in zen mode')],
  [100, 5e6, L('ze złota', 'made of gold')],
  [150, 5e8, L('z kosmosu', 'from space')],
  [200, 5e11, L('poza czasem', 'beyond time')],
  [250, 5e14, L('z krainy snów', 'from dreamland')],
  [300, 5e17, L('w wersji legendarnej', 'legendary edition')],
];
const U = [];
const up = (id, name, desc, cost, req, eff, icon, t = 0) => U.push({ id, name, desc, cost, req, eff, icon, t });
B.forEach((b, i) => {
  TIER.forEach(([n, c, nm], t) =>
    up(
      `${b.id}${t}`,
      `${PAIR[i]} ${nm}`,
      `${b.name}: ${L('produkcja', 'production')} ×2`,
      b.cost * c,
      (s) => s.cnt[i] >= n,
      (m) => (m.b[i] *= 2),
      b.id,
      Math.min(6, t),
    ),
  );
  if (i > 1)
    up(
      `syn${i}`,
      `${PAIR[i]} ${L('i przyjaciele', 'and friends')}`,
      `${b.name}: ${L('+0,5% za każdą Kapibarkę', '+0.5% per Little capybara')}`,
      b.cost * 1200,
      (s) => s.cnt[i] >= 15 && s.cnt[0] >= 15,
      (m, s) => (m.b[i] *= 1 + 0.005 * s.cnt[0]),
      b.id,
      3,
    );
});
const series = (id, icon, costs, names, desc, eff, req) =>
  costs.forEach((c, k) =>
    up(
      id + k,
      names[k] || `${names[0]} ${k + 1}`,
      desc[k] || desc[0],
      c,
      (s) => (k === 0 || s.up[id + (k - 1)]) && (req ? req(s, k) : s.run >= c * 0.3),
      (m, s) => eff(m, k, s),
      icon,
      Math.min(6, k),
    ),
  );
series(
  'tap',
  'spinner',
  [100, 500, 1e4, 1e5, 1e7, 1e9, 1e11, 1e13, 1e16, 1e19, 1e22],
  [
    L('Zwinny paluszek', 'Nimble finger'),
    L('Mocny kciuk', 'Strong thumb'),
    L('Dwa kciuki', 'Two thumbs'),
    L('Łapka kapibary', 'Capybara paw'),
    L('Trening nadgarstka', 'Wrist workout'),
    L('Złoty dotyk', 'Golden touch'),
    L('Dłoń mistrza', "Master's hand"),
    L('Palec przeznaczenia', 'Finger of destiny'),
    L('Uścisk łapy', 'Paw shake'),
    L('Dotyk komety', 'Comet touch'),
    L('Kosmiczny kciuk', 'Cosmic thumb'),
  ],
  [L('Stuknięcia i obroty dają ×2', 'Taps and spins give ×2')],
  (m) => (m.tap *= 2),
);
series(
  'pct',
  'spinner',
  [5e4, 5e6, 5e8, 5e10, 5e12, 5e14],
  [L('Wspólny rytm', 'Shared rhythm'), L('Fala uderzeniowa', 'Shock wave'), L('Rezonans', 'Resonance'), L('Echo źródeł', 'Echo of the springs'), L('Taniec łożysk', 'Dance of bearings'), L('Jedność z obrotem', 'One with the spin')],
  [L('Stuknięcie daje dodatkowo +1% produkcji na sekundę', 'Each tap also gives +1% of production per second')],
  (m) => (m.pct += 0.01),
);
series(
  'bear',
  'bearing',
  [300, 8e3, 4e5, 3e7, 4e9],
  [L('Kropla oliwki', 'Drop of oil'), L('Stalowe kulki', 'Steel balls'), L('Łożysko ceramiczne', 'Ceramic bearing'), L('Łożysko magnetyczne', 'Magnetic bearing'), L('Zero tarcia', 'Zero friction')],
  [L('Spinner zwalnia wolniej', 'The spinner slows down more slowly')],
  (m) => (m.fr *= 0.78),
);
series(
  'rpm',
  'bearing',
  [800, 3e4, 2e6, 2e8, 3e10, 5e12],
  [L('Wyższe obroty', 'Higher revs'), L('Turbo spinner', 'Turbo spinner'), L('Wirówka', 'Centrifuge'), L('Cyklon', 'Cyclone'), L('Huragan spokoju', 'Hurricane of calm'), L('Prędkość kapiświatła', 'Speed of capylight')],
  [L('Większe maksymalne obroty', 'Higher top speed')],
  (m, k) => (m.max += [150, 200, 250, 300, 400, 400][k]),
);
series(
  'mot',
  'motor',
  [2e3, 2e5, 2e7, 4e9, 8e11],
  [L('Chomik na etacie', 'Hamster on the payroll'), L('Silniczek', 'Little motor'), L('Napęd wodny', 'Water drive'), L('Napęd parowy', 'Steam drive'), L('Perpetuum kapibile', 'Perpetuum capybile')],
  [
    L('Spinner sam trzyma 15% tempa', 'The spinner keeps 15% speed by itself'),
    L('Spinner sam trzyma 30% tempa', 'The spinner keeps 30% speed by itself'),
    L('Spinner sam trzyma 45% tempa', 'The spinner keeps 45% speed by itself'),
    L('Spinner sam trzyma 60% tempa', 'The spinner keeps 60% speed by itself'),
    L('Spinner sam trzyma 75% tempa', 'The spinner keeps 75% speed by itself'),
  ],
  (m) => (m.mot += 0.15),
);
series(
  'gol',
  'gold',
  [77777, 7777777, 7.7e10, 7.7e13],
  [L('Szczęśliwy listek', 'Lucky leaf'), L('Złoty nos', 'Golden nose'), L('Złota lornetka', 'Golden binoculars'), L('Złoty deszcz', 'Golden rain')],
  [L('Złote pomarańcze pojawiają się o 20% częściej', 'Golden oranges appear 20% more often')],
  (m) => (m.gold *= 0.8),
);
series(
  'wis',
  'book',
  [9e3, 9e6, 9e9, 9e12, 9e15],
  [L('Mądrość starszych', 'Wisdom of elders'), L('Klub czytelniczy', 'Book club'), L('Kapifilozofia', 'Capyphilosophy'), L('Biblioteka spokoju', 'Library of calm'), L('Oświecenie', 'Enlightenment')],
  [L('Każdy medal daje dodatkowy +1% produkcji', 'Each medal gives another +1% production')],
  (m) => (m.ach += 0.01),
  (s, k) => Object.keys(s.ach).length >= [4, 12, 20, 30, 40][k],
);
series(
  'crit',
  'star',
  [2500, 6e5, 9e8, 9e11],
  [L('Szczęśliwy traf', 'Lucky hit'), L('Podwójne szczęście', 'Double luck'), L('Supertraf', 'Super hit'), L('Megatraf', 'Mega hit')],
  [L('Szansa na supertraf ×10: +3%', 'Chance of a ×10 super hit: +3%')],
  (m) => (m.crit += 0.03),
);
series(
  'fev',
  'heart',
  [2e4, 5e6, 2e9, 2e12],
  [L('Gorąca krew', 'Warm blood'), L('Dłuższy kapiszał', 'Longer frenzy'), L('Ciepłe serce', 'Warm heart'), L('Wieczna impreza', 'Endless party')],
  [L('Kapiszał trwa 4 s dłużej, a pasek ładuje się szybciej', 'Capy frenzy lasts 4 s longer and charges faster')],
  (m) => {
    m.fdur += 4;
    m.fch *= 1.2;
  },
);
series(
  'all',
  'sun',
  [1e5, 3e6, 1e8, 3e9, 1e11, 3e12, 1e14, 3e15, 1e17, 3e18, 1e20, 3e21, 1e23, 3e24, 1e26, 3e27],
  [
    L('Ładna pogoda', 'Nice weather'),
    L('Ciepły wiatr', 'Warm breeze'),
    L('Drzemka po obiedzie', 'After-lunch nap'),
    L('Miękka trawa', 'Soft grass'),
    L('Dobre maniery', 'Good manners'),
    L('Przyjaźń gatunków', 'Friendship of species'),
    L('Pełnia księżyca', 'Full moon'),
    L('Zorza', 'Aurora'),
    L('Deszcz meteorów', 'Meteor shower'),
    L('Kosmiczny spokój', 'Cosmic calm'),
    L('Harmonia sfer', 'Harmony of the spheres'),
    L('Absolutny luz', 'Absolute chill'),
    L('Złoty środek', 'Golden mean'),
    L('Wielka drzemka', 'The great nap'),
    L('Cisza gwiazd', 'Silence of stars'),
    L('Ostateczny relaks', 'Ultimate relax'),
  ],
  [L('Cała produkcja +20%', 'All production +20%')],
  (m) => (m.all *= 1.2),
);
