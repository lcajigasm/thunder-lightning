# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · **Polski** · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Funkcje czołowych dzisiejszych klientów poczty (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…) w Thunderbirdzie.** Każdą funkcję można włączyć lub wyłączyć i szczegółowo skonfigurować w opcjach dodatku.

Thunder Lightning to dodatek MailExtension do Thunderbirda (Thunderbird 128 lub nowszy, Manifest V3).

Interfejs jest dostępny w **11 językach**: angielskim, hiszpańskim, francuskim, niemieckim, włoskim, portugalskim, niderlandzkim, polskim, rosyjskim, japońskim i chińskim uproszczonym. Domyślnie używa języka Thunderbirda, a można go zmienić w *Opcje › Ogólne › Język interfejsu*. Przy pierwszej instalacji nazwy folderów i etykiet oraz przykładowe fragmenty są tworzone również w tym języku.

Strona internetowa: <https://lcajigasm.github.io/thunder-lightning/>

<p align="center">
  <img src="docs/screenshots/pl/command-palette.png" alt="Paleta poleceń filtrująca działania odkładania" width="420">
  <img src="docs/screenshots/pl/message-ai-summary.png" alt="Panel wiadomości z podsumowaniem SI, odkładaniem, rezygnacją z subskrypcji i raportem o elementach śledzących" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/pl/options.png" alt="Strona opcji: każdą funkcję można wyłączyć i skonfigurować" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/pl/packs.png" alt="Zestawy: sprawiają, że Thunderbird działa jak Gmail, Outlook, Apple Mail, HEY, Spark i inne" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/pl/insights.png" alt="Statystyki: liczba wiadomości, najbardziej obciążone godziny, kategorie, najczęstsi nadawcy i czasy odpowiedzi" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/pl/ai-labels.png" alt="Etykiety AI: Do odpowiedzi, Informacyjne, Spotkanie, Marketing i Oferta handlowa, każda z opisem znaczenia i działania" width="860">
</p>

Więcej zrzutów ekranu znajduje się w [docs/screenshots](docs/screenshots), a każdy przetłumaczony interfejs ma własny folder (na przykład [docs/screenshots/es](docs/screenshots/es) lub [docs/screenshots/de](docs/screenshots/de)).

## Funkcje

| Moduł | Co robi |
|---|---|
| **Paleta poleceń** (`Ctrl+Shift+L`) | Wyszukiwanie przybliżone wśród wszystkich działań, a także przejście do folderu, filtrowanie według kategorii i ostatnie działania. |
| **Odkładanie** | Ukrywa wiadomości do wybranego momentu. Można wybrać ustawienie wstępne, wpisać datę w języku naturalnym („tomorrow 9:30”, „friday”, „in 3 days”) lub wskazać ją w kalendarzu. Wiadomości wracają wcześniej, jeśli ktoś odpowie, i mogą zostać przeniesione do folderu lub tylko oznaczone etykietą. |
| **Wyślij później** | Planuje wysłanie wiadomości z okna tworzenia wiadomości. Wysyłki pominięte, gdy Thunderbird był zamknięty, można wysłać, zapytać o nie lub pominąć. |
| **Cofnij wysyłkę** | Konfigurowalne okno odliczania pozwalające anulować wysyłkę, z wykluczeniami dla poszczególnych odbiorców. |
| **Kontrole przed wysłaniem** | Przegląda każdą wiadomość przed wysłaniem, jak MailTips w Outlooku: wspomniany, ale brakujący załącznik (w 11 językach), pusty temat lub treść, odbiorcy spoza organizacji, zbyt wielu odbiorców (z podpowiedzią, by użyć UDW), słowa, o których chcesz być ostrzegany, i pozostawione symbole zastępcze, takie jak `[NAME]` lub `TODO`. Wybierasz *Wróć i edytuj* albo *Wyślij mimo to*. |
| **Przypomnienia o odpowiedzi** | Jeśli nikt nie odpowie w ciągu N dni (opcjonalnie roboczych), powiadamia Cię, oznacza wiadomość etykietą lub gwiazdką albo przygotowuje szkic przypomnienia (opcjonalnie napisany przez SI). |
| **Szybkie kroki** | Makra w stylu Outlooka: jedno kliknięcie lub pozycja w palecie wykonuje kilka działań na zaznaczonych wiadomościach (oznaczenie jako przeczytane, gwiazdka, etykieta, kategoria, przeniesienie, kopiowanie, archiwizacja, kosz, odłożenie, wyciszenie, odpowiedź fragmentem, przekazanie dalej, zatwierdzenie lub zablokowanie nadawcy). Cztery są dołączone, a własne można dodać. |
| **Wyciszanie wątków** | Jak w Gmailu: nowe odpowiedzi w wyciszonej konwersacji są oznaczane jako przeczytane i archiwizowane (lub przenoszone do kosza), więc nigdy nie trafiają do skrzynki odbiorczej. Opcjonalnie wyłącza wyciszenie, gdy wiadomość jest adresowana tylko do Ciebie. |
| **Wyślij i archiwizuj** | Archiwizuje oryginalną wiadomość, gdy na nią odpowiadasz, jak *Wyślij i archiwizuj* w Gmailu lub *Oznacz jako zrobione* w Superhuman. Domyślnie wyłączone. |
| **Wyczyść nadawcę** | Archiwizuje, oznacza jako przeczytane lub przenosi do kosza wszystko od wybranego nadawcy za jednym razem, zachowując wiadomości z gwiazdką. |
| **Automatyczne czyszczenie** | Reguły, które same porządkują skrzynkę odbiorczą, jak Sweep w Outlooku: na przykład archiwizują biuletyny po 14 dniach lub przeczytane powiadomienia po 7. Reguły dopasowują kategorię, nadawcę, temat, wiek i stan przeczytania, a przed uruchomieniem można obejrzeć ich podgląd. |
| **Podzielona skrzynka odbiorcza** | Sortuje pocztę na Ważne, Biuletyny, Powiadomienia, Rachunki, Kalendarz i własne kategorie. Własne kategorie używają reguł dla pól Od, Do, temat, nagłówki lub wyrażeń regularnych. |
| **Poczekalnia** | Nadawcy piszący po raz pierwszy czekają na Twoje zatwierdzenie. Zezwalaj na nich lub blokuj ich, a listę dozwolonych możesz zasilić z folderu Wysłane. |
| **Rezygnacja z subskrypcji** | Rezygnacja jednym kliknięciem (RFC 8058), przez mailto lub otwarcie strony internetowej, z panelem subskrypcji i działaniami do wykonania później. |
| **Wykrywanie elementów śledzących** | Oznacza piksele śledzące i śledzone odnośniki w otwieranych wiadomościach. |
| **Fragmenty** | Szablony ze zmiennymi (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Time\|10:00}}`…) i skrótami. |
| **Statystyki** | Lokalne statystyki: poczta odebrana i wysłana dziennie, najbardziej obciążone godziny i dni tygodnia, poczta według kategorii, najczęstsi nadawcy, odbiorcy i domeny oraz Twój medianowy czas odpowiedzi. |
| **Inteligentne powiadomienia** | Alerty o nowej poczcie ze zdjęciem lub inicjałami nadawcy, rodzajem wiadomości (🔴 wymaga uwagi, 👤 osobista, 📅 zaproszenie, 🛡 nowy nadawca, 🧾 rachunek, 🔔 automatyczne powiadomienie, 📰 biuletyn, ⚠️ spam, wraz z powodem: zadaje pytanie, o coś prosi, VIP…) oraz fragmentem lub podsumowaniem SI. Wybierasz, które rodzaje wiadomości mają powiadamiać, grupujesz serie w jedno powiadomienie i klikasz, aby otworzyć wiadomość. **Godziny ciszy** wstrzymują alerty w danym przedziale czasu (i w weekendy), przepuszczają VIP-ów lub pilną pocztę i pokazują jedno podsumowanie po ich zakończeniu. Zastępują własny alert Thunderbirda, dopóki są włączone. |
| **Zestawy** | Gotowe konfiguracje, które jednym kliknięciem sprawiają, że Thunderbird działa jak inny klient: *Szybkość i klawiatura* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Prywatność przede wszystkim* (Proton Mail, Tuta) i *Spokojne skupienie*. Każdy zestaw zmienia ustawienia Thunderbirda i Thunder Lightning; można najpierw obejrzeć podgląd każdej zmiany i cofnąć ostatni zestaw. |
| **Ustawienia Thunderbirda** | Około 60 własnych opcji Thunderbirda (układ, styl listy, gęstość, wątki, oznaczanie jako przeczytane, pozycja odpowiedzi, format wysyłania, alerty o nowej poczcie, zdalna zawartość, potwierdzenia odczytu, spam, archiwum…) zebranych na jednej stronie opcji dodatku. |
| **Asystent SI** | Podsumowuje wiadomości i wątki, sugeruje szybkie odpowiedzi, pisze odpowiedzi oraz ulepsza, korekuje, skraca, zmienia ton lub tłumaczy Twój tekst. Może też wyodrębniać zadania. Każde polecenie można edytować. |
| **Etykiety SI** | SI czyta każdą nową wiadomość i oznacza ją jedną z Twoich etykiet: wbudowane są *Do odpowiedzi*, *Informacyjne*, *Spotkanie*, *Marketing* i *Oferta handlowa*. Możesz napisać własne etykiety z opisem, kiedy każdej używać, i zdecydować, czy etykieta ma też oznaczać wiadomość jako przeczytaną lub ją archiwizować. Domyślnie wyłączone. Nowe wiadomości etykietuje wyłącznie Apple Intelligence na urządzeniu lub Ollama, chyba że zezwolisz na dostawcę w chmurze. Możesz też etykietować zaznaczone wiadomości lub skrzynkę z tego tygodnia z menu kontekstowego albo palety poleceń. |

Jest też **panel** z kartami odłożonych, zaplanowanych, przypomnień o odpowiedzi, subskrypcji, poczekalni, wyciszonych, czyszczenia i statystyk, **edytor skrótów klawiszowych** oraz **import/eksport** ustawień. Każda funkcja ma własny przełącznik, a około 300 ustawień (w tym własnych ustawień Thunderbirda) znajduje się na stronie opcji.

### Wydajność

Kilka funkcji w ciągu milisekund analizuje tę samą nową wiadomość. Nagłówki wiadomości, treści i Twoje własne adresy są przechowywane w małych, krótkotrwałych pamięciach podręcznych, więc każda nowa wiadomość jest odczytywana raz, a nie raz na funkcję, a ładowany jest tylko słownik używanego języka.

## Instalacja

- **Z GitHuba, z automatycznymi aktualizacjami przez GitHub:** pobierz plik `thunder-lightning-<version>.xpi` z [najnowszego wydania](../../releases/latest). W Thunderbirdzie otwórz *Dodatki i motywy* → ⚙️ → *Zainstaluj dodatek z pliku…*

  > **Wersja pobrana z GitHuba aktualizuje się sama przez GitHub.** Thunderbird sprawdza najnowsze wydanie na GitHubie mniej więcej raz dziennie i samodzielnie instaluje nowe wersje. Aby sprawdzić od razu, otwórz *Dodatki i motywy* → ⚙️ → *Sprawdź dostępność aktualizacji*.

  Kopie, które nie aktualizują się same: plik `-atn.xpi` z wydania do 1.5.0 (ta wersja jest przeznaczona tylko dla addons.thunderbird.net) oraz wersje do 1.3.1. Jeśli masz jedną z nich, zainstaluj ręcznie plik `.xpi` z GitHuba jeden raz, a od tej pory będzie aktualizował się sam.
- **Z addons.thunderbird.net** (gdy dodatek się tam pojawi): wyszukaj „Thunder Lightning”. Ta kopia dostaje aktualizacje z addons.thunderbird.net.

### Dostawcy SI (opcjonalnie; SI jest domyślnie wyłączona)

- **Claude (API Anthropic):** wklej klucz API w opcjach. Model domyślny to `claude-opus-5-5`, ale można go zmienić.
- **Ollama:** ustaw adres URL serwera (domyślnie `http://localhost:11434`), a następnie przyznaj uprawnienie hosta w opcjach.
- **Apple Intelligence (macOS 26+, Apple silicon):** działa na urządzeniu z użyciem FoundationModels za pośrednictwem małego natywnego pomocnika:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Aby go usunąć, uruchom `sh native/apple-intelligence/uninstall.sh`. Apple zezwala na Private Cloud Compute tylko podpisanym aplikacjom z uprawnieniem Apple, dlatego pomocnik używa modelu działającego na urządzeniu.

### Zestawy i ustawienia Thunderbirda

WebExtensions nie mogą zmieniać własnych preferencji Thunderbirda, dlatego Thunder Lightning zawiera małe **API eksperymentalne** (`extension/experiments/tlPrefs/`), które odczytuje i zapisuje stałą listę dozwolonych preferencji i nic więcej. Lista dozwolonych odpowiada katalogowi w `extension/modules/tbprefs-catalog.js` (sprawdza to test). Ponieważ dodatek zawiera eksperyment, Thunderbird prosi o pełny dostęp podczas instalacji.

Zastosowanie zestawu zapisuje migawkę każdej zmienianej wartości; *Opcje › Zestawy › Cofnij* przywraca je. *Opcje › Ustawienia Thunderbirda › Przywróć domyślne Thunderbirda* resetuje każdą preferencję z katalogu. Preferencje zablokowane przez administratora nigdy nie są zmieniane. Niektóre zmiany (na przykład wątkowanie w nowych folderach) dotyczą tylko folderów otwieranych później lub po ponownym uruchomieniu.

## Rozwój

```bash
npm ci
npm test             # testy jednostkowe i integracyjne (zamockowane API Thunderbirda)
npm run lint         # web-ext lint (na kopii bez experiment_apis) + kontrole eksperymentu
npm run build        # odbudowuje vendor/anthropic.mjs, uruchamia testy i tworzy dist/*.xpi oraz dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) uruchamia lint, testy (Node 24 i 26), sprawdzenie powtarzalności dołączonego SDK oraz pakowanie przy każdym pull requeście i każdym pushu do `main`.
- `extension/`: dodatek (MV3). Wszystkie ustawienia i strona opcji są generowane z jednego schematu, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: zestawy. `extension/modules/tbprefs-catalog.js`: preferencje Thunderbirda pokazywane w opcjach, które muszą odpowiadać liście `ALLOWED` w `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs`: oficjalne `@anthropic-ai/sdk`, spakowane przez esbuild i niezminifikowane (zob. [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: podgląd każdej strony interfejsu w zwykłej przeglądarce z zamockowanym Thunderbirdem. Uruchom `python3 -m http.server 8765` i otwórz `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: angielskie teksty źródłowe z jednym słownikiem na język (es, fr, de, it, pt, nl, pl, ru, ja, zh), ładowanym na żądanie. `<lang>-defaults.js` zawiera zlokalizowane nazwy folderów i etykiet oraz przykładowe fragmenty. `tests/i18n-coverage.test.js` kończy się niepowodzeniem, jeśli jakiemukolwiek tekstowi brakuje tłumaczenia w którymkolwiek języku lub tłumaczenie gubi `{placeholder}`.
- `scripts/screenshots.mjs`: generuje ponownie `docs/screenshots/` z podglądu za pomocą bezgłowego Chrome (`node scripts/screenshots.mjs` lub `--lang=de` dla `docs/screenshots/de/`).
- `docs/`: strona internetowa (GitHub Pages), z jedną stroną na język (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: wstępne badania i definicja każdego modułu.

### Wydawanie

1. Podnieś wersję w `extension/manifest.json`, `package.json` i `package-lock.json` i scal zmianę z `main`.
2. Opublikuj wydanie na GitHubie, którego tag jest tą wersją (`v1.3.0` lub `1.3.0`).
3. [Workflow Release](.github/workflows/release.yml) sprawdza, czy tag odpowiada wersji, uruchamia lint i testy, buduje poniższe pliki i dołącza je do wydania:
   - `thunder-lightning-<version>.xpi`: wersja dla GitHuba, jedyny plik `.xpi` w wydaniu. Jej manifest otrzymuje `update_url` wskazujący na `releases/latest/download/updates.json`, więc instalacje aktualizują się same przez GitHub.
   - `updates.json`: manifest aktualizacji odczytywany przez te instalacje (wersja, odnośnik do pobrania i skrót SHA-256 pliku `.xpi`). Ponieważ jest odczytywany z *najnowszego* wydania, nie oznaczaj wydania jako wersji wstępnej ani wersji roboczej, jeśli ma do nich docierać.
   - `thunder-lightning-<version>-atn-submission.zip`: to, co należy przesłać do addons.thunderbird.net, czyli plik `-atn.xpi` (ten sam dodatek bez `update_url`) oraz archiwum źródłowe dla recenzentów. Są spakowane do ZIP-a, aby nikt nie zainstalował `-atn.xpi` przez pomyłkę, ponieważ ta wersja nigdy nie aktualizuje się sama.

   Aby odbudować pliki istniejącego wydania, uruchom workflow ręcznie z karty *Actions* z jego tagiem.

## Prywatność

Wszystko działa lokalnie. Treść wiadomości jest wysyłana do zewnętrznej usługi tylko wtedy, gdy **Ty** włączysz asystenta SI z dostawcą chmurowym. Domyślnie dodatek prosi wcześniej o potwierdzenie. Zob. [PRIVACY.md](PRIVACY.md).

## Licencja

[MPL-2.0](LICENSE)
