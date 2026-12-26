// Testy danych i ekonomii. Skrypty gry są klasyczne, więc wczytujemy je do osobnego kontekstu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const files = [
  'data/lang',
  'data/format',
  'data/buildings',
  'data/upgrades',
  'data/yuzu',
  'data/meta',
  'data/quests',
  'data/cosmetics',
  'data/achievements',
  'data/news',
  'core/state',
  'core/economy',
];
const code = files.map((f) => readFileSync(new URL(`../src/scripts/${f}.js`, import.meta.url), 'utf8')).join('\n');

function game(lang = 'pl') {
  const context = vm.createContext({
    URLSearchParams,
    location: { search: '?lang=' + lang },
    document: { getElementById: () => null },
    matchMedia: () => ({ matches: false }),
  });
  vm.runInContext(code, context);
  return (expression) => vm.runInContext(expression, context);
}

test('liczby są skracane po polsku', () => {
  const run = game();
  assert.equal(run('fmt(15)'), '15');
  assert.equal(run('fmt(1100)'), '1,1 tys.');
  assert.equal(run('fmt(1e6)'), '1 mln');
  assert.equal(run('fmt(999.7)'), '1 tys.');
  assert.equal(game('en')('fmt(1100)'), '1.1 k');
});

test('identyfikatory zapisu są unikalne', () => {
  const run = game();
  for (const list of ['B', 'U', 'Y', 'A', 'FR', 'ST', 'CH', 'SK', 'HT', 'FM', 'FU', 'AC', 'SC', 'EF']) {
    assert.ok(run(`new Set(${list}.map(x => x.id)).size === ${list}.length`), list);
  }
});

test('każda ikona ma rysunek', () => {
  const run = game();
  const svg = readFileSync(new URL('../src/svg/icons.svg', import.meta.url), 'utf8');
  const icons = JSON.parse(
    run(
      'JSON.stringify([...B.map(b => b.id), ...U.map(u => u.icon), ...Y.map(y => y.icon), ...ST.map(y => y.icon), ...CH.map(y => y.icon), ...Object.values(QT).map(q => q[2])])',
    ),
  );
  for (const icon of new Set(icons)) assert.ok(svg.includes(`id="i-${icon}"`), icon);
});

test('cena budynku rośnie o 15%, a zakup hurtowy sumuje ceny', () => {
  const run = game();
  run('calc()');
  assert.ok(Math.abs(run('price(0, 1)') - 15) < 1e-6);
  assert.ok(Math.abs(run('price(0, 2)') - 15 * 2.15) < 1e-6);
});

test('ulepszenie podwaja produkcję budynku', () => {
  const run = game();
  run('S.cnt[0] = 10; calc()');
  const before = run('M.cps');
  run('S.up.capy0 = 1; calc()');
  assert.ok(Math.abs(run('M.cps') / before - 2) < 1e-9);
});

test('uszkodzony zapis nie psuje gry', () => {
  const run = game();
  assert.equal(run('clean(null).bank'), 0);
  assert.equal(run('clean({ bank: "x", cnt: [-1, 1e9], skin: "zly", q: [{ t: "toString" }] }).bank'), 0);
  assert.equal(run('clean({ cnt: [-1, 1e9] }).cnt[1]'), 5000);
  assert.equal(run('clean({ q: [{ t: "toString", n: 1, p: 0 }] }).q.length'), 0);
});

test('każdy strój i każdy przyjaciel ma rysunek', () => {
  const run = game();
  const svg = ['capybara', 'skins', 'hats', 'friends']
    .map((f) => readFileSync(new URL(`../src/svg/${f}.svg`, import.meta.url), 'utf8'))
    .join('');
  const ids = JSON.parse(
    run("JSON.stringify([...SK.map(x => x.id), ...HT.map(x => 'h-' + x.id), ...AC.map(x => 'a-' + x.id), ...FR.map(x => 'fr-' + x.id)])"),
  );
  for (const id of ids) assert.ok(svg.includes(`id="${id}"`), id);
});

test('kolejność budynków z wersji 1 się nie zmienia', () => {
  const run = game();
  assert.equal(
    run('B.slice(0, 13).map(b => b.id).join()'),
    'capy,tree,spring,melon,school,factory,train,temple,sub,rocket,galaxy,clock,portal',
  );
  assert.ok(run('B.length >= 26'));
});

test('zapis z wersji 1 wczytuje się w całości', () => {
  const run = game();
  const old = { v: 1, bank: 5e6, run: 2e13, all: 9e13, cnt: [60, 50, 40, 30, 20, 10, 5, 4, 3, 2, 1, 0, 0], up: { capy0: 1, syn3: 1, all2: 1 }, ach: { a_capy1: 1, a_pre0: 1 }, yz: 38, ys: 12, yu: { start: 1, nest: 1 }, skin: 'yuzu', hat: 'straw', sk: { orange: 1, yuzu: 1, h_orange: 1, h_straw: 1 }, q: [{ t: 'taps', n: 75, p: 10 }], ql: 3, sfx: false, mus: true, seen: 1, st: { taps: 900, turns: 5000, rpm: 700, gold: 9, fever: 4, quests: 3, baths: 2, breaks: 1, time: 9000, crit: 20 } };
  run(`S = clean(${JSON.stringify(old)}); calc()`);
  assert.equal(run('S.cnt.length'), run('B.length'));
  assert.equal(run('S.cnt.slice(0, 13).join()'), old.cnt.join());
  assert.equal(run('S.yz'), 38);
  assert.equal(run('S.skin + S.hat'), 'yuzustraw');
  assert.equal(run('Object.keys(S.up).length + Object.keys(S.ach).length + Object.keys(S.yu).length'), 7);
  assert.equal(run('S.voy'), old.all);
  assert.equal(run('yzGain()'), 0);
  assert.equal(run('S.sfx'), false);
  // ponowny zapis i odczyt niczego nie gubi
  assert.ok(run('JSON.stringify(clean(JSON.parse(JSON.stringify(S)))) === JSON.stringify(S)'));
});

test('zakup „Maks.” zawsze mieści się w zapasie', () => {
  const run = game();
  run('calc()');
  for (const bank of [15, 1e3, 32.25, 1e7, 3.3e12, 1e30])
    for (const i of [0, 5, 13]) assert.ok(run(`S.bank = ${bank}; maxBuy(${i}) === 0 || price(${i}, maxBuy(${i})) <= S.bank`));
});

test('yuzu: do następnego brakuje dokładnie tyle, ile pokazuje licznik', () => {
  const run = game();
  for (const v of [0, 5e10, 1e14, 1e20, 1e30]) {
    run(`S.voy = ${v}; S.yz = 0; calc()`);
    const g = run('yzGain()'),
      need = run('yzNext()');
    assert.equal(run(`S.voy = ${v} + ${need} * 1.000001; yzGain()`) > g, true, String(v));
    assert.equal(run(`S.voy = ${v} + ${need} * 0.99; yzGain()`), g, String(v));
  }
  assert.equal(run('starsFor(199)'), 0);
  assert.equal(run('starsFor(200)'), 1);
  assert.equal(run('S.yz = 200; starsFor(S.yz + starNext())'), 2);
  assert.equal(run('starsFor(S.yz + starNext() - 1)'), 1);
});

test('wyzwania zmieniają zasady, a nagroda zostaje', () => {
  const run = game();
  run('S.cnt[0] = 10; calc()');
  const cps = run('M.cps');
  assert.equal(run("S.ch = 'quiet'; calc(); tapV()"), 0);
  assert.ok(run("S.ch = 'lazy'; calc(); M.cps") < cps * 0.011);
  assert.equal(run("S.ch = 'plain'; S.bank = 1e9; avail().length"), 0);
  assert.ok(Math.abs(run("S.ch = ''; S.chd.lazy = 1; calc(); M.cps") / cps - 2) < 1e-9);
});

test('wersja angielska nie zawiera polskich liter', () => {
  const run = game('en');
  const text = run('JSON.stringify([B, U, Y, A, FR, ST, CH, NEWS, CATS])');
  assert.equal(text.match(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g), null);
});

test('skrypty strony razem nie powtarzają nazw globalnych', () => {
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => readFileSync(new URL('../src/' + m[1], import.meta.url), 'utf8'));
  assert.ok(all.length > 20);
  assert.doesNotThrow(() => new vm.Script(all.join('\n')));
});
