// Ulepszenia za yuzu. Zostają po kąpieli, znikają dopiero po Gwiezdnym rejsie.
const Y = [
  ['start', L('Ciepły start', 'Warm start'), L('Po kąpieli zaczynasz z 10 Kapibarkami i 5 Drzewkami', 'After a bath you start with 10 Capybaras and 5 Trees'), 1, 'capy'],
  ['nest', L('Złote gniazdo', 'Golden nest'), L('Złote pomarańcze o 25% częściej', 'Golden oranges 25% more often'), 4, 'gold'],
  ['sleep', L('Sen kapibary', 'Capybara nap'), L('Podczas przerwy zbierasz 100% zamiast 50%', 'While away you collect 100% instead of 50%'), 8, 'spring'],
  ['long', L('Długa radość', 'Long joy'), L('Bonusy ze złotych pomarańczy trwają o połowę dłużej', 'Golden orange bonuses last half as long again'), 12, 'star'],
  ['sale', L('Rabat sąsiedzki', 'Neighbour discount'), L('Budynki tańsze o 5%', 'Buildings 5% cheaper'), 20, 'tree'],
  ['muscle', L('Pamięć mięśni', 'Muscle memory'), L('Spinner od startu sam trzyma 25% tempa', 'The spinner keeps 25% speed from the start'), 30, 'motor'],
  ['quest', L('Hojna rada', 'Generous council'), L('Nagrody za zadania ×2', 'Quest rewards ×2'), 45, 'book'],
  ['luck', L('Czterolistna koniczyna', 'Four-leaf clover'), L('Szansa na supertraf +5%', 'Super hit chance +5%'), 70, 'star'],
  ['cosmo', L('Kosmiczne yuzu', 'Cosmic yuzu'), L('Cała produkcja ×2', 'All production ×2'), 120, 'galaxy'],
  ['thumb', L('Mandarynkowa rękawica', 'Tangerine glove'), L('Stuknięcia ×5', 'Taps ×5'), 200, 'spinner'],
  ['calm', L('Wieczny spokój', 'Eternal calm'), L('Cała produkcja ×3', 'All production ×3'), 400, 'temple'],
  ['party', L('Bal nad stawem', 'Pond ball'), L('Kapiszał daje ×8 zamiast ×5', 'Capy frenzy gives ×8 instead of ×5'), 900, 'heart'],
  ['deep', L('Głębokie źródło', 'Deep spring'), L('Cała produkcja ×4', 'All production ×4'), 2500, 'spring'],
  ['old', L('Prastare yuzu', 'Ancient yuzu'), L('Cała produkcja ×5', 'All production ×5'), 1e4, 'yuzu'],
].map(([id, name, desc, cost, icon]) => ({ id, name, desc, cost, icon }));
