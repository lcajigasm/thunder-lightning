# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Italiano** · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Le funzioni dei principali client di posta di oggi (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), in Thunderbird.** Puoi attivare o disattivare ogni funzione e configurarla nel dettaglio dalle opzioni del componente aggiuntivo.

Thunder Lightning è una MailExtension per Thunderbird (Thunderbird 128 o successivo, Manifest V3).

L'interfaccia è disponibile in **11 lingue**: inglese, spagnolo, francese, tedesco, italiano, portoghese, olandese, polacco, russo, giapponese e cinese semplificato. Per impostazione predefinita segue la lingua di Thunderbird e puoi cambiarla in *Opzioni › Generale › Lingua dell'interfaccia*. Alla prima installazione, anche i nomi delle cartelle e delle etichette e i frammenti di testo di esempio vengono creati in quella lingua.

Sito web: <https://lcajigasm.github.io/thunder-lightning/>

<p align="center">
  <img src="docs/screenshots/it/command-palette.png" alt="Tavolozza dei comandi che filtra le azioni di posticipazione" width="420">
  <img src="docs/screenshots/it/message-ai-summary.png" alt="Pannello del messaggio con riassunto IA, posticipazione, annullamento dell'iscrizione e rapporto sui tracker" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/it/options.png" alt="Pagina delle opzioni: ogni funzione può essere disattivata e configurata" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/it/packs.png" alt="Pacchetti: fai funzionare Thunderbird come Gmail, Outlook, Apple Mail, HEY, Spark e altri" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/it/insights.png" alt="Statistiche: volume della posta, ore più intense, categorie, mittenti principali e tempi di risposta" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/it/ai-labels.png" alt="Etichette IA: Da rispondere, Per info, Riunione, Marketing e Contatto a freddo, ognuna con il suo significato e ciò che fa" width="860">
</p>

Altre schermate si trovano in [docs/screenshots](docs/screenshots), con ogni interfaccia tradotta nella propria cartella (ad esempio [docs/screenshots/es](docs/screenshots/es) o [docs/screenshots/de](docs/screenshots/de)).

## Funzioni

| Modulo | Cosa fa |
|---|---|
| **Tavolozza dei comandi** (`Ctrl+Shift+L`) | Ricerca approssimativa su ogni azione, più vai alla cartella, filtra per categoria e azioni recenti. |
| **Posticipa** | Nasconde i messaggi fino a un orario scelto. Puoi scegliere un preset, digitare una data in linguaggio naturale («domani 9:30», «venerdì», «tra 3 giorni») o sceglierla su un calendario. I messaggi tornano prima se qualcuno risponde e possono essere spostati in una cartella o solo etichettati. |
| **Invia più tardi** | Programma un messaggio dalla finestra di composizione. Gli invii mancati mentre Thunderbird era chiuso possono essere inviati, chiesti o saltati. |
| **Annulla invio** | Una finestra con conto alla rovescia configurabile per annullare un invio, con esclusioni per destinatario. |
| **Controlli prima dell'invio** | Controlla ogni messaggio prima che parta, come i MailTips di Outlook: un allegato citato ma mancante (in 11 lingue), un oggetto o un corpo vuoti, destinatari fuori dalla tua organizzazione, troppi destinatari (con il suggerimento di usare Ccn), parole per cui vuoi essere avvisato e segnaposto rimasti come `[NOME]` o `TODO`. Puoi scegliere *Torna indietro e modifica* oppure *Invia comunque*. |
| **Promemoria di risposta** | Se nessuno risponde entro N giorni (a scelta, giorni lavorativi), ti avvisa, etichetta o contrassegna il messaggio, oppure prepara un sollecito (a scelta, scritto dall'IA). |
| **Azioni rapide** | Macro in stile Outlook: un clic o una voce della tavolozza esegue più azioni sui messaggi selezionati (segna come letto, stella, etichetta, categoria, sposta, copia, archivia, cestina, posticipa, silenzia, rispondi con un frammento di testo, inoltra, approva o blocca il mittente). Ne sono incluse quattro e puoi aggiungere le tue. |
| **Silenzia conversazione** | In stile Gmail: le nuove risposte in una conversazione silenziata vengono segnate come lette e archiviate (o cestinate) in modo che non arrivino mai nella posta in arrivo. A scelta, riattiva quando un messaggio è indirizzato solo a te. |
| **Invia e archivia** | Archivia il messaggio originale quando gli rispondi, come *Invia e archivia* di Gmail o *Segna come fatto* di Superhuman. Disattivato per impostazione predefinita. |
| **Ripulisci mittente** | Archivia, segna come letto o cestina in un colpo solo tutto ciò che proviene dal mittente selezionato, mantenendo i messaggi speciali. |
| **Pulizia automatica** | Regole che riordinano da sole la posta in arrivo, come Sweep di Outlook: ad esempio archivia le newsletter dopo 14 giorni o le notifiche lette dopo 7. Le regole considerano categoria, mittente, oggetto, età e stato di lettura, e puoi visualizzarne l'anteprima prima di eseguirle. |
| **Posta in arrivo suddivisa** | Smista la posta in Importanti, Newsletter, Notifiche, Ricevute, Calendario e nelle tue categorie. Le categorie personalizzate usano regole su Da, A, oggetto, intestazioni o regex. |
| **Filtro mittenti** | I mittenti che scrivono per la prima volta attendono la tua approvazione. Consentili o bloccali e precarica l'elenco dei consentiti dalla cartella Posta inviata. |
| **Annulla iscrizione** | Annullamento dell'iscrizione con un clic (RFC 8058), tramite mailto o aprendo la pagina web, con una dashboard delle iscrizioni e azioni da eseguire in seguito. |
| **Rilevamento dei tracker** | Segnala pixel di tracciamento e collegamenti tracciati nei messaggi che apri. |
| **Frammenti di testo** | Modelli con variabili (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Ora\|10:00}}`…) e scorciatoie. |
| **Statistiche** | Statistiche locali: posta ricevuta e inviata al giorno, ore e giorni della settimana più intensi, posta per categoria, mittenti, destinatari e domini principali, e il tuo tempo mediano di risposta. |
| **Notifiche intelligenti** | Avvisi di nuova posta con la foto o le iniziali del mittente, il tipo di email (🔴 richiede la tua attenzione, 👤 personale, 📅 invito, 🛡 nuovo mittente, 🧾 ricevuta, 🔔 avviso automatico, 📰 newsletter, ⚠️ posta indesiderata, con il motivo: pone una domanda, chiede qualcosa, VIP…) e un estratto o un riassunto IA. Scegli quali tipi ti avvisano, raggruppa le raffiche in una sola notifica e fai clic per aprire il messaggio. Le **ore di silenzio** trattengono gli avvisi in una fascia oraria (e nei fine settimana), lasciano passare VIP o posta urgente e mostrano un riepilogo alla fine. Sostituiscono l'avviso di Thunderbird finché sono attive. |
| **Pacchetti** | Configurazioni pronte che fanno funzionare Thunderbird come un altro client con un clic: *Velocità e tastiera* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Privacy prima di tutto* (Proton Mail, Tuta) e *Concentrazione silenziosa*. Ogni pacchetto modifica sia le impostazioni di Thunderbird sia quelle di Thunder Lightning; puoi visualizzare prima l'anteprima di ogni modifica e annullare l'ultimo pacchetto. |
| **Impostazioni di Thunderbird** | Circa 60 opzioni di Thunderbird (layout, stile dell'elenco, densità, conversazioni, segna come letto, posizione della risposta, formato di invio, avvisi di nuova posta, contenuti remoti, conferme di lettura, posta indesiderata, archivio…) riunite in un'unica pagina delle opzioni del componente aggiuntivo. |
| **Assistente IA** | Riassume messaggi e conversazioni, suggerisce risposte rapide, scrive bozze di risposta e migliora, corregge, abbrevia, cambia il tono o traduce il tuo testo. Può anche estrarre attività. Ogni prompt può essere modificato. |
| **Etichette IA** | L'IA legge ogni nuova email e le assegna una delle tue etichette: *Da rispondere*, *Per info*, *Riunione*, *Marketing* e *Contatto a freddo* sono già incluse. Scrivi le tue etichette con una descrizione di quando usarle e scegli se un'etichetta segna anche l'email come letta o la archivia. Disattivata per impostazione predefinita. Le nuove email vengono etichettate solo da Apple Intelligence sul dispositivo o da Ollama, a meno che tu non consenta un provider cloud. Puoi anche etichettare i messaggi selezionati, o la posta in arrivo di questa settimana, dal menu contestuale o dalla palette dei comandi. |

C'è anche una **dashboard** con le schede di posticipati, programmati, promemoria, iscrizioni, filtro mittenti, silenziati, pulizia e statistiche, un **editor delle scorciatoie da tastiera** e l'**importazione/esportazione** delle impostazioni. Ogni funzione ha il proprio interruttore e circa 300 impostazioni (comprese quelle di Thunderbird) si trovano nella pagina delle opzioni.

### Prestazioni

Diverse funzioni esaminano lo stesso nuovo messaggio nel giro di pochi millisecondi. Intestazioni e corpi dei messaggi e i tuoi indirizzi vengono conservati in piccole cache di breve durata, così ogni nuovo messaggio viene letto una volta sola invece che una volta per funzione, e viene caricato solo il dizionario della lingua in uso.

## Installazione

- **Da GitHub, con aggiornamenti automatici tramite GitHub:** scarica `thunder-lightning-<version>.xpi` dall'[ultima release](../../releases/latest). In Thunderbird, apri *Componenti aggiuntivi e temi* → ⚙️ → *Installa componente aggiuntivo da file…*

  > **La versione scaricata da GitHub si aggiorna da sola tramite GitHub.** Thunderbird controlla l'ultima release di GitHub circa una volta al giorno e installa da solo le nuove versioni. Per controllare subito, apri *Componenti aggiuntivi e temi* → ⚙️ → *Cerca aggiornamenti*.

  Copie che non si aggiornano da sole: un `-atn.xpi` preso da una release fino alla 1.5.0 (quella build è solo per addons.thunderbird.net) e le versioni fino alla 1.3.1. Se ne hai una, installa a mano una sola volta il file `.xpi` di GitHub; da allora si mantiene aggiornato da solo.
- **Da addons.thunderbird.net** (quando sarà pubblicato): cerca «Thunder Lightning». Quella copia riceve gli aggiornamenti da addons.thunderbird.net.

### Provider IA (facoltativi; l'IA è disattivata per impostazione predefinita)

- **Claude (API Anthropic):** incolla la tua chiave API nelle opzioni. Il modello predefinito è `claude-opus-5-5` e puoi cambiarlo.
- **Ollama:** imposta l'URL del server (predefinito `http://localhost:11434`), poi concedi l'autorizzazione per l'host dalle opzioni.
- **Apple Intelligence (macOS 26+, Apple silicon):** viene eseguita sul dispositivo con FoundationModels tramite un piccolo helper nativo:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Per rimuoverlo, esegui `sh native/apple-intelligence/uninstall.sh`. Apple consente Private Cloud Compute solo alle app firmate con un'entitlement Apple, quindi l'helper usa il modello sul dispositivo.

### Pacchetti e impostazioni di Thunderbird

Le WebExtension non possono modificare le preferenze di Thunderbird, quindi Thunder Lightning include una piccola **API sperimentale** (`extension/experiments/tlPrefs/`) che legge e scrive un elenco fisso di preferenze consentite, e nient'altro. L'elenco corrisponde al catalogo in `extension/modules/tbprefs-catalog.js` (lo verifica un test). Poiché il componente aggiuntivo contiene un esperimento, Thunderbird chiede l'accesso completo durante l'installazione.

Applicare un pacchetto memorizza un'istantanea di ogni valore che modifica; *Opzioni › Pacchetti › Annulla* li ripristina. *Opzioni › Impostazioni di Thunderbird › Ripristina i valori predefiniti di Thunderbird* reimposta tutte le preferenze del catalogo. Le preferenze bloccate da un amministratore non vengono mai modificate. Alcune modifiche (ad esempio le conversazioni per le nuove cartelle) si applicano solo alle cartelle aperte in seguito o dopo un riavvio.

## Sviluppo

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) esegue il lint, i test (Node 24 e 26), la verifica di riproducibilità dell'SDK incluso e il packaging a ogni pull request e a ogni push su `main`.
- `extension/`: il componente aggiuntivo (MV3). Tutte le impostazioni e la pagina delle opzioni sono generate da un unico schema, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: i pacchetti. `extension/modules/tbprefs-catalog.js`: le preferenze di Thunderbird mostrate nelle opzioni, che devono corrispondere all'elenco `ALLOWED` in `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs`: l'`@anthropic-ai/sdk` ufficiale, incluso con esbuild e non minificato (vedi [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: mostra l'anteprima di ogni pagina dell'interfaccia in un normale browser, con un Thunderbird simulato. Esegui `python3 -m http.server 8765` e apri `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: stringhe sorgente in inglese con un dizionario per lingua (es, fr, de, it, pt, nl, pl, ru, ja, zh), caricato su richiesta. `<lang>-defaults.js` contiene i nomi localizzati di cartelle ed etichette e i frammenti di testo di esempio. `tests/i18n-coverage.test.js` fallisce se una stringa non ha traduzione in una qualsiasi lingua o se una traduzione perde un `{placeholder}`.
- `scripts/screenshots.mjs`: rigenera `docs/screenshots/` dall'anteprima con Chrome headless (`node scripts/screenshots.mjs`, oppure `--lang=de` per `docs/screenshots/de/`).
- `docs/`: il sito web (GitHub Pages), con una pagina per lingua (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: la ricerca iniziale e la definizione di ogni modulo.

### Pubblicazione di una release

1. Aumenta la versione in `extension/manifest.json`, `package.json` e `package-lock.json` e uniscila in `main`.
2. Pubblica una release di GitHub il cui tag sia quella versione (`v1.3.0` o `1.3.0`).
3. Il [workflow Release](.github/workflows/release.yml) verifica che il tag corrisponda alla versione, esegue il lint e i test, compila i file seguenti e li allega alla release:
   - `thunder-lightning-<version>.xpi`: la build per GitHub, l'unico `.xpi` della release. Il suo manifest riceve un `update_url` che punta a `releases/latest/download/updates.json`, così le installazioni si aggiornano da sole tramite GitHub.
   - `updates.json`: il manifest di aggiornamento letto da quelle installazioni (versione, link di download e hash SHA-256 del file `.xpi`). Poiché viene letto dall'*ultima* release, non contrassegnare una release come pre-release o bozza se deve raggiungerle.
   - `thunder-lightning-<version>-atn-submission.zip`: ciò che va caricato su addons.thunderbird.net, cioè il file `-atn.xpi` (lo stesso componente aggiuntivo senza `update_url`) e l'archivio dei sorgenti per i suoi revisori. Sono compressi in uno zip perché nessuno installi per errore il `-atn.xpi`, dato che quella build non si aggiorna mai da sola.

   Per ricompilare i file di una release esistente, esegui il workflow a mano dalla scheda *Actions* con il suo tag.

## Privacy

Tutto viene eseguito in locale. Il contenuto delle email viene inviato a un servizio esterno solo se **tu** attivi l'assistente IA con un provider cloud. Per impostazione predefinita il componente aggiuntivo chiede conferma prima di farlo. Vedi [PRIVACY.md](PRIVACY.md).

## Licenza

[MPL-2.0](LICENSE)
