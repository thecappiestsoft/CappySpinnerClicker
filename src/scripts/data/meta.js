// Postęp trwały: przyjaciele za muszelki, gwiazdy za Gwiezdny rejs, wyzwania.
// Przyjaciele: [id, imię, opis działania na poziom, cena bazowa w muszelkach, działanie (m, poziom)].
const FMAX = 5;
const FR = [
  ['duck', L('Kaczka Kwaczka', 'Quacky the duck'), L('Stuknięcia +25%', 'Taps +25%'), 2, (m, l) => (m.tap *= 1 + 0.25 * l)],
  ['turtle', L('Żółw Powolniak', 'Slowpoke the turtle'), L('Zbiory w czasie przerwy +20%', 'Harvest while away +20%'), 2, (m, l) => (m.away += 0.2 * l)],
  ['frog', L('Żaba Kumka', 'Ribbit the frog'), L('Kapibarki i Drzewka: produkcja ×2', 'Capybaras and Trees: production ×2'), 2, (m, l) => { m.b[0] *= 2 ** l; m.b[1] *= 2 ** l; }],
  ['snail', L('Ślimak Turbo', 'Turbo the snail'), L('Spinner sam trzyma +3% tempa', 'The spinner keeps +3% speed'), 3, (m, l) => (m.mot += 0.03 * l)],
  ['otter', L('Wydra Pluska', 'Splash the otter'), L('Spinner zwalnia o 8% wolniej', 'The spinner slows 8% less'), 3, (m, l) => (m.fr *= 0.92 ** l)],
  ['crab', L('Krab Szczypek', 'Pinchy the crab'), L('Bonusy ze złotych pomarańczy +10% czasu', 'Golden orange bonuses last +10%'), 3, (m, l) => (m.long += 0.1 * l)],
  ['heron', L('Czapla Celina', 'Celine the heron'), L('Złote pomarańcze o 5% częściej', 'Golden oranges 5% more often'), 4, (m, l) => (m.gold *= 0.95 ** l)],
  ['hedge', L('Jeż Igiełka', 'Needles the hedgehog'), L('Szansa na supertraf +1%', 'Super hit chance +1%'), 4, (m, l) => (m.crit += 0.01 * l)],
  ['owl', L('Sowa Mądralka', 'Brainy the owl'), L('Każdy medal +0,2% produkcji', 'Each medal +0.2% production'), 5, (m, l) => (m.ach += 0.002 * l)],
  ['koi', L('Karp Fortunat', 'Lucky the koi'), L('Yuzu z kąpieli +5%', 'Yuzu from baths +5%'), 6, (m, l) => (m.yz += 0.05 * l)],
  ['fire', L('Świetlik Iskierka', 'Sparky the firefly'), L('Kapiszał +1 s, ładuje się o 10% szybciej', 'Capy frenzy +1 s, charges 10% faster'), 6, (m, l) => { m.fdur += l; m.fch *= 1.1 ** l; }],
  ['axo', L('Aksolotl Uśmieszek', 'Smiley the axolotl'), L('Cała produkcja +20%', 'All production +20%'), 8, (m, l) => (m.all *= 1 + 0.2 * l)],
].map(([id, name, desc, cost, eff], i) => ({ id, name, desc, cost, eff, i }));

// Gwiazdy: zostają na zawsze.
const ST = [
  ['paws', L('Gwiezdne łapki', 'Star paws'), L('Stuknięcia ×3', 'Taps ×3'), 1, 'spinner'],
  ['pack', L('Wyprawka', 'Starter pack'), L('Każdy start z 20 sztukami czterech najtańszych budynków', 'Always start with 20 of the four cheapest buildings'), 1, 'gift'],
  ['shell', L('Szczęśliwa muszla', 'Lucky shell'), L('Zadania dają o 2 muszelki więcej', 'Quests give 2 more shells'), 2, 'shell'],
  ['sweet', L('Słodkie yuzu', 'Sweet yuzu'), L('Yuzu z kąpieli +25%', 'Yuzu from baths +25%'), 2, 'yuzu'],
  ['night', L('Długa noc', 'Long night'), L('Zbiory z przerwy do 24 godzin zamiast 8', 'Collect up to 24 hours away instead of 8'), 3, 'clock'],
  ['diary', L('Pamiętnik mechanika', "Mechanic's diary"), L('Łożyska, obroty i silniki zostają po kąpieli', 'Bearings, revs and motors stay after a bath'), 3, 'bearing'],
  ['catch', L('Sprytna wydra', 'Clever otter'), L('Wydra sama łapie złote pomarańcze, gdy Ty nie zdążysz', 'The otter catches golden oranges you miss'), 4, 'gold'],
  ['auto', L('Kapitan kapiszał', 'Captain Frenzy'), L('Pełny pasek energii sam uruchamia kapiszał', 'A full energy bar starts the frenzy by itself'), 4, 'heart'],
  ['nova', L('Nowa', 'Nova'), L('Cała produkcja ×3', 'All production ×3'), 5, 'sun'],
  ['clerk', L('Zaradna zarządczyni', 'Handy steward'), L('Tanie ulepszenia kupują się same', 'Cheap upgrades buy themselves'), 6, 'book'],
  ['cheap', L('Hurtownia Mleczna Droga', 'Milky Way wholesale'), L('Budynki tańsze o 10%', 'Buildings 10% cheaper'), 8, 'factory'],
  ['super', L('Supernowa', 'Supernova'), L('Cała produkcja ×10', 'All production ×10'), 15, 'galaxy'],
].map(([id, name, desc, cost, icon]) => ({ id, name, desc, cost, icon }));

// Wyzwania: podejście z utrudnieniem, które trwa do zebrania celu. Nagroda zostaje na zawsze.
const CH = [
  ['quiet', L('Cicha woda', 'Still waters'), L('Stuknięcia kręcą, ale nie dają pomarańczy', 'Taps spin but give no oranges'), 1e12, L('cała produkcja +25%', 'all production +25%'), 'spring'],
  ['paws', L('Tylko łapki', 'Paws only'), L('Budynki dają 10% produkcji', 'Buildings give 10% production'), 1e12, L('stuknięcia ×2', 'taps ×2'), 'spinner'],
  ['plain', L('Po prostu', 'Plain and simple'), L('Bez ulepszeń ze sklepu', 'No shop upgrades'), 1e11, L('cała produkcja +25%', 'all production +25%'), 'book'],
  ['sticky', L('Miód w łożysku', 'Honey in the bearing'), L('Spinner zwalnia pięć razy szybciej i sam się nie kręci', 'The spinner slows five times faster and never spins by itself'), 1e14, L('spinner sam trzyma +10% tempa', 'the spinner keeps +10% speed'), 'hive'],
  ['dear', L('Drogi targ', 'Pricey market'), L('Budynki dziesięć razy droższe', 'Buildings cost ten times more'), 1e15, L('budynki tańsze o 5%', 'buildings 5% cheaper'), 'stand'],
  ['cloudy', L('Pochmurny dzień', 'Cloudy day'), L('Bez złotych pomarańczy i kapiszału', 'No golden oranges and no frenzy'), 1e16, L('złote pomarańcze o 15% częściej', 'golden oranges 15% more often'), 'cloud'],
  ['village', L('Mała wioska', 'Small village'), L('Tylko osiem najtańszych budynków', 'Only the eight cheapest buildings'), 1e16, L('cała produkcja +50%', 'all production +50%'), 'tree'],
  ['lazy', L('Wielka leniwość', 'The great laziness'), L('Cała produkcja sto razy mniejsza', 'All production one hundred times smaller'), 1e18, L('cała produkcja ×2', 'all production ×2'), 'dream'],
].map(([id, name, desc, goal, prize, icon]) => ({ id, name, desc, goal, prize, icon }));
