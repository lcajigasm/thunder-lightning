# ⚡ Thunder Lightning

**English** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Features from today's leading mail clients (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), in Thunderbird.** You can turn each feature on or off and configure it in detail from the add-on's options.

Thunder Lightning is a Thunderbird MailExtension (Thunderbird 128 or later, Manifest V3).

The interface is available in **11 languages**: English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Russian, Japanese and Simplified Chinese. It follows Thunderbird's language by default, and you can change it under *Options › General › Interface language*. On first install, folder and tag names and the sample snippets are created in that language too.

Website: <https://lcajigasm.github.io/thunder-lightning/>

<p align="center">
  <img src="docs/screenshots/command-palette.png" alt="Command palette filtering snooze actions" width="420">
  <img src="docs/screenshots/message-ai-summary.png" alt="Message panel with an AI summary, snooze, unsubscribe and tracker report" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/options.png" alt="Options page: every feature can be switched off and configured" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/packs.png" alt="Packs: make Thunderbird work like Gmail, Outlook, Apple Mail, HEY, Spark and more" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/insights.png" alt="Insights: email volume, busiest hours, categories, top senders and reply times" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/ai-labels.png" alt="AI labels: To respond, FYI, Meeting, Marketing and Cold pitch, each with what it means and what it does" width="860">
</p>

More screenshots are in [docs/screenshots](docs/screenshots), with each translated interface in its own folder (for example [docs/screenshots/es](docs/screenshots/es) or [docs/screenshots/de](docs/screenshots/de)).

## Features

| Module | What it does |
|---|---|
| **Command palette** (`Ctrl+Shift+L`) | Fuzzy search over every action, plus jump to folder, filter by category and recent actions. |
| **Snooze** | Hides messages until a chosen time. You can pick a preset, type a natural-language date ("tomorrow 9:30", "friday", "in 3 days") or choose one on a calendar. Messages come back early if someone replies, and can be moved to a folder or just tagged. |
| **Send later** | Schedules a message from the compose window. Sends that were missed while Thunderbird was closed can be sent, asked about or skipped. |
| **Undo send** | A configurable countdown window to cancel a send, with per-recipient exclusions. |
| **Send checks** | Looks over each message before it leaves, like Outlook's MailTips: an attachment mentioned but missing (in 11 languages), an empty subject or body, recipients outside your organization, too many recipients (with a hint to use Bcc), words you want to be warned about, and leftover placeholders such as `[NAME]` or `TODO`. You choose *Go back and edit* or *Send anyway*. |
| **Follow-up reminders** | If nobody replies within N days (optionally business days), it notifies you, tags or flags the message, or drafts a nudge (optionally written by the AI). |
| **Quick steps** | Outlook-style macros: one click or palette entry runs several actions on the selected messages (mark read, star, tag, category, move, copy, archive, trash, snooze, mute, reply with a snippet, forward, approve or block the sender). Four are included and you can add your own. |
| **Mute thread** | Gmail-style: new replies in a muted conversation are marked as read and archived (or trashed) so they never reach the inbox. Optionally unmute when a message is addressed only to you. |
| **Send and archive** | Archives the original message when you reply to it, like Gmail's *Send & archive* or Superhuman's *Mark done*. Off by default. |
| **Clean up sender** | Archives, marks as read or trashes everything from the selected sender in one go, keeping starred messages. |
| **Auto-cleanup** | Rules that tidy the inbox on their own, like Outlook's Sweep: for example archive newsletters after 14 days or read notifications after 7. Rules match category, sender, subject, age and read state, and you can preview them before running. |
| **Split inbox** | Sorts mail into Important, Newsletters, Notifications, Receipts, Calendar and your own categories. Custom categories use rules on from, to, subject, headers or regex. |
| **Screener** | First-time senders wait for your approval. Allow or block them, and seed the allow list from your Sent folder. |
| **Unsubscribe** | One-click unsubscribe (RFC 8058), by mailto or by opening the web page, with a subscriptions dashboard and actions to take afterwards. |
| **Tracker detection** | Flags tracking pixels and tracked links in the messages you open. |
| **Snippets** | Templates with variables (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Time\|10:00}}`…) and shortcuts. |
| **Insights** | Local statistics: mail received and sent per day, busiest hours and weekdays, mail by category, top senders, recipients and domains, and your median reply time. |
| **Smart notifications** | New-mail alerts with the sender's photo or initials, what kind of email it is (🔴 needs your attention, 👤 personal, 📅 invitation, 🛡 new sender, 🧾 receipt, 🔔 automatic notice, 📰 newsletter, ⚠️ junk, with the reason: asks a question, asks for something, VIP…) and an excerpt or an AI summary. Choose which kinds alert you, group bursts into one notification, and click to open the message. **Quiet hours** hold alerts during a time window (and at weekends), let VIPs or urgent mail through, and show one summary when they end. They replace Thunderbird's own alert while they're on. |
| **Packs** | Ready-made configurations that make Thunderbird work like another client in one click: *Speed and keyboard* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Privacy first* (Proton Mail, Tuta) and *Quiet focus*. Each pack changes Thunderbird's own settings and Thunder Lightning's; you can preview every change first and undo the last pack. |
| **Thunderbird settings** | About 60 of Thunderbird's own options (layout, list style, density, threads, mark as read, reply position, send format, new-mail alerts, remote content, read receipts, junk, archive…) gathered in one page of the add-on's options. |
| **AI assistant** | Summarises messages and threads, suggests quick replies, drafts replies, and improves, proofreads, shortens, changes the tone of or translates your text. It can also extract tasks. Every prompt can be edited. |
| **AI labels** | The AI reads each new email and tags it with one of your labels: *To respond*, *FYI*, *Meeting*, *Marketing* and *Cold pitch* come built in. Write your own labels with a description of when to use each, and choose whether a label also marks the email as read or archives it. Off by default. New mail is labelled only by on-device Apple Intelligence or Ollama unless you allow a cloud provider. You can also label selected messages, or this week's inbox, from the context menu or the command palette. |

There is also a **dashboard** with snoozed, scheduled, follow-up, subscription, screener, muted, cleanup and insights tabs, a **keyboard shortcut editor**, and settings **import/export**. Every feature has its own switch, and about 300 settings (including Thunderbird's own) are in the options page.

### Performance

Several features look at the same new message within milliseconds. Message headers, bodies and your own addresses are kept in small short-lived caches, so each new message is read once instead of once per feature, and only the dictionary of the language in use is loaded.

## Installation

- **From GitHub, with automatic updates through GitHub:** download `thunder-lightning-<version>.xpi` from the [latest release](../../releases/latest). In Thunderbird, open *Add-ons and Themes* → ⚙️ → *Install Add-on From File…*

  > **The version you download from GitHub updates itself through GitHub.** Thunderbird checks the latest GitHub release about once a day and installs new versions on its own. To check right away, open *Add-ons and Themes* → ⚙️ → *Check for Updates*.

  Copies that don't update themselves: a `-atn.xpi` taken from a release up to 1.5.0 (that build is only for addons.thunderbird.net), and versions up to 1.3.1. If you have one of them, install the GitHub `.xpi` by hand once, and it keeps itself up to date from then on.
- **From addons.thunderbird.net** (once it is listed): search for "Thunder Lightning". That copy gets its updates from addons.thunderbird.net.

### AI providers (optional; AI is off by default)

- **Claude (Anthropic API):** paste your API key in the options. The default model is `claude-opus-5-5`, and you can change it.
- **Ollama:** set the server URL (default `http://localhost:11434`), then grant the host permission from the options.
- **Apple Intelligence (macOS 26+, Apple silicon):** runs on-device with FoundationModels through a small native helper:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  To remove it, run `sh native/apple-intelligence/uninstall.sh`. Apple only allows Private Cloud Compute from signed apps with an Apple entitlement, so the helper uses the on-device model.

### Packs and Thunderbird settings

WebExtensions can't change Thunderbird's own preferences, so Thunder Lightning includes a small **experiment API** (`extension/experiments/tlPrefs/`) that reads and writes a fixed allowlist of preferences, and nothing else. The allowlist matches the catalog in `extension/modules/tbprefs-catalog.js` (a test checks it). Because the add-on contains an experiment, Thunderbird asks for full access when you install it.

Applying a pack stores a snapshot of every value it changes; *Options › Packs › Undo* puts them back. *Options › Thunderbird settings › Restore Thunderbird's defaults* resets every pref in the catalog. Prefs locked by an administrator are never changed. Some changes (for example threading for new folders) only apply to folders opened afterwards or after a restart.

## Development

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) runs the lint, the tests (Node 24 and 26), the vendored SDK reproducibility check and packaging on every pull request and every push to `main`.
- `extension/`: the add-on (MV3). All settings and the options page are generated from one schema, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: the packs. `extension/modules/tbprefs-catalog.js`: the Thunderbird preferences shown in the options, which must match the `ALLOWED` list in `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs`: the official `@anthropic-ai/sdk`, bundled with esbuild and not minified (see [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: previews every UI page in a normal browser, with a mocked Thunderbird. Run `python3 -m http.server 8765` and open `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: English source strings with one dictionary per language (es, fr, de, it, pt, nl, pl, ru, ja, zh), loaded on demand. `<lang>-defaults.js` holds the localized folder and tag names and sample snippets. `tests/i18n-coverage.test.js` fails if any string lacks a translation in any language or a translation loses a `{placeholder}`.
- `scripts/screenshots.mjs`: regenerates `docs/screenshots/` from the preview with headless Chrome (`node scripts/screenshots.mjs`, or `--lang=de` for `docs/screenshots/de/`).
- `docs/`: the website (GitHub Pages), with one page per language (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: the initial research and the definition of each module.

### Releasing

1. Bump the version in `extension/manifest.json`, `package.json` and `package-lock.json`, and merge it into `main`.
2. Publish a GitHub release whose tag is that version (`v1.3.0` or `1.3.0`).
3. The [Release workflow](.github/workflows/release.yml) checks that the tag matches the version, runs the lint and the tests, builds the files below and attaches them to the release:
   - `thunder-lightning-<version>.xpi`: the GitHub build, the only `.xpi` on the release. Its manifest gets an `update_url` pointing to `releases/latest/download/updates.json`, so installs update themselves through GitHub.
   - `updates.json`: the update manifest those installs read (version, download link and SHA-256 hash of the `.xpi`). Because it is read from the *latest* release, don't mark a release as a pre-release or a draft if it should reach them.
   - `thunder-lightning-<version>-atn-submission.zip`: what to upload to addons.thunderbird.net, namely the `-atn.xpi` (the same add-on without `update_url`) and the source archive for its reviewers. They come zipped so nobody installs the `-atn.xpi` by mistake, because that build never updates itself.

   To rebuild the files of an existing release, run the workflow by hand from the *Actions* tab with its tag.

## Privacy

Everything runs locally. Email content is sent to an external service only if **you** enable the AI assistant with a cloud provider. By default the add-on asks for confirmation before doing so. See [PRIVACY.md](PRIVACY.md).

## License

[MPL-2.0](LICENSE)
