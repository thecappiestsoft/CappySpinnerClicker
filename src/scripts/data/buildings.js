// Budynki: [id, nazwa, opis, koszt bazowy, produkcja na sekundę, nazwa mnoga do ulepszeń].
// Identyfikatory i KOLEJNOŚĆ trafiają do zapisu gracza: nowe budynki dopisuj na końcu.
// W sklepie widać je według ceny (lista SHOP).
const B = [
  ['capy', L('Kapibarka', 'Little capybara'), L('Kulturalnie turla pomarańcze', 'Politely rolls oranges'), 15, 0.1, L('Kapibarki', 'Capybaras')],
  ['tree', L('Drzewko pomarańczowe', 'Orange tree'), L('Rośnie w rytmie spinnera', 'Grows to the beat of the spinner'), 100, 1, L('Drzewka', 'Trees')],
  ['spring', L('Gorące źródło', 'Hot spring'), L('Bulgocze i relaksuje', 'Bubbles and relaxes'), 1100, 8, L('Źródła', 'Springs')],
  ['melon', L('Pole arbuzów', 'Melon field'), L('Chrupiąca dywersyfikacja', 'Crunchy diversification'), 12e3, 47, L('Arbuzy', 'Melons')],
  ['school', L('Szkoła kapibar', 'Capybara school'), L('Uczy kręcić z głową', 'Teaches smart spinning'), 13e4, 260, L('Szkoły', 'Schools')],
  ['factory', L('Fabryka spinnerów', 'Spinner factory'), L('Łożyska prosto z taśmy', 'Bearings fresh off the belt'), 14e5, 1400, L('Fabryki', 'Factories')],
  ['train', L('Kapi-ekspres', 'Capy Express'), L('Zawsze spokojny, czasem punktualny', 'Always calm, sometimes on time'), 2e7, 7800, L('Ekspresy', 'Trains')],
  ['temple', L('Świątynia spokoju', 'Temple of calm'), L('Tu nawet cisza zarabia', 'Even silence earns here'), 33e7, 44e3, L('Świątynie', 'Temples')],
  ['sub', L('Łódź podwodna', 'Submarine'), L('Nurkuje po morskie mandarynki', 'Dives for sea tangerines'), 51e8, 26e4, L('Łodzie', 'Submarines')],
  ['rocket', L('Rakieta', 'Rocket'), L('Owoce w stanie nieważkości', 'Weightless fruit'), 75e9, 16e5, L('Rakiety', 'Rockets')],
  ['galaxy', L('Kapigalaktyka', 'Capy galaxy'), L('Kręci się od miliardów lat', 'Spinning for billions of years'), 1e12, 1e7, L('Galaktyki', 'Galaxies')],
  ['clock', L('Wehikuł czasu', 'Time machine'), L('Zbiera wczorajsze pomarańcze', "Picks yesterday's oranges"), 14e12, 65e6, L('Wehikuły', 'Time machines')],
  ['portal', L('Kapiwymiar', 'Capy dimension'), L('Wszystko jest tam kapibarą', 'Everything there is a capybara'), 17e13, 43e7, L('Kapiwymiary', 'Dimensions')],
  // od wersji 2: tańsze wchodzą w sklepie między poprzednie, droższe po nich
  ['stand', L('Stragan z sokiem', 'Juice stand'), L('Świeżo wyciskany spokój', 'Freshly squeezed calm'), 400, 3.2, L('Stragany', 'Juice stands')],
  ['hive', L('Pasieka', 'Bee garden'), L('Pszczoły pracują, kapibara nadzoruje', 'Bees work, the capybara supervises'), 4e3, 21, L('Pasieki', 'Bee gardens')],
  ['kite', L('Pracownia latawców', 'Kite workshop'), L('Łapie pomarańczowy wiatr', 'Catches the orange breeze'), 45e3, 120, L('Latawce', 'Kites')],
  ['band', L('Orkiestra bulgotek', 'Bubble orchestra'), L('Gra na bąbelkach w tonacji C', 'Plays bubbles in C major'), 45e4, 620, L('Orkiestry', 'Orchestras')],
  ['lab', L('Laboratorium soku', 'Juice lab'), L('Bada, ile soku jest w soku', 'Studies how juicy juice is'), 55e5, 3300, L('Laboratoria', 'Labs')],
  ['library', L('Biblioteka szeptów', 'Whisper library'), L('Same książki o drzemkach', 'Only books about naps'), 8e7, 19e3, L('Biblioteki', 'Libraries')],
  ['volcano', L('Ciepły wulkan', 'Cosy volcano'), L('Podgrzewa onsen dla całej wyspy', 'Heats the onsen for a whole island'), 6e15, 25e8, L('Wulkany', 'Volcanoes')],
  ['cloud', L('Miasto w chmurach', 'Cloud city'), L('Miękkie chodniki, miękkie prawo', 'Soft pavements, soft laws'), 5e17, 15e9, L('Chmury', 'Clouds')],
  ['park', L('Lunapark na Księżycu', 'Moon funfair'), L('Karuzela z niską grawitacją', 'A low-gravity carousel'), 5e19, 11e10, L('Lunaparki', 'Funfairs')],
  ['comet', L('Stajnia komet', 'Comet stable'), L('Ogony czesane codziennie', 'Tails brushed daily'), 6e21, 8e11, L('Komety', 'Comets')],
  ['hole', L('Przytulna czarna dziura', 'Cosy black hole'), L('Wciąga jak dobra książka', 'Pulls you in like a good book'), 8e23, 6e12, L('Czarne dziury', 'Black holes')],
  ['dream', L('Fabryka snów', 'Dream factory'), L('Produkuje drzemki najwyższej jakości', 'Makes premium naps'), 12e25, 45e12, L('Sny', 'Dreams')],
  ['cosmos', L('Kapiwszechświat', 'Capyverse'), L('Rozszerza się i ziewa', 'Expands and yawns'), 2e28, 35e13, L('Wszechświaty', 'Universes')],
].map(([id, name, desc, cost, cps, many], i) => ({ id, name, desc, cost, cps, many, i }));
const PAIR = B.map((b) => b.many);
const SHOP = [...B].sort((a, b) => a.cost - b.cost);
