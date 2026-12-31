# CappySpinnerClicker

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappySpinnerClicker na CappySoft.pl](https://cappysoft.pl/2026/12/26/cappyspinnerclicker/)

Gra typu clicker z kapibarą w fidget spinnerze, po polsku i angielsku. Czysty HTML, CSS i JavaScript, bez frameworków i bez zależności npm.

🎮 **Zagraj:** https://app.cappysoft.pl/CappySpinnerClicker/ (komputer, tablet, telefon; można dodać do ekranu głównego, potem działa też bez internetu)

![Kapibara w spinnerze, staw z przyjaciółmi i sklep](docs/cappyspinnerclicker.png)

## Co jest w grze

- 26 budynków, od kapibarki po kosmos, i 324 ulepszenia
- **Kąpiel** w onsenie zaczyna grę od nowa w zamian za yuzu, czyli stałą premię i 14 ulepszeń
- **Gwiezdny rejs** (od 200 yuzu) daje gwiazdy i 12 najmocniejszych ulepszeń
- 12 zwierzaków w ekipie, każdy z 5 poziomami, 8 wyzwań ze stałą nagrodą, zadania i 166 medali
- Szafa z 84 rzeczami: ramiona i korpus spinnera, czapki, dodatki, futra, sceny i efekty
- Osobny układ na telefon (pionowo i poziomo) z polami dotyku od 44 px
- Spacja lub Enter zamiast myszy; przy włączonym w systemie ograniczeniu ruchu animacje są wyłączone


## Uruchomienie

Żeby tylko zagrać, otwórz `dist/index.html` w przeglądarce. Serwer nie jest potrzebny.

Do pracy nad kodem potrzebny jest Node.js 20 lub nowszy (`npm install` nie jest konieczne):

```bash
npm run dev
```

Gra działa wtedy pod adresem http://localhost:5173 i buduje się od nowa przy każdym odświeżeniu strony.

| Polecenie       | Działanie                                          |
| --------------- | -------------------------------------------------- |
| `npm run dev`   | serwer deweloperski (port zmienisz zmienną `PORT`) |
| `npm run build` | składa `src/` w gotową stronę w `dist/`            |
| `npm test`      | testy danych, ekonomii i zapisu gry                |
| `npm run test:przegladarka` | pełna rozgrywka, zapis i układ na 8 rozmiarach ekranu w Chrome lub Edge |

Zmiany wprowadzaj w `src/`. Katalog `dist/` jest przy każdym buildzie usuwany i tworzony od nowa.

## Struktura

```text
src/
  index.html         szkielet strony
  styles/            base, stage (scena), panel, dialog, responsive
  svg/               grafika: capybara, icons, skins, hats, friends, scene
  static/            ikony, manifest i sw.js (działanie bez internetu)
  scripts/
    data/            treść gry: język, budynki, ulepszenia, ekipa, gwiazdy, wyzwania, medale, stroje, zadania, wiadomości
    core/            stan i zapis, ekonomia, akcje gracza, dźwięk
    view/            spinner, efekty, panel, licznik, komunikaty, menu
    app/             pętla gry, sterowanie, start
tools/               build, serwer deweloperski, ikona i sterowanie Chrome w testach
tests/               testy (node:test) i test w przeglądarce
dist/                gotowa wersja do wgrania na dowolny hosting
```

Skrypty są klasyczne (bez `import`), dzięki czemu gra działa także po dwukrotnym kliknięciu pliku. Dzielą wspólny zakres globalny, więc liczy się ich kolejność w `src/index.html`: najpierw `data`, potem `core`, `view` i `app`, a `app/main.js` na końcu.

## Najważniejsze nazwy

| Nazwa              | Znaczenie                                                                           |
| ------------------ | ----------------------------------------------------------------------------------- |
| `S`                | stan gracza, zapisywany w `localStorage` pod kluczem `kapispinner-gra`              |
| `M`                | mnożniki wyliczane z ulepszeń przez `calc()`; po zmianie stanu ustaw `dirty = true` |
| `B`, `U`, `Y`, `A` | budynki, ulepszenia, ulepszenia za yuzu, medale                                     |
| `FR`, `ST`, `CH`   | ekipa zwierzaków, ulepszenia za gwiazdy, wyzwania                                   |
| `CATS`, `QT`       | kategorie szafy z listami rzeczy, rodzaje zadań                                     |
| `SHOP`             | budynki w kolejności sklepu (według ceny)                                           |
| `L(pl, en)`        | tekst w wybranym języku                                                             |
| `step(dt)`         | jeden krok symulacji                                                                |
| `ui()`, `hud()`    | odświeżenie panelu i licznika                                                       |

## Typowe zmiany

- **Balans:** koszty i produkcja są w `data/buildings.js`, a ulepszenia w `data/upgrades.js`.
- **Nowe ulepszenie:** dopisz je przez `up()` lub `series()`.
- **Nowy budynek:** dopisz go na końcu listy `B`, dodaj nazwę do `PAIR` i ikonę `i-<id>` w `svg/icons.svg`.
- **Nowa rzecz w szafie:** dodaj wpis w `data/cosmetics.js` i grafikę, np. `<id>` w `svg/skins.svg` albo `h-<id>` w `svg/hats.svg`.
- **Tekst:** zawsze w obu językach, przez `L('po polsku', 'in English')`.

Nie zmieniaj klucza zapisu `kapispinner-gra` (pochodzi od pierwszej nazwy gry), istniejących identyfikatorów ani kolejności budynków, bo zapisy graczy przestaną pasować.

## Prywatność

Gra nie zbiera ani nie wysyła danych, a postęp zostaje w przeglądarce gracza. Jedyne połączenie zewnętrzne to czcionka Baloo 2 z Google Fonts. Google widzi wtedy adres IP gracza. Aby tego uniknąć, pobierz czcionkę do projektu i usuń znacznik `<link>` do `fonts.googleapis.com` z `src/index.html`. Bez niej gra użyje czcionki systemowej.

## Znane ograniczenia

- Tempo rozgrywki sprawdzono symulacją do 16 godzin gry.
- Zapis nie synchronizuje się między urządzeniami. Można go przenieść kodem z menu.

## Publikacja

Strona to zawartość `dist/` na gałęzi `gh-pages`. Po `npm test` i `npm run build` zapisz zmiany w `main` i wyślij:

```bash
git push origin main
git subtree push --prefix dist origin gh-pages
```

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappySpinnerClicker/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.

## Licencja

[MIT](LICENSE) © 2026 [CappySoft.pl](https://cappysoft.pl). Gra powstała z pomocą sztucznej inteligencji.

## Dostępność

Stan dostępności (WCAG 2.2 AA) opisuje [DOSTEPNOSC.md](DOSTEPNOSC.md).
