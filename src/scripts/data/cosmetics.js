// Szafa: kategorie kosmetyki. Rzecz odblokowuje się za osiągnięcie (ok, how) albo za muszelki (cost).
const nAch = (s) => Object.keys(s.ach).length;
const nFr = (s) => FR.reduce((a, f) => a + (s.fr[f.id] ? 1 : 0), 0);
const nCh = (s) => Object.keys(s.chd).length;
const xpOf = (s) => s.st.turns + s.st.taps * 2;
const levelOf = (s) => Math.floor(Math.sqrt(xpOf(s) / 150));
const levelXp = (l) => l * l * 150;

const by = (ok, how) => ({ ok, how });
const free = by(() => 1, '');
const sh = (cost) => ({ ok: (s) => 0, how: '', cost });
const medal = (n) => by((s) => nAch(s) >= n, L(`${n} medali`, `${n} medals`));
const lvl = (n) => by((s) => levelOf(s) >= n, L(`${n}. poziom spinnera`, `Spinner level ${n}`));
const total = (n) => by((s) => s.all >= n, L(`${fmt(n)} łącznie`, `${fmt(n)} in total`));
const baths = (n) => by((s) => s.st.baths >= n, L(`Kąpiele: ${n}`, `Baths: ${n}`));
const trips = (n) => by((s) => s.st.trips >= n, L(`Gwiezdne rejsy: ${n}`, `Star voyages: ${n}`));
const chal = (n) => by((s) => nCh(s) >= n, L(`Wyzwania: ${n}`, `Challenges: ${n}`));
const crew = (n) => by((s) => nFr(s) >= n, L(`Przyjaciele: ${n}`, `Friends: ${n}`));
const own = (i, n) => by((s) => s.cnt[i] >= n, `${B[i].name}: ${n}`);

// Ramiona: na końcu kolory rozmycia przy szybkim obrocie, od środka na zewnątrz.
const SK = [
  ['orange', L('Pomarańcze', 'Oranges'), free, ['#f58a12', '#ffd79a', '#ffad33', '#ffd79a', '#f58a12']],
  ['melon', L('Arbuzy', 'Melons'), total(1e4), ['#5a9c55', '#e98a7c', '#f2545b', '#e98a7c', '#5a9c55']],
  ['mini', L('Kapibarki', 'Capybaras'), own(0, 25), ['#f7b733', '#d59a45', '#a4683a', '#d59a45', '#f7b733']],
  ['kiwi', 'Kiwi', medal(10), ['#7a5a2e', '#8fc93f', '#d9efa0', '#8fc93f', '#7a5a2e']],
  ['donut', L('Pączki', 'Donuts'), by((s) => s.st.quests >= 5, L('5 zadań', '5 quests')), ['#d99a5a', '#ff8fb8', '#ffc3da', '#ff8fb8', '#d99a5a']],
  ['moon', L('Księżyce', 'Moons'), by((s) => s.st.turns >= 1e4, L('10 tys. obrotów', '10,000 spins')), ['#8d95b8', '#c9cfe6', '#e9ecf8', '#c9cfe6', '#8d95b8']],
  ['planet', L('Planety', 'Planets'), medal(35), ['#4a2a80', '#a45ad0', '#ff9ad0', '#a45ad0', '#4a2a80']],
  ['yuzu', 'Yuzu', baths(1), ['#d9b400', '#fff3a0', '#ffe23d', '#fff3a0', '#d9b400']],
  ['coin', L('Szczere złoto', 'Pure gold'), by((s) => s.st.gold >= 27, L('27 złotych pomarańczy', '27 golden oranges')), ['#c98a00', '#ffe27a', '#ffc62e', '#ffe27a', '#c98a00']],
  ['lime', L('Limonki', 'Limes'), lvl(5), ['#4c9a3f', '#c9ee8a', '#8fd13f', '#c9ee8a', '#4c9a3f']],
  ['cookie', L('Ciastka', 'Cookies'), sh(6), ['#a8672f', '#d99a5a', '#e8b878', '#d99a5a', '#a8672f']],
  ['daisy', L('Stokrotki', 'Daisies'), sh(8), ['#ffffff', '#ffe98a', '#ffc62e', '#ffe98a', '#ffffff']],
  ['pizza', 'Pizza', sh(12), ['#c8843c', '#ffcf5e', '#e8553a', '#ffcf5e', '#c8843c']],
  ['sushi', 'Sushi', sh(15), ['#1f3b33', '#ffffff', '#ff8a5c', '#ffffff', '#1f3b33']],
  ['snow', L('Śnieżynki', 'Snowflakes'), by((s) => s.st.breaks >= 5, L('5 dłuższych przerw', '5 longer breaks')), ['#5aa9d6', '#cfeefb', '#ffffff', '#cfeefb', '#5aa9d6']],
  ['gem', L('Klejnoty', 'Gems'), chal(3), ['#0f7f8c', '#5fe0e6', '#c8fbff', '#5fe0e6', '#0f7f8c']],
  ['rainbow', L('Tęcze', 'Rainbows'), crew(12), ['#e8434f', '#ff9a1f', '#ffe23d', '#4fb86a', '#4a7fe8']],
  ['starry', L('Gwiazdy', 'Stars'), trips(1), ['#2a1657', '#7a5be0', '#ffe569', '#7a5be0', '#2a1657']],
].map(([id, name, u, col]) => ({ id, name, ...u, col }));
const HT = [
  ['orange', L('Pomarańcza', 'Orange'), free],
  ['straw', L('Słomkowy', 'Straw hat'), own(1, 25)],
  ['party', L('Imprezowy', 'Party hat'), by((s) => s.st.fever >= 5, L('5 kapiszałów', '5 frenzies'))],
  ['phones', L('Słuchawki', 'Headphones'), by((s) => s.st.taps >= 1500, L('1500 stuknięć', '1,500 taps'))],
  ['grad', L('Uczelniany', 'Graduate'), own(4, 10)],
  ['wizard', L('Czarodzieja', 'Wizard'), medal(25)],
  ['crown', L('Korona', 'Crown'), total(1e12)],
  ['wreath', L('Wianek', 'Flower crown'), sh(5)],
  ['cap', L('Z daszkiem', 'Cap'), lvl(8)],
  ['winter', L('Zimowa', 'Winter hat'), sh(8)],
  ['chef', L('Kucharska', "Chef's hat"), by((s) => s.st.quests >= 25, L('25 zadań', '25 quests'))],
  ['pirate', L('Piracki', 'Pirate hat'), own(8, 25)],
  ['ducky', L('Kaczuszka', 'Duckling'), crew(4)],
  ['berry', L('Truskawka', 'Strawberry'), sh(10)],
  ['halo', L('Aureola', 'Halo'), baths(10)],
  ['space', L('Hełm kosmiczny', 'Space helmet'), trips(1)],
].map(([id, name, u]) => ({ id, name, ...u }));
// Obudowa: [obrys, wnętrze], kolory albo wypełnienia z frames.svg
const FM = [
  ['wood', L('Drewno', 'Wood'), free, '#d9a865', '#fff1d6'],
  ['mint', L('Mięta', 'Mint'), lvl(3), '#3f9687', '#d9f5e4'],
  ['coral', L('Koral', 'Coral'), sh(5), '#d9486a', '#ffd9d2'],
  ['night', L('Noc', 'Night'), lvl(12), '#0d1a3d', '#3a5fa0'],
  ['candy', L('Cukierek', 'Candy'), sh(10), '#d92f55', 'url(#pcandy)'],
  ['check', L('Szachownica', 'Checkers'), by((s) => s.st.rpm >= 1900, L('1900 obr./min', '1,900 rpm')), '#1d1d28', 'url(#pcheck)'],
  ['neon', 'Neon', lvl(25), '#25f0d0', '#101830'],
  ['gold', L('Złoto', 'Gold'), by((s) => s.st.gold >= 77, L('77 złotych pomarańczy', '77 golden oranges')), '#a86f00', 'url(#ggold)'],
  ['rain', L('Tęcza', 'Rainbow'), chal(5), '#5a3a8a', 'url(#grain)'],
  ['space', L('Galaktyka', 'Galaxy'), trips(2), '#7a5be0', 'url(#pspace)'],
].map(([id, name, u, a, b]) => ({ id, name, ...u, a, b }));
// Futro: jasny wierzch, spód, cień, najciemniejszy, błysk, powieka
const FU = [
  ['nut', L('Kasztanowe', 'Chestnut'), free, ['#b9793f', '#94572b', '#6d3d22', '#5f3519', '#dba063', '#8a5230']],
  ['honey', L('Miodowe', 'Honey'), lvl(4), ['#e3ab5c', '#c4863a', '#96602a', '#7f4f20', '#f8d492', '#b57a35']],
  ['choco', L('Czekoladowe', 'Chocolate'), sh(5), ['#7d4c33', '#5c3422', '#40221a', '#351b14', '#a87455', '#54301f']],
  ['sand', L('Piaskowe', 'Sand'), lvl(10), ['#e6cba0', '#cba878', '#9c7c54', '#856845', '#fbebcd', '#bb9768']],
  ['frost', L('Śnieżne', 'Snow'), sh(12), ['#fbf8f2', '#dcd6cf', '#b0a89f', '#978f87', '#ffffff', '#cbc3bb']],
  ['grey', L('Szare', 'Grey'), medal(50), ['#a5a7b2', '#7f818f', '#5c5e6c', '#4c4e5b', '#cfd1da', '#737584']],
  ['pink', L('Różowe', 'Pink'), sh(15), ['#f7afc6', '#e288a5', '#b75f7e', '#9c4c69', '#ffdbe7', '#d3799a']],
  ['mint', L('Miętowe', 'Mint'), crew(8), ['#a5dfc7', '#74bfa2', '#4b9179', '#3c7763', '#d5f6ea', '#64ad91']],
  ['gold', L('Złote', 'Golden'), total(1e18), ['#ffdf6b', '#eeb21f', '#b67c00', '#966400', '#fff6c4', '#d99c0c']],
  ['astro', L('Gwiezdne', 'Starlight'), trips(3), ['#8b6be8', '#5335a6', '#332070', '#271859', '#c9b5ff', '#4a2f98']],
].map(([id, name, u, c]) => ({ id, name, ...u, c }));
const AC = [
  ['none', L('Bez dodatku', 'Nothing'), free],
  ['glasses', L('Okulary', 'Glasses'), by((s) => s.st.quests >= 10, L('10 zadań', '10 quests'))],
  ['sun', L('Słoneczne', 'Sunglasses'), sh(6)],
  ['scarf', L('Szalik', 'Scarf'), sh(6)],
  ['bow', L('Muszka', 'Bow tie'), lvl(7)],
  ['flower', L('Kwiat za uchem', 'Flower'), crew(2)],
  ['mono', L('Monokl', 'Monocle'), total(1e9)],
  ['snorkel', L('Maska do nurkowania', 'Snorkel'), own(8, 10)],
  ['medal', L('Medal', 'Medal'), medal(75)],
  ['cape', L('Peleryna', 'Cape'), chal(8)],
].map(([id, name, u]) => ({ id, name, ...u }));
// Krajobraz: numer zestawu barw (data-era) i pogoda na płótnie
const SC = [
  ['auto', L('Zmienia się z postępem', 'Changes as you progress'), free, null, ''],
  ['day', L('Słoneczny staw', 'Sunny pond'), total(1e5), '0', ''],
  ['dusk', L('Zachód słońca', 'Sunset'), total(1e8), '1', ''],
  ['night', L('Świetliki nocą', 'Firefly night'), total(1e11), '2', 'fire'],
  ['aurora', L('Zorza', 'Aurora'), total(1e15), '3', 'fire'],
  ['cosmos', L('Kosmos', 'Cosmos'), trips(1), '4', 'star'],
  ['sakura', L('Kwitnące wiśnie', 'Cherry blossom'), sh(10), 'sakura', 'petal'],
  ['winter', L('Śnieżna zima', 'Snowy winter'), sh(10), 'winter', 'snow'],
  ['autumn', L('Złota jesień', 'Golden autumn'), lvl(15), 'autumn', 'leaf'],
  ['tropic', L('Rajska plaża', 'Paradise beach'), sh(20), 'tropic', ''],
  ['candy', L('Cukierkowa kraina', 'Candy land'), chal(4), 'candy', 'bubble'],
].map(([id, name, u, era, amb]) => ({ id, name, ...u, era, amb }));
// Efekt stuknięcia: kształt cząsteczek i kolory
const EF = [
  ['fruit', L('Pomarańcze', 'Oranges'), free, 'f', ['#f58a12']],
  ['heart', L('Serduszka', 'Hearts'), by((s) => s.st.fever >= 10, L('10 kapiszałów', '10 frenzies')), 'heart', ['#ff4f8b', '#ff8fb8', '#e02f7b']],
  ['star', L('Gwiazdki', 'Stars'), by((s) => s.st.crit >= 100, L('100 supertrafów', '100 super hits')), 'star', ['#ffe23d', '#fff3a0', '#ffb81f']],
  ['petal', L('Płatki', 'Petals'), sh(6), 'petal', ['#ffc2d6', '#ff9ac0', '#ffe3ec']],
  ['bubble', L('Bąbelki', 'Bubbles'), baths(3), 'bubble', ['#e8fbff', '#bff0ff', '#ffffff']],
  ['note', L('Nutki', 'Notes'), sh(9), 'note', ['#7a5be0', '#e02f7b', '#0e5f60']],
  ['leaf', L('Listki', 'Leaves'), by((s) => s.st.taps >= 5e3, L('5000 stuknięć', '5,000 taps')), 'leaf', ['#5cb85c', '#8fd13f', '#e0862a']],
  ['snow', L('Śnieg', 'Snow'), sh(9), 'snow', ['#ffffff', '#dff4ff']],
  ['spark', L('Fajerwerki', 'Fireworks'), chal(2), 'spark', ['#ff4f8b', '#ffe23d', '#5cd6c0', '#ff9a1f', '#a45ad0']],
].map(([id, name, u, k, col]) => ({ id, name, ...u, k, col }));
// Kategorie: [pole w zapisie, przedrostek odblokowania, nazwa, lista]
const CATS = [
  ['skin', '', L('Ramiona', 'Arms'), SK],
  ['frame', 'f_', L('Obudowa', 'Frame'), FM],
  ['hat', 'h_', L('Czapki', 'Hats'), HT],
  ['acc', 'a_', L('Dodatki', 'Extras'), AC],
  ['fur', 'u_', L('Futro', 'Fur'), FU],
  ['scene', 's_', L('Widok', 'Scene'), SC],
  ['fx', 'x_', L('Efekty', 'Effects'), EF],
].map(([k, pre, name, list]) => ({ k, pre, name, list }));
const worn = (k) => CATS.find((c) => c.k === k).list.find((x) => x.id === S[k]);
const nCos = (s) => Object.keys(s.sk).length;
