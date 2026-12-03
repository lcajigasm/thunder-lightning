# Publishing on addons.thunderbird.net (ATN)

## Submission checklist

1. Publish a GitHub release tagged with the version: the Release workflow attaches `thunder-lightning-<version>-atn-submission.zip` to it, among other files. Unzip it to get `thunder-lightning-<version>-atn.xpi` and `thunder-lightning-<version>-source.zip`. (Locally, `npm ci && npm run build` produces the same files in `dist/`.)
2. Go to https://addons.thunderbird.net/developers/addon/submit/, choose **On this site**, and upload the `-atn.xpi`. Don't upload the plain `.xpi`: it has an `update_url` for GitHub self-updates, which addons.thunderbird.net doesn't accept.
3. When asked whether the add-on contains generated or bundled code, answer **Yes** and upload the source zip.
4. Paste the listing text and the reviewer notes below.
5. Upload the screenshots from `docs/screenshots/` (all in English): `packs.png`, `thunderbird-settings.png`, `command-palette.png`, `message-ai-summary.png`, `options.png`, `ai-labels.png`, `insights.png`, `compose.png`, `dashboard.png`, `undo-send.png`. For the Spanish version of the listing, upload the same set from `docs/screenshots/es/`. To regenerate them, run `node scripts/screenshots.mjs` (English) and `node scripts/screenshots.mjs --lang=es` (Spanish).
6. Categories: *Message and News Reading*, *Miscellaneous*. Licence: MPL-2.0. Privacy policy: the contents of `PRIVACY.md`.

## Listing

**Name:** Thunder Lightning

**Summary (≤250 chars):** Snooze, send later, undo send, follow-up reminders, split inbox, sender screener, one-click unsubscribe, tracker detection, snippets, command palette and an optional AI assistant. Every feature can be switched off and configured.

**Description:**

Thunder Lightning brings the features of modern mail clients to Thunderbird:

- ⌨️ Command palette (Ctrl+Shift+L) with fuzzy search for every action
- ⏰ Snooze messages until a preset, a natural-language date or a custom date; they come back early if someone replies
- 📤 Send later, with handling for sends missed while Thunderbird was closed
- ↩️ Undo send, with a configurable countdown
- 🔔 Follow-up reminders when nobody replies, with an optional AI nudge draft
- 🗂️ Split inbox (Important, Newsletters, Notifications, Receipts, Calendar and custom rule-based categories)
- 🛡️ Screener: first-time senders wait for your approval
- 🚫 One-click unsubscribe (RFC 8058) and a subscriptions dashboard
- 🕵️ Tracking pixel and tracked-link detection
- 🧩 Snippets with variables
- 🔔 Smart notifications: sender photo or initials, the kind of email (needs your attention, personal, newsletter, automatic notice…) and an excerpt or AI summary
- 🎛️ Packs: make Thunderbird work like Gmail, Outlook, Apple Mail, HEY, Spark or Superhuman in one click, with a preview and undo
- 🐦 Thunderbird's own layout, reading, composing, alert, privacy, junk and archive settings, gathered in one page
- ✨ Optional AI assistant (off by default): summarise, reply suggestions, draft, improve, proofread, shorten, change tone, translate, extract tasks. It can use Claude (your own API key), on-device Apple Intelligence or a local Ollama.

Everything is configurable, down to prompts, presets and keyboard shortcuts. The interface is available in English and Spanish.

## Notes for reviewers

- **Bundled third-party code:** `extension/vendor/anthropic.mjs` is the official Anthropic TypeScript SDK `@anthropic-ai/sdk@1.14.0` (MIT), bundled **unminified** with `esbuild@0.28.2`. To reproduce it, run `npm ci && npm run build:vendor` (the entry point is `scripts/vendor-entry.js`, and the exact command is in `package.json` → `scripts.build:vendor`). All other code is hand-written and unminified.
- **Remote connections:** none by default. `https://api.anthropic.com/*` is used only when the user enables the AI assistant and selects Claude. A confirmation step runs before the first request of each session (setting `ai.confirmCloud`, on by default). `optional_host_permissions: <all_urls>` is requested at runtime, and only when the user explicitly grants it from the options page, for (a) RFC 8058 one-click unsubscribe POSTs to the sender's `List-Unsubscribe` URL and (b) a user-configured Ollama server.
- **Data collection consent:** Thunderbird does not use Firefox's install-time data-collection consent flow, so `data_collection_permissions` is not declared. Consent is obtained inside the add-on: AI is disabled by default, the provider and API key have to be configured by the user, and the per-session confirmation applies. No telemetry.
- **Experiment API `tlPrefs`** (`extension/experiments/tlPrefs/`): needed because MailExtensions can't change Thunderbird's own preferences. It exposes only `get`, `set` and `reset`, and each of them refuses any preference outside the hard-coded `ALLOWED` list (about 60 mail UI, compose, alert, privacy, junk and archive prefs, each with its type). It validates the type of every value, refuses the whole call before writing if one name isn't allowed, and never changes locked prefs. It is used by *Options › Thunderbird settings* and by the configuration packs, only when the user clicks. The list is the same as `extension/modules/tbprefs-catalog.js` (checked by `tests/unit.test.js`).
- **nativeMessaging:** used only for the optional Apple Intelligence helper (`native/apple-intelligence`, Swift source included). The helper is installed manually by the user with `install.sh`. Without it, the add-on works normally.
- **optional_permissions: addressBooks:** requested only from the options page (*Smart notifications › Use contact photos*), to show the sender's contact photo in new-mail notifications. Without it, notifications show the sender's initials. The add-on only calls `addressBooks.contacts.query` and `getPhoto`; it never writes to address books. (Before 1.5.0 the manifest asked for a non-existent `addressBooksRead` permission, so contact photos never worked.)
- **Smart notifications** (off by default) may turn off Thunderbird's own new-mail alert (`mail.biff.show_alert`, through the `tlPrefs` experiment) to avoid duplicate alerts, and put back the previous value when they're turned off. AI summaries in notifications never use a cloud provider unless the user turns on `notify.aiCloud`.
- **Permissions:**
  - `messagesRead`, `messagesUpdate`, `messagesMove`, `messagesDelete`, `messagesTags`, `messagesTagsList`, `accountsRead`, `accountsFolders`: classification, snooze, screener, unsubscribe follow-up actions, and reply detection for snooze and follow-ups.
  - `compose`, `compose.send`, `compose.save`: send later (saving a draft and sending it at the scheduled time), undo send, snippets and AI writing tools.
  - `alarms`: scheduled snooze, send and follow-up timers. `notifications`: reminders. `storage`: settings and state. `menus`, `tabs`: context menus and dashboards.
- **How to test without an account:** in the options, enable *Snooze* and *Split inbox* (on by default), select some messages and press Ctrl+Shift+L. The automated tests (`npm test`) run the real background script against an in-memory mock of the Thunderbird APIs.
