# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Funktionen der führenden E-Mail-Programme von heute (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail …), in Thunderbird.** Jede Funktion lässt sich in den Einstellungen des Add-ons ein- oder ausschalten und im Detail konfigurieren.

Thunder Lightning ist eine Thunderbird-MailExtension (Thunderbird 128 oder neuer, Manifest V3).

Die Oberfläche ist in **11 Sprachen** verfügbar: Englisch, Spanisch, Französisch, Deutsch, Italienisch, Portugiesisch, Niederländisch, Polnisch, Russisch, Japanisch und Vereinfachtes Chinesisch. Standardmäßig folgt sie der Sprache von Thunderbird; Sie können sie unter *Einstellungen › Allgemein › Sprache der Oberfläche* ändern. Bei der Erstinstallation werden auch Ordner- und Schlagwortnamen sowie die Beispiel-Textbausteine in dieser Sprache angelegt.

Website: <https://lcajigasm.github.io/thunder-lightning/de/>

<p align="center">
  <img src="docs/screenshots/de/command-palette.png" alt="Befehlspalette, die Zurückstellen-Aktionen filtert" width="420">
  <img src="docs/screenshots/de/message-ai-summary.png" alt="Nachrichtenbereich mit KI-Zusammenfassung, Zurückstellen, Abbestellen und Tracker-Bericht" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/de/options.png" alt="Einstellungsseite: Jede Funktion lässt sich ausschalten und konfigurieren" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/de/packs.png" alt="Pakete: Thunderbird arbeitet wie Gmail, Outlook, Apple Mail, HEY, Spark und mehr" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/de/insights.png" alt="Insights: E-Mail-Aufkommen, aktivste Stunden, Kategorien, häufigste Absender und Antwortzeiten" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/de/ai-labels.png" alt="KI-Labels: Zu beantworten, Zur Info, Termin, Werbung und Kaltakquise, jeweils mit Bedeutung und Wirkung" width="860">
</p>

Weitere Screenshots finden Sie in [docs/screenshots](docs/screenshots); jede übersetzte Oberfläche hat dort einen eigenen Ordner (zum Beispiel [docs/screenshots/es](docs/screenshots/es) oder [docs/screenshots/de](docs/screenshots/de)).

## Funktionen

| Modul | Was es tut |
|---|---|
| **Befehlspalette** (`Ctrl+Shift+L`) | Unscharfe Suche über jede Aktion, dazu Sprung zu einem Ordner, Filtern nach Kategorie und zuletzt verwendete Aktionen. |
| **Zurückstellen** | Blendet Nachrichten bis zu einem gewählten Zeitpunkt aus. Sie können eine Voreinstellung wählen, ein Datum in natürlicher Sprache eingeben („morgen 9:30“, „Freitag“, „in 3 Tagen“) oder es in einem Kalender auswählen. Nachrichten kehren vorzeitig zurück, wenn jemand antwortet, und können in einen Ordner verschoben oder nur mit einem Schlagwort versehen werden. |
| **Später senden** | Plant eine Nachricht im Verfassen-Fenster. Sendungen, die verpasst wurden, während Thunderbird geschlossen war, können gesendet, nachgefragt oder übersprungen werden. |
| **Senden rückgängig machen** | Ein konfigurierbares Countdown-Fenster zum Abbrechen des Sendens, mit Ausnahmen pro Empfänger. |
| **Sendeprüfungen** | Prüft jede Nachricht, bevor sie gesendet wird, ähnlich wie MailTips in Outlook: ein erwähnter, aber fehlender Anhang (in 11 Sprachen), ein leerer Betreff oder Text, Empfänger außerhalb Ihrer Organisation, zu viele Empfänger (mit Hinweis auf Bcc), Wörter, vor denen Sie gewarnt werden möchten, und übrig gebliebene Platzhalter wie `[NAME]` oder `TODO`. Sie wählen *Zurück und bearbeiten* oder *Trotzdem senden*. |
| **Nachfass-Erinnerungen** | Wenn niemand innerhalb von N Tagen (optional Werktage) antwortet, werden Sie benachrichtigt, die Nachricht erhält ein Schlagwort oder eine Markierung, oder es wird eine Erinnerung als Entwurf vorbereitet (optional von der KI geschrieben). |
| **Schnellschritte** | Makros im Outlook-Stil: Ein Klick oder ein Eintrag in der Palette führt mehrere Aktionen für die ausgewählten Nachrichten aus (als gelesen markieren, markieren, Schlagwort, Kategorie, verschieben, kopieren, archivieren, löschen, zurückstellen, stummschalten, mit einem Textbaustein antworten, weiterleiten, Absender genehmigen oder blockieren). Vier sind enthalten, und Sie können eigene hinzufügen. |
| **Unterhaltung stummschalten** | Wie in Gmail: Neue Antworten in einer stummgeschalteten Unterhaltung werden als gelesen markiert und archiviert (oder in den Papierkorb verschoben), sodass sie nie im Posteingang landen. Optional wird die Stummschaltung aufgehoben, wenn eine Nachricht nur an Sie adressiert ist. |
| **Senden und archivieren** | Archiviert die Originalnachricht, wenn Sie darauf antworten, wie *Senden & archivieren* in Gmail oder *Als erledigt markieren* in Superhuman. Standardmäßig aus. |
| **Absender aufräumen** | Archiviert alles vom ausgewählten Absender, markiert es als gelesen oder verschiebt es in den Papierkorb, und das in einem Schritt; markierte Nachrichten bleiben erhalten. |
| **Automatisches Aufräumen** | Regeln, die den Posteingang von selbst aufräumen, ähnlich wie Sweep in Outlook: zum Beispiel Newsletter nach 14 Tagen archivieren oder Benachrichtigungen nach 7 Tagen lesen. Regeln berücksichtigen Kategorie, Absender, Betreff, Alter und Lesestatus, und Sie können sie vor der Ausführung in der Vorschau ansehen. |
| **Geteilter Posteingang** | Sortiert E-Mails in Wichtig, Newsletter, Benachrichtigungen, Belege, Kalender und Ihre eigenen Kategorien. Eigene Kategorien verwenden Regeln für Von, An, Betreff, Header oder reguläre Ausdrücke. |
| **Screener** | Erstmalige Absender warten auf Ihre Genehmigung. Erlauben oder blockieren Sie sie und befüllen Sie die Liste der erlaubten Absender aus Ihrem Ordner „Gesendet“. |
| **Abbestellen** | Abbestellen mit einem Klick (RFC 8058), per mailto oder durch Öffnen der Webseite, mit einem Abonnement-Dashboard und Aktionen für danach. |
| **Tracker-Erkennung** | Kennzeichnet Tracking-Pixel und verfolgte Links in den Nachrichten, die Sie öffnen. |
| **Textbausteine** | Vorlagen mit Variablen (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Uhrzeit\|10:00}}` …) und Kürzeln. |
| **Insights** | Lokale Statistiken: empfangene und gesendete E-Mails pro Tag, aktivste Stunden und Wochentage, E-Mails nach Kategorie, häufigste Absender, Empfänger und Domains sowie Ihre mediane Antwortzeit. |
| **Intelligente Benachrichtigungen** | Hinweise auf neue E-Mails mit dem Foto oder den Initialen des Absenders, der Art der E-Mail (🔴 erfordert Aufmerksamkeit, 👤 persönlich, 📅 Einladung, 🛡 neuer Absender, 🧾 Beleg, 🔔 automatischer Hinweis, 📰 Newsletter, ⚠️ Junk, mit dem Grund: stellt eine Frage, verlangt etwas, VIP …) und einem Auszug oder einer KI-Zusammenfassung. Sie wählen, welche Arten Sie benachrichtigen, fassen Schübe zu einer Benachrichtigung zusammen und öffnen die Nachricht per Klick. **Ruhezeiten** halten Hinweise in einem Zeitfenster zurück (auch am Wochenende), lassen VIPs oder dringende E-Mails durch und zeigen am Ende eine Zusammenfassung. Sie ersetzen den eigenen Hinweis von Thunderbird, solange sie aktiv sind. |
| **Pakete** | Fertige Konfigurationen, mit denen Thunderbird mit einem Klick wie ein anderes E-Mail-Programm arbeitet: *Geschwindigkeit und Tastatur* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Datenschutz zuerst* (Proton Mail, Tuta) und *Ruhiger Fokus*. Jedes Paket ändert die eigenen Einstellungen von Thunderbird und von Thunder Lightning; Sie können jede Änderung vorher in der Vorschau ansehen und das zuletzt angewendete Paket rückgängig machen. |
| **Thunderbird-Einstellungen** | Rund 60 eigene Optionen von Thunderbird (Layout, Listenstil, Dichte, Unterhaltungen, als gelesen markieren, Antwortposition, Sendeformat, Hinweise auf neue E-Mails, externe Inhalte, Lesebestätigungen, Junk, Archiv …) auf einer Seite der Add-on-Einstellungen gebündelt. |
| **KI-Assistent** | Fasst Nachrichten und Unterhaltungen zusammen, schlägt Schnellantworten vor, entwirft Antworten und verbessert, korrigiert, kürzt, ändert den Ton oder übersetzt Ihren Text. Er kann auch Aufgaben extrahieren. Jede Anweisung lässt sich bearbeiten. |
| **KI-Labels** | Die KI liest jede neue E-Mail und versieht sie mit einem Ihrer Labels: *Zu beantworten*, *Zur Info*, *Termin*, *Werbung* und *Kaltakquise* sind bereits eingebaut. Schreiben Sie eigene Labels mit einer Beschreibung, wann sie zu verwenden sind, und legen Sie fest, ob ein Label die E-Mail außerdem als gelesen markiert oder archiviert. Standardmäßig aus. Neue E-Mails werden nur von Apple Intelligence auf dem Gerät oder von Ollama gelabelt, solange Sie keinen Cloud-Anbieter erlauben. Sie können auch ausgewählte Nachrichten oder den Posteingang dieser Woche über das Kontextmenü oder die Befehlspalette labeln. |

Außerdem gibt es ein **Dashboard** mit den Tabs Zurückgestellt, Geplant, Nachfassen, Abonnements, Screener, Stummgeschaltet, Aufräumen und Insights, einen **Editor für Tastaturkürzel** sowie **Import/Export** der Einstellungen. Jede Funktion hat einen eigenen Schalter, und rund 300 Einstellungen (einschließlich der von Thunderbird selbst) befinden sich auf der Einstellungsseite.

### Leistung

Mehrere Funktionen betrachten dieselbe neue Nachricht innerhalb von Millisekunden. Nachrichten-Header, Texte und Ihre eigenen Adressen werden in kleinen, kurzlebigen Caches gehalten, sodass jede neue Nachricht einmal statt einmal pro Funktion gelesen wird; außerdem wird nur das Wörterbuch der verwendeten Sprache geladen.

## Installation

- **Von GitHub, mit automatischen Updates über GitHub:** Laden Sie `thunder-lightning-<version>.xpi` vom [neuesten Release](../../releases/latest) herunter. Öffnen Sie in Thunderbird *Add-ons und Themes* → ⚙️ → *Add-on aus Datei installieren…*

  > **Die von GitHub heruntergeladene Version aktualisiert sich selbst über GitHub.** Thunderbird prüft etwa einmal täglich das neueste GitHub-Release und installiert neue Versionen von selbst. Um sofort zu prüfen, öffnen Sie *Add-ons und Themes* → ⚙️ → *Nach Updates suchen*.

  Kopien, die sich nicht selbst aktualisieren: eine `-atn.xpi` aus einem Release bis 1.5.0 (dieser Build ist nur für addons.thunderbird.net) sowie Versionen bis 1.3.1. Haben Sie eine davon, installieren Sie die `.xpi` von GitHub einmal von Hand; danach hält sie sich selbst aktuell.
- **Von addons.thunderbird.net** (sobald das Add-on dort gelistet ist): Suchen Sie nach „Thunder Lightning“. Diese Kopie erhält ihre Updates von addons.thunderbird.net.

### KI-Anbieter (optional; die KI ist standardmäßig aus)

- **Claude (Anthropic-API):** Fügen Sie Ihren API-Schlüssel in den Einstellungen ein. Das Standardmodell ist `claude-opus-5-5`, und Sie können es ändern.
- **Ollama:** Legen Sie die Server-URL fest (Standard `http://localhost:11434`) und erteilen Sie dann in den Einstellungen die Host-Berechtigung.
- **Apple Intelligence (macOS 26+, Apple Silicon):** läuft auf dem Gerät mit FoundationModels über einen kleinen nativen Helfer:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Zum Entfernen führen Sie `sh native/apple-intelligence/uninstall.sh` aus. Apple erlaubt Private Cloud Compute nur für signierte Apps mit einer Apple-Berechtigung (Entitlement), daher verwendet der Helfer das Modell auf dem Gerät.

### Pakete und Thunderbird-Einstellungen

WebExtensions können die eigenen Einstellungen von Thunderbird nicht ändern, daher enthält Thunder Lightning eine kleine **Experiment-API** (`extension/experiments/tlPrefs/`), die eine feste Positivliste von Einstellungen liest und schreibt, und sonst nichts. Die Positivliste entspricht dem Katalog in `extension/modules/tbprefs-catalog.js` (ein Test prüft das). Da das Add-on ein Experiment enthält, fragt Thunderbird bei der Installation nach vollem Zugriff.

Beim Anwenden eines Pakets wird ein Schnappschuss aller geänderten Werte gespeichert; *Einstellungen › Pakete › Rückgängig* stellt sie wieder her. *Einstellungen › Thunderbird-Einstellungen › Thunderbird-Standards wiederherstellen* setzt jede Einstellung im Katalog zurück. Von einem Administrator gesperrte Einstellungen werden nie geändert. Manche Änderungen (zum Beispiel Unterhaltungsansicht für neue Ordner) wirken sich erst auf Ordner aus, die danach oder nach einem Neustart geöffnet werden.

## Entwicklung

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) führt bei jedem Pull Request und jedem Push auf `main` das Lint, die Tests (Node 24 und 26), die Prüfung der Reproduzierbarkeit des eingebundenen SDK und das Paketieren aus.
- `extension/`: das Add-on (MV3). Alle Einstellungen und die Einstellungsseite werden aus einem einzigen Schema erzeugt, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: die Pakete. `extension/modules/tbprefs-catalog.js`: die in den Einstellungen angezeigten Thunderbird-Einstellungen, die mit der Liste `ALLOWED` in `extension/experiments/tlPrefs/implementation.js` übereinstimmen müssen.
- `extension/vendor/anthropic.mjs`: das offizielle `@anthropic-ai/sdk`, mit esbuild gebündelt und nicht minifiziert (siehe [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: zeigt jede Oberflächenseite in einem normalen Browser an, mit einem simulierten Thunderbird. Führen Sie `python3 -m http.server 8765` aus und öffnen Sie `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: englische Quelltexte mit einem Wörterbuch pro Sprache (es, fr, de, it, pt, nl, pl, ru, ja, zh), das bei Bedarf geladen wird. `<lang>-defaults.js` enthält die lokalisierten Ordner- und Schlagwortnamen sowie Beispiel-Textbausteine. `tests/i18n-coverage.test.js` schlägt fehl, wenn eine Zeichenfolge in irgendeiner Sprache keine Übersetzung hat oder eine Übersetzung einen `{placeholder}` verliert.
- `scripts/screenshots.mjs`: erzeugt `docs/screenshots/` aus der Vorschau mit Headless Chrome neu (`node scripts/screenshots.mjs`, oder `--lang=de` für `docs/screenshots/de/`).
- `docs/`: die Website (GitHub Pages), mit einer Seite pro Sprache (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: die erste Recherche und die Definition jedes Moduls.

### Veröffentlichen

1. Erhöhen Sie die Version in `extension/manifest.json`, `package.json` und `package-lock.json` und mergen Sie sie in `main`.
2. Veröffentlichen Sie ein GitHub-Release, dessen Tag diese Version ist (`v1.3.0` oder `1.3.0`).
3. Der [Release-Workflow](.github/workflows/release.yml) prüft, ob der Tag zur Version passt, führt Lint und Tests aus, erstellt die folgenden Dateien und hängt sie an das Release an:
   - `thunder-lightning-<version>.xpi`: der GitHub-Build, die einzige `.xpi` im Release. Sein Manifest erhält eine `update_url`, die auf `releases/latest/download/updates.json` zeigt, sodass sich Installationen selbst über GitHub aktualisieren.
   - `updates.json`: das Update-Manifest, das diese Installationen lesen (Version, Download-Link und SHA-256-Hash der `.xpi`). Da es aus dem *neuesten* Release gelesen wird, markieren Sie ein Release nicht als Vorabversion oder Entwurf, wenn es sie erreichen soll.
   - `thunder-lightning-<version>-atn-submission.zip`: das, was bei addons.thunderbird.net hochgeladen wird, nämlich die `-atn.xpi` (dasselbe Add-on ohne `update_url`) und das Quellarchiv für die Prüfer. Sie sind zusammen gezippt, damit niemand die `-atn.xpi` versehentlich installiert, denn dieser Build aktualisiert sich nie selbst.

   Um die Dateien eines bestehenden Releases neu zu erstellen, führen Sie den Workflow im Tab *Actions* von Hand mit dessen Tag aus.

## Datenschutz

Alles läuft lokal. Der Inhalt von E-Mails wird nur dann an einen externen Dienst gesendet, wenn **Sie** den KI-Assistenten mit einem Cloud-Anbieter aktivieren. Standardmäßig bittet das Add-on vorher um Bestätigung. Siehe [PRIVACY.md](PRIVACY.md).

## Lizenz

[MPL-2.0](LICENSE)
