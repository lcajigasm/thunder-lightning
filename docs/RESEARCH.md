# Thunder Lightning: research and definition

Date: 2 December 2026. Thunderbird installed for this research: **161.0** (monthly release). Current ESR: 153.8.

## 1. Current state of Thunderbird (end of 2026)

What desktop Thunderbird **has** or is building. Sources: the official roadmap (roadmaps.thunderbird.net, updated 22 Oct 2026) and the WebExtension API documentation (MV3, TB 161).

| Area | Status |
|---|---|
| Exchange (EWS / Graph) | Available since 145; calendar and address book support being added |
| "Panorama" global database | In progress; it will enable the **conversation view** (planned) |
| Redesigned settings, compose and calendar dialogs | In progress (first wave late 2026) |
| Native notifications with quick actions | Available (Jul 2025) |
| Anti-tracking / anti-phishing | "Ongoing improvements" (remote content blocked by default) |
| OAuth2, Account Hub, discreet signatures | Available |
| JMAP | Planned for 2027 |
| Thundermail (Pro webmail) | Has *scheduled send* and new shortcuts, **but only on the web, not on desktop** |
| Extension API | Extensive: `messages`, `messages.tags`, `compose` (send/save, `onBeforeSend`, `onAfterSend`), `mailTabs`, `messageDisplay`, `menus`, `folders`, `alarms`, `commands` |

No official source mentions any of these for desktop: snooze, send later, undo send, split inbox, screener, follow-up reminders, bulk unsubscribe, tracking-pixel detection, an AI assistant, templates with variables, or a command palette. On Mozilla Connect (connect.mozilla.org), users ask for native snooze, send later and translation, and some say they left Thunderbird because these are missing.

## 2. What the leading clients offer

Superhuman, Spark, HEY, Gmail, Outlook (Copilot), Shortwave, Notion Mail and Apple Mail:

| Feature | Superhuman | Spark | HEY | Gmail | Outlook | Apple Mail | **Thunderbird 161** |
|---|---|---|---|---|---|---|---|
| Snooze | ✅ | ✅ | ✅ (Set aside) | ✅ | ✅ | ✅ | ❌ |
| Send later | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ (only a manual "Send Later" queue) |
| Undo send | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| "If no reply" reminders | ✅ | ✅ | ❌ | ✅ (nudges) | ✅ | ✅ (Follow up) | ❌ |
| Split inbox / categories | ✅ Split Inbox | ✅ Smart Inbox | ✅ Imbox/Feed/Paper Trail | ✅ tabs | ✅ Focused | ✅ categories | ❌ (manual tags and filters only) |
| New-sender screener | partial | ✅ Gatekeeper | ✅ Screener | ❌ | ❌ | ❌ | ❌ |
| Bulk unsubscribe | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Tracking-pixel warning | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ (Privacy Protection) | partial (blocks remote content, no report) |
| AI: summary, draft, proofread, translate, quick replies | ✅ | ✅ | ❌ | ✅ Gemini | ✅ Copilot | ✅ Apple Intelligence | ❌ |
| Templates / snippets with variables | ✅ | ✅ | ❌ | partial | ✅ | ❌ | partial (templates without variables) |
| Command palette (Cmd+K) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

## 3. Definition: what the extension covers

**Thunder Lightning** is a Manifest V3 MailExtension (TB ≥ 128) with 11 modules. Each module has its **own on/off switch**, and every parameter is in the options page. That page is generated from a single schema (`extension/modules/settings-schema.js`), so no setting is ever left out of the UI.

| # | Module | What it does | Thunderbird APIs |
|---|---|---|---|
| 1 | **Snooze** | Takes the message out of the inbox and brings it back at the chosen time (unread, flagged, tagged, with a notification). It comes back early if a reply arrives in the thread | `messages.move`, `alarms`, `folders.create`, `onNewMailReceived` |
| 2 | **Send later** | Saves the draft and sends it at the set time. Retries on failure and applies a policy for sends missed while Thunderbird was closed | `compose.saveMessage`, `compose.beginNew(draft)`, `compose.sendMessage` |
| 3 | **Undo send** | Holds the send for N seconds and shows a countdown window with "Undo" and "Send now" buttons | `compose.onBeforeSend` (async cancel) |
| 4 | **Follow-up** | "Remind me if nobody replies in N days". Detects replies through `In-Reply-To`/`References` and the subject. When the time is up it notifies you, tags the message or drafts a nudge | `compose.onAfterSend`, `messages.query`, `messages.getHeaders` |
| 5 | **Split inbox** | Sorts incoming mail into Important, Newsletters, Notifications, Receipts, Calendar and custom categories. Uses VIPs, `List-*` and `Precedence` headers, no-reply senders, keywords, domains and JSON rules. Views switch with one click | `messages.tags`, `mailTabs.setQuickFilter` |
| 6 | **Screener** | First-time senders wait until you approve them. Blocked senders are moved, archived, marked read or sent to the trash. People you write to are approved automatically | `messages.move/delete/archive`, `storage` |
| 7 | **Unsubscribe** | Scans `List-Unsubscribe` and groups by sender. Unsubscribes in one click (RFC 8058) or through the URL or mailto, then archives or deletes everything from that sender | `fetch` (optional permission), `compose`, `windows.openDefaultBrowser` |
| 8 | **Anti-tracking** | Detects tracking pixels and tracked links, shows a count in the message toolbar and the details of what it found | `messageDisplay.onMessagesDisplayed`, `messages.getFull` |
| 9 | **AI assistant** | Message and thread summaries, quick replies, replies drafted from an instruction, improve, proofread, shorten, change tone, translate and extract tasks. Providers: **Claude** (Anthropic API), **Apple Intelligence** (on-device or Private Cloud Compute, through a native Swift helper) and **Ollama** (local). All system prompts can be edited | `compose.*`, `runtime.sendNativeMessage` |
| 10 | **Snippets** | Templates with variables (`{{to.firstName}}`, `{{me.name}}`, `{{date}}`, `{{ask:Price}}`…), inserted from the compose toolbar | `compose.get/setComposeDetails` |
| 11 | **Command palette** | Cmd/Ctrl+Shift+L: fuzzy search over actions, folders, views, snippets and AI features | `commands`, `action` popup |

Also included: a **dashboard** with tabs for snoozed, scheduled, follow-up, subscriptions and screener; context menus in the message list; and keyboard shortcuts you can reassign.

### Out of scope (and why)

- **Native conversation view:** it depends on Panorama, which lives in Thunderbird's core. An extension cannot replace the message list.
- **Syncing snoozes or scheduled sends across devices:** they live in the local Thunderbird. Scheduled sends need Thunderbird to be running at the set time; anything missed is handled by the "missed sends" setting.
- **Siri:** Thunderbird publishes no App Intents and no AppleScript dictionary. A proper integration needs an App Intents helper that talks to the extension through the native host. This is planned for phase 2.
- **macOS Writing Tools in Thunderbird's editor:** they need Gecko to support them in its text fields, which an extension cannot enable. The Apple Intelligence provider in module 9 fills this gap.

## 4. Privacy

- Nothing leaves the computer except cloud AI (Claude, or Apple PCC) and HTTP unsubscribe requests, and both can be turned off.
- "Confirm before sending content to the cloud" is on by default.
- By default, if a message is over the AI's character limit, you get a warning instead of a silent truncation.
- The API key is stored in the Thunderbird profile's `storage.local`.

## 5. Second review (3 December 2026)

Thunderbird 160.0 (10 Nov 2026) is the current release, and 153.x is the ESR. The desktop roadmap (updated 22 Oct 2026) still lists the conversation view as planned (it depends on the Panorama database) and JMAP for 2027. It mentions no snooze, outgoing checks, macros or mute thread. The add-on APIs added since 140 make several extension features cheaper: `messages.getHeaders` (147), `compose.onAfterSend` details (147), `sortType` in `messages.list` (148), declarative message display and compose scripts (151), and `messages.saveMessage`/`sendMessage` (153). Thunder Lightning still supports 128, so it uses these APIs only when they exist.

Sources: <https://www.thunderbird.net/en-US/thunderbird/160.0/releasenotes/>, <https://roadmaps.thunderbird.net/en-US/desktop>, and the changelogs at <https://webextension-api.thunderbird.net/en/mv3/>.

What the leading clients added, and what this release adds in response:

| Gap | Clients | Thunder Lightning module |
|---|---|---|
| Outgoing checks (forgotten attachment, external or too many recipients, empty subject) | Outlook MailTips, Gmail | **Send checks** (`compose.onBeforeSend`, `compose.listAttachments`) |
| One-click macros | Outlook Quick Steps, Missive | **Quick steps** |
| Mute / ignore conversation | Gmail, Outlook (Ignore), Apple Mail, Spark | **Mute thread** (References / In-Reply-To) |
| Send & archive / mark done | Gmail, Superhuman, Spark, Mimestream | **Send and archive** (`relatedMessageId` + `onAfterSend`) |
| Sweep / bulk clean-up | Outlook Sweep, Superhuman, Spark | **Auto-cleanup** rules and **Clean up sender** |
| Quiet hours and notification digest | Gmail, Outlook, Spark, HEY | **Quiet hours** in smart notifications |
| Email analytics | Viva Insights for Outlook, Superhuman | **Insights** tab in the dashboard |
| Localized UI | All of them | **11 interface languages** |

Done in 1.5.0: AI labels with optional archive and mark as read (Superhuman Auto Labels, Gmail AI Inbox, Shortwave), on-device by default.

Considered for later: "ask your inbox" questions answered with AI, a sender sidebar, and a keyboard triage mode that shows one message at a time.

Optimizations in this release: short-lived LRU caches for message headers and bodies, plus a cache of the user's own addresses. Each new message is read once instead of once per module. Language dictionaries are loaded on demand, so a page loads only the language in use.
