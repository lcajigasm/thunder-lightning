# ⚡ Thunder Lightning

**Features from today's leading mail clients (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), in Thunderbird.** You can turn each feature on or off and configure it in detail from the add-on's options.

Thunder Lightning is a Thunderbird MailExtension (Thunderbird 128 or later, Manifest V3).

The interface is available in **English and Spanish**. It follows Thunderbird's language by default, and you can change it under *Options › General › Interface language*.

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

More screenshots are in [docs/screenshots](docs/screenshots), with the Spanish interface in [docs/screenshots/es](docs/screenshots/es).

## Features

| Module | What it does |
|---|---|
| **Command palette** (`Ctrl+Shift+L`) | Fuzzy search over every action, plus jump to folder, filter by category and recent actions. |
| **Snooze** | Hides messages until a chosen time. You can pick a preset, type a natural-language date ("tomorrow 9:30", "friday", "in 3 days") or choose one on a calendar. Messages come back early if someone replies, and can be moved to a folder or just tagged. |
| **Send later** | Schedules a message from the compose window. Sends that were missed while Thunderbird was closed can be sent, asked about or skipped. |
| **Undo send** | A configurable countdown window to cancel a send, with per-recipient exclusions. |
| **Follow-up reminders** | If nobody replies within N days (optionally business days), it notifies you, tags or flags the message, or drafts a nudge (optionally written by the AI). |
| **Split inbox** | Sorts mail into Important, Newsletters, Notifications, Receipts, Calendar and your own categories. Custom categories use rules on from, to, subject, headers or regex. |
| **Screener** | First-time senders wait for your approval. Allow or block them, and seed the allow list from your Sent folder. |
| **Unsubscribe** | One-click unsubscribe (RFC 8058), by mailto or by opening the web page, with a subscriptions dashboard and actions to take afterwards. |
| **Tracker detection** | Flags tracking pixels and tracked links in the messages you open. |
| **Snippets** | Templates with variables (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Time\|10:00}}`…) and shortcuts. |
| **Smart notifications** | New-mail alerts with the sender's photo or initials, what kind of email it is (🔴 needs your attention, 👤 personal, 📅 invitation, 🛡 new sender, 🧾 receipt, 🔔 automatic notice, 📰 newsletter, ⚠️ junk, with the reason: asks a question, asks for something, VIP…) and an excerpt or an AI summary. Choose which kinds alert you, group bursts into one notification, and click to open the message. They replace Thunderbird's own alert while they're on. |
| **Packs** | Ready-made configurations that make Thunderbird work like another client in one click: *Speed and keyboard* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Privacy first* (Proton Mail, Tuta) and *Quiet focus*. Each pack changes Thunderbird's own settings and Thunder Lightning's; you can preview every change first and undo the last pack. |
| **Thunderbird settings** | About 60 of Thunderbird's own options (layout, list style, density, threads, mark as read, reply position, send format, new-mail alerts, remote content, read receipts, junk, archive…) gathered in one page of the add-on's options. |
| **AI assistant** | Summarises messages and threads, suggests quick replies, drafts replies, and improves, proofreads, shortens, changes the tone of or translates your text. It can also extract tasks. Every prompt can be edited. |

There is also a **dashboard** with snoozed, scheduled, follow-up, subscription and screener lists, a **keyboard shortcut editor**, and settings **import/export**.

## Installation

- **From addons.thunderbird.net** (once it is listed): search for "Thunder Lightning".
- **Manually:** download the `.xpi` from [Releases](../../releases). In Thunderbird, open *Add-ons and Themes* → ⚙️ → *Install Add-on From File…*
  The `.xpi` from Releases (not the one ending in `-atn`) keeps itself up to date: Thunderbird checks the latest GitHub release about once a day and installs new versions on its own. To check right away, open *Add-ons and Themes* → ⚙️ → *Check for Updates*. Versions up to 1.3.1 don't have this, so install the first version that does by hand once.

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
- `extension/modules/i18n.js` + `extension/modules/i18n/es-*.js`: English source strings with a Spanish dictionary. `tests/i18n-coverage.test.js` fails if any string lacks a translation.
- `scripts/screenshots.mjs`: regenerates `docs/screenshots/` from the preview with headless Chrome (`node scripts/screenshots.mjs`, or `--lang=es` for `docs/screenshots/es/`).
- `docs/RESEARCH.md`: the initial research and the definition of each module.

### Releasing

1. Bump the version in `extension/manifest.json`, `package.json` and `package-lock.json`, and merge it into `main`.
2. Publish a GitHub release whose tag is that version (`v1.3.0` or `1.3.0`).
3. The [Release workflow](.github/workflows/release.yml) checks that the tag matches the version, runs the lint and the tests, builds the files below and attaches them to the release:
   - `thunder-lightning-<version>.xpi`: the GitHub build. Its manifest gets an `update_url` pointing to `releases/latest/download/updates.json`, so installs update themselves.
   - `updates.json`: the update manifest those installs read (version, download link and SHA-256 hash of the `.xpi`). Because it is read from the *latest* release, don't mark a release as a pre-release or a draft if it should reach them.
   - `thunder-lightning-<version>-atn.xpi`: the same add-on without `update_url`, for addons.thunderbird.net.
   - `thunder-lightning-<version>-source.zip`: the source archive for addons.thunderbird.net reviewers.

   To rebuild the files of an existing release, run the workflow by hand from the *Actions* tab with its tag.

## Privacy

Everything runs locally. Email content is sent to an external service only if **you** enable the AI assistant with a cloud provider. By default the add-on asks for confirmation before doing so. See [PRIVACY.md](PRIVACY.md).

## License

[MPL-2.0](LICENSE)
