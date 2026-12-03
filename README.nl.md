# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · **Nederlands** · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Functies van de toonaangevende mailprogramma's van nu (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), in Thunderbird.** Je kunt elke functie in- of uitschakelen en tot in detail instellen via de opties van de add-on.

Thunder Lightning is een Thunderbird MailExtension (Thunderbird 128 of nieuwer, Manifest V3).

De interface is beschikbaar in **11 talen**: Engels, Spaans, Frans, Duits, Italiaans, Portugees, Nederlands, Pools, Russisch, Japans en Vereenvoudigd Chinees. Standaard volgt de interface de taal van Thunderbird; je kunt dit wijzigen onder *Opties › Algemeen › Interfacetaal*. Bij de eerste installatie worden ook de namen van mappen en labels en de voorbeeldtekstblokken in die taal aangemaakt.

Website: <https://lcajigasm.github.io/thunder-lightning/>

<p align="center">
  <img src="docs/screenshots/nl/command-palette.png" alt="Opdrachtenpalet dat uitstelacties filtert" width="420">
  <img src="docs/screenshots/nl/message-ai-summary.png" alt="Berichtpaneel met een AI-samenvatting, uitstellen, afmelden en trackerrapport" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/nl/options.png" alt="Opties: elke functie kan worden uitgeschakeld en ingesteld" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/nl/packs.png" alt="Packs: laat Thunderbird werken zoals Gmail, Outlook, Apple Mail, HEY, Spark en meer" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/nl/insights.png" alt="Inzichten: mailvolume, drukste uren, categorieën, belangrijkste afzenders en antwoordtijden" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/nl/ai-labels.png" alt="AI-labels: Beantwoorden, Ter info, Afspraak, Marketing en Koude acquisitie, elk met wat het betekent en wat het doet" width="860">
</p>

Meer schermafbeeldingen staan in [docs/screenshots](docs/screenshots), met elke vertaalde interface in een eigen map (bijvoorbeeld [docs/screenshots/es](docs/screenshots/es) of [docs/screenshots/de](docs/screenshots/de)).

## Functies

| Module | Wat het doet |
|---|---|
| **Opdrachtenpalet** (`Ctrl+Shift+L`) | Fuzzy zoeken in alle acties, plus naar een map gaan, filteren op categorie en recente acties. |
| **Uitstellen** | Verbergt berichten tot een gekozen moment. Je kunt een voorinstelling kiezen, een datum in gewone taal typen ("morgen 9:30", "vrijdag", "over 3 dagen") of er een in een agenda kiezen. Berichten komen eerder terug als iemand antwoordt en kunnen naar een map worden verplaatst of alleen een label krijgen. |
| **Later verzenden** | Plant een bericht in vanuit het opstelvenster. Verzendingen die zijn gemist terwijl Thunderbird was gesloten, kunnen alsnog worden verzonden, worden voorgelegd of worden overgeslagen. |
| **Verzenden ongedaan maken** | Een instelbaar aftelvenster om een verzending te annuleren, met uitzonderingen per ontvanger. |
| **Verzendcontroles** | Kijkt elk bericht na voordat het vertrekt, zoals de MailTips van Outlook: een genoemde maar ontbrekende bijlage (in 11 talen), een leeg onderwerp of lege tekst, ontvangers buiten je organisatie, te veel ontvangers (met de tip om Bcc te gebruiken), woorden waarvoor je een waarschuwing wilt en achtergebleven plaatsaanduidingen zoals `[NAAM]` of `TODO`. Je kiest *Terug en bewerken* of *Toch verzenden*. |
| **Herinneringen voor opvolging** | Als niemand binnen N dagen antwoordt (eventueel werkdagen), krijg je een melding, wordt het bericht van een label of vlag voorzien of wordt een herinneringsbericht voorbereid (eventueel geschreven door de AI). |
| **Snelle stappen** | Macro's in Outlook-stijl: met één klik of palettoegang voer je meerdere acties uit op de geselecteerde berichten (als gelezen markeren, ster, label, categorie, verplaatsen, kopiëren, archiveren, verwijderen, uitstellen, dempen, antwoorden met een tekstblok, doorsturen, afzender goedkeuren of blokkeren). Er zijn er vier meegeleverd en je kunt je eigen toevoegen. |
| **Gesprek dempen** | Zoals in Gmail: nieuwe antwoorden in een gedempt gesprek worden als gelezen gemarkeerd en gearchiveerd (of verwijderd), zodat ze nooit in de inbox komen. Optioneel hef je het dempen op wanneer een bericht alleen aan jou is gericht. |
| **Verzenden en archiveren** | Archiveert het oorspronkelijke bericht wanneer je erop antwoordt, zoals *Send & archive* van Gmail of *Mark done* van Superhuman. Standaard uit. |
| **Afzender opruimen** | Archiveert alles van de geselecteerde afzender, markeert het als gelezen of verwijdert het in één keer, waarbij berichten met een ster behouden blijven. |
| **Automatisch opruimen** | Regels die de inbox zelf opruimen, zoals Sweep van Outlook: bijvoorbeeld nieuwsbrieven na 14 dagen archiveren of meldingen na 7 dagen als gelezen markeren. Regels vergelijken categorie, afzender, onderwerp, leeftijd en leesstatus, en je kunt ze vooraf bekijken voordat je ze uitvoert. |
| **Gesplitste inbox** | Sorteert mail in Belangrijk, Nieuwsbrieven, Meldingen, Bonnen, Agenda en je eigen categorieën. Eigen categorieën gebruiken regels op afzender, ontvanger, onderwerp, headers of regex. |
| **Screener** | Nieuwe afzenders wachten op jouw goedkeuring. Sta ze toe of blokkeer ze, en vul de lijst met toegestane afzenders vooraf met je map Verzonden. |
| **Afmelden** | Afmelden met één klik (RFC 8058), per mailto of door de webpagina te openen, met een dashboard voor abonnementen en acties om daarna uit te voeren. |
| **Trackerdetectie** | Markeert trackingpixels en gevolgde links in de berichten die je opent. |
| **Tekstblokken** | Sjablonen met variabelen (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Tijd\|10:00}}`…) en sneltoetsen. |
| **Inzichten** | Lokale statistieken: ontvangen en verzonden mail per dag, drukste uren en weekdagen, mail per categorie, belangrijkste afzenders, ontvangers en domeinen, en je mediane antwoordtijd. |
| **Slimme meldingen** | Meldingen van nieuwe mail met de foto of initialen van de afzender, wat voor soort e-mail het is (🔴 heeft je aandacht nodig, 👤 persoonlijk, 📅 uitnodiging, 🛡 nieuwe afzender, 🧾 bon, 🔔 automatische melding, 📰 nieuwsbrief, ⚠️ ongewenst, met de reden: stelt een vraag, vraagt iets, vip…) en een fragment of een AI-samenvatting. Kies welke soorten je waarschuwen, bundel pieken tot één melding en klik om het bericht te openen. **Stille uren** houden meldingen tegen binnen een tijdvenster (en in het weekend), laten vips of dringende mail door en tonen één samenvatting wanneer ze eindigen. Ze vervangen de eigen melding van Thunderbird zolang ze aan staan. |
| **Packs** | Kant-en-klare configuraties waarmee Thunderbird met één klik werkt als een ander programma: *Snelheid en toetsenbord* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Privacy eerst* (Proton Mail, Tuta) en *Stille focus*. Elke pack wijzigt de eigen instellingen van Thunderbird en die van Thunder Lightning; je kunt elke wijziging eerst bekijken en de laatste pack ongedaan maken. |
| **Thunderbird-instellingen** | Ongeveer 60 eigen opties van Thunderbird (indeling, lijststijl, dichtheid, gesprekken, als gelezen markeren, antwoordpositie, verzendformaat, meldingen van nieuwe mail, externe inhoud, leesbevestigingen, ongewenste mail, archief…) verzameld op één pagina van de opties van de add-on. |
| **AI-assistent** | Vat berichten en gesprekken samen, stelt snelle antwoorden voor, schrijft antwoorden, en verbetert, corrigeert, verkort, wijzigt de toon van of vertaalt je tekst. Hij kan ook taken extraheren. Elke prompt kan worden aangepast. |
| **AI-labels** | De AI leest elke nieuwe e-mail en geeft die een van je labels: *Beantwoorden*, *Ter info*, *Afspraak*, *Marketing* en *Koude acquisitie* zijn standaard aanwezig. Schrijf je eigen labels met een beschrijving van wanneer je ze gebruikt, en kies of een label de e-mail ook als gelezen markeert of archiveert. Standaard uit. Nieuwe e-mail wordt alleen gelabeld door Apple Intelligence op het apparaat of Ollama, tenzij je een cloudprovider toestaat. Je kunt ook geselecteerde berichten of de inbox van deze week labelen via het contextmenu of het opdrachtenpalet. |

Er is ook een **dashboard** met tabbladen voor uitgesteld, ingepland, opvolging, abonnementen, screener, gedempt, opruimen en inzichten, een **editor voor sneltoetsen** en **import/export** van instellingen. Elke functie heeft een eigen schakelaar en ongeveer 300 instellingen (inclusief die van Thunderbird zelf) staan op de opties-pagina.

### Prestaties

Meerdere functies bekijken binnen milliseconden hetzelfde nieuwe bericht. Berichtheaders, berichttekst en je eigen adressen worden bewaard in kleine, kortlevende caches, zodat elk nieuw bericht één keer wordt gelezen in plaats van één keer per functie, en alleen het woordenboek van de gebruikte taal wordt geladen.

## Installatie

- **Van GitHub, met automatische updates via GitHub:** download `thunder-lightning-<version>.xpi` van de [nieuwste release](../../releases/latest). Open in Thunderbird *Add-ons en thema's* → ⚙️ → *Add-on installeren vanaf bestand…*

  > **De versie die je van GitHub downloadt, werkt zichzelf bij via GitHub.** Thunderbird controleert ongeveer eenmaal per dag de nieuwste GitHub-release en installeert nieuwe versies zelf. Om meteen te controleren, open je *Add-ons en thema's* → ⚙️ → *Op updates controleren*.

  Kopieën die zichzelf niet bijwerken: een `-atn.xpi` uit een release tot en met 1.5.0 (die build is alleen voor addons.thunderbird.net) en versies tot en met 1.3.1. Heb je er een, installeer dan eenmalig handmatig de `.xpi` van GitHub; daarna houdt die zichzelf up-to-date.
- **Via addons.thunderbird.net** (zodra de add-on daar staat): zoek naar "Thunder Lightning". Die versie krijgt haar updates van addons.thunderbird.net.

### AI-providers (optioneel; AI staat standaard uit)

- **Claude (Anthropic API):** plak je API-sleutel in de opties. Het standaardmodel is `claude-opus-5-5`; je kunt het wijzigen.
- **Ollama:** stel de server-URL in (standaard `http://localhost:11434`) en geef daarna de hostmachtiging via de opties.
- **Apple Intelligence (macOS 26+, Apple silicon):** draait op het apparaat met FoundationModels via een kleine native helper:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Voer `sh native/apple-intelligence/uninstall.sh` uit om hem te verwijderen. Apple staat Private Cloud Compute alleen toe voor ondertekende apps met een Apple-entitlement, daarom gebruikt de helper het model op het apparaat.

### Packs en Thunderbird-instellingen

WebExtensions kunnen de eigen voorkeuren van Thunderbird niet wijzigen. Daarom bevat Thunder Lightning een kleine **experiment-API** (`extension/experiments/tlPrefs/`) die een vaste toegestane lijst met voorkeuren leest en schrijft, en niets anders. De toegestane lijst komt overeen met de catalogus in `extension/modules/tbprefs-catalog.js` (een test controleert dit). Omdat de add-on een experiment bevat, vraagt Thunderbird bij de installatie om volledige toegang.

Bij het toepassen van een pack wordt een momentopname bewaard van elke waarde die het wijzigt; *Opties › Packs › Ongedaan maken* zet ze terug. *Opties › Thunderbird-instellingen › Standaardwaarden van Thunderbird herstellen* zet elke voorkeur in de catalogus terug. Voorkeuren die door een beheerder zijn vergrendeld, worden nooit gewijzigd. Sommige wijzigingen (bijvoorbeeld gesprekken voor nieuwe mappen) gelden alleen voor mappen die je daarna opent of na een herstart.

## Ontwikkeling

```bash
npm ci
npm test             # unit- en integratietests (gesimuleerde Thunderbird-API's)
npm run lint         # web-ext lint (op een kopie zonder experiment_apis) + experimentcontroles
npm run build        # bouwt vendor/anthropic.mjs opnieuw, voert de tests uit en maakt dist/*.xpi en dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) voert bij elke pull request en elke push naar `main` de lint, de tests (Node 24 en 26), de reproduceerbaarheidscontrole van de gebundelde SDK en het verpakken uit.
- `extension/`: de add-on (MV3). Alle instellingen en de opties-pagina worden gegenereerd uit één schema, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: de packs. `extension/modules/tbprefs-catalog.js`: de Thunderbird-voorkeuren die in de opties worden getoond en die moeten overeenkomen met de lijst `ALLOWED` in `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs`: de officiële `@anthropic-ai/sdk`, gebundeld met esbuild en niet geminificeerd (zie [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: toont elke UI-pagina in een gewone browser, met een gesimuleerde Thunderbird. Voer `python3 -m http.server 8765` uit en open `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: Engelse brontekenreeksen met één woordenboek per taal (es, fr, de, it, pt, nl, pl, ru, ja, zh), op aanvraag geladen. `<lang>-defaults.js` bevat de gelokaliseerde namen van mappen en labels en de voorbeeldtekstblokken. `tests/i18n-coverage.test.js` faalt als een tekenreeks in een taal geen vertaling heeft of als een vertaling een `{placeholder}` verliest.
- `scripts/screenshots.mjs`: genereert `docs/screenshots/` opnieuw vanuit de preview met headless Chrome (`node scripts/screenshots.mjs`, of `--lang=de` voor `docs/screenshots/de/`).
- `docs/`: de website (GitHub Pages), met één pagina per taal (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: het eerste onderzoek en de definitie van elke module.

### Uitbrengen

1. Verhoog de versie in `extension/manifest.json`, `package.json` en `package-lock.json` en voeg die samen in `main`.
2. Publiceer een GitHub-release waarvan de tag die versie is (`v1.3.0` of `1.3.0`).
3. De [Release-workflow](.github/workflows/release.yml) controleert of de tag overeenkomt met de versie, voert de lint en de tests uit, bouwt de onderstaande bestanden en voegt ze toe aan de release:
   - `thunder-lightning-<version>.xpi`: de GitHub-build, de enige `.xpi` in de release. Het manifest krijgt een `update_url` die naar `releases/latest/download/updates.json` wijst, zodat installaties zichzelf via GitHub bijwerken.
   - `updates.json`: het updatemanifest dat die installaties lezen (versie, downloadlink en SHA-256-hash van de `.xpi`). Omdat het uit de *nieuwste* release wordt gelezen, mag je een release niet als pre-release of concept markeren als die hen moet bereiken.
   - `thunder-lightning-<version>-atn-submission.zip`: wat je uploadt naar addons.thunderbird.net, namelijk de `-atn.xpi` (dezelfde add-on zonder `update_url`) en het bronarchief voor de reviewers. Ze zijn gezipt, zodat niemand per ongeluk de `-atn.xpi` installeert, omdat die build zichzelf nooit bijwerkt.

   Om de bestanden van een bestaande release opnieuw te bouwen, voer je de workflow handmatig uit via het tabblad *Actions* met de bijbehorende tag.

## Privacy

Alles draait lokaal. E-mailinhoud wordt alleen naar een externe dienst gestuurd als **jij** de AI-assistent met een cloudprovider inschakelt. Standaard vraagt de add-on daarvoor eerst om bevestiging. Zie [PRIVACY.md](PRIVACY.md).

## Licentie

[MPL-2.0](LICENSE)
