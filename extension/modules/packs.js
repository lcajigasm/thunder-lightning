// Configuration packs: ready-made combinations of Thunderbird settings and Thunder Lightning
// settings that make Thunderbird work like another mail client. Applying a pack keeps a snapshot
// of everything it changes, so the last pack can be undone.
import { getSettings, setSettings } from "./settings.js";
import { DEFAULTS, flattenSchema } from "./settings-schema.js";
import { TB_PREFS } from "./tbprefs-catalog.js";
import { tbPrefsAvailable, getTbPrefs, setTbPrefs, resetTbPrefs } from "./tbprefs.js";

const UNDO_KEY = "packUndo";
const LAST_KEY = "lastPack";

// Values shared by several packs.
const CONVERSATIONS = { "mailnews.default_view_flags": 1, "mail.operate_on_msgs_in_collapsed_threads": true };
const REPLY_ABOVE = { "mail.identity.default.reply_on_top": 1, "mail.identity.default.sig_bottom": false, "mail.identity.default.compose_html": true };

export const PACKS = [
  {
    id: "superhuman",
    icon: "🚀",
    name: "Speed and keyboard",
    inspiredBy: "Superhuman",
    description: "Keyboard first and built for inbox zero: compact table, conversations, instant send with Ctrl/⌘+Enter, split inbox, snooze, follow-ups and undo send.",
    tb: {
      "mail.pane_config.dynamic": 2, "mail.threadpane.listview": 1, "mail.uidensity": 0, ...CONVERSATIONS,
      "mailnews.default_sort_order": 2, "mailnews.start_page.enabled": false, "mail.tabs.autoHide": true,
      "mailnews.mark_message_read.auto": true, "mailnews.mark_message_read.delay": false,
      "mail.warn_on_send_accel_key": false, "mail.showCondensedAddresses": true,
      "mailnews.message_display.disable_remote_image": true, "mail.biff.play_sound": false, "mail.chat.enabled": false
    },
    addon: {
      "sendArchive.enabled": true, "sendChecks.enabled": true, "quickSteps.enabled": true, "mute.enabled": true, "insights.enabled": true,
      "aiLabels.enabled": true,
      "palette.enabled": true, "palette.fuzzy": true, "palette.closeAfterAction": true,
      "snooze.enabled": true, "sendLater.enabled": true, "undoSend.enabled": true, "undoSend.seconds": 10,
      "followUp.enabled": true, "snippets.enabled": true,
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": false, "split.cat.calendar.enabled": true
    }
  },
  {
    id: "gmail",
    icon: "📨",
    name: "Gmail style",
    inspiredBy: "Gmail",
    description: "Conversations, a one-line list with no reading pane, replies above the quote, a single archive folder, inbox tabs, 5-second undo send, snooze and nudges.",
    tb: {
      "mail.pane_config.dynamic": 0, "mail.threadpane.listview": 1, "mail.uidensity": 1, ...CONVERSATIONS,
      "mailnews.default_sort_order": 2, "mailnews.start_page.enabled": false,
      "mailnews.mark_message_read.auto": true, "mailnews.mark_message_read.delay": false,
      "mail.openMessageBehavior": 2, ...REPLY_ABOVE, "mail.forward_message_mode": 2,
      "mail.compose.attachment_reminder": true,
      "mail.identity.default.archive_granularity": 0, "mail.identity.default.archive_keep_folder_structure": false
    },
    addon: {
      "mute.enabled": true, "mute.action": "archive", "sendChecks.enabled": true, "sendChecks.attachment": true,
      "undoSend.enabled": true, "undoSend.seconds": 5, "snooze.enabled": true, "sendLater.enabled": true,
      "followUp.enabled": true, "followUp.defaultDays": 3, "followUp.action": "notify_tag", "unsubscribe.enabled": true,
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": false, "split.cat.calendar.enabled": false,
      "screener.enabled": false
    }
  },
  {
    id: "outlook",
    icon: "📅",
    name: "Outlook style",
    inspiredBy: "Microsoft Outlook",
    description: "Reading pane on the right, mark as read after 5 seconds, double-click opens a window, replies above the quote, a focused inbox, rich new-mail alerts, scheduled send and undo send.",
    tb: {
      "mail.pane_config.dynamic": 2, "mail.threadpane.listview": 0, "mail.uidensity": 1, ...CONVERSATIONS,
      "mailnews.default_sort_order": 2,
      "mailnews.mark_message_read.auto": true, "mailnews.mark_message_read.delay": true, "mailnews.mark_message_read.delay.interval": 5,
      "mail.openMessageBehavior": 0, ...REPLY_ABOVE, "mail.forward_message_mode": 2,
      "mail.compose.attachment_reminder": true,
      "mail.biff.use_system_alert": true,
      "mail.identity.default.archive_granularity": 0
    },
    addon: {
      "quickSteps.enabled": true, "sendChecks.enabled": true, "sendChecks.external": true, "cleanup.enabled": true, "mute.enabled": true, "mute.action": "trash",
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": false, "split.cat.calendar.enabled": true,
      "undoSend.enabled": true, "undoSend.seconds": 10, "sendLater.enabled": true, "snooze.enabled": true,
      "followUp.enabled": true, "followUp.action": "notify_tag", "screener.enabled": false,
      "notify.enabled": true, "notify.show.newsletter": false, "notify.show.automated": false
    }
  },
  {
    id: "apple",
    icon: "🍎",
    name: "Apple Mail style",
    inspiredBy: "Apple Mail",
    description: "Three columns with a card list, blocked remote content and tracker detection, rich notifications with the sender's photo and a badge, categories, Remind Me (snooze), Follow Up and 10-second undo send.",
    tb: {
      "mail.pane_config.dynamic": 2, "mail.threadpane.listview": 0, "mail.uidensity": 1, ...CONVERSATIONS,
      "mailnews.default_sort_order": 2, "mailnews.start_page.enabled": false, "mail.tabs.autoHide": true,
      "mailnews.mark_message_read.auto": true, "mailnews.mark_message_read.delay": false,
      "mail.openMessageBehavior": 0, ...REPLY_ABOVE,
      "mailnews.message_display.disable_remote_image": true,
      "mail.biff.use_system_alert": true, "mail.biff.show_badge": true, "mail.biff.play_sound": true
    },
    addon: {
      "undoSend.enabled": true, "undoSend.seconds": 10, "sendLater.enabled": true, "snooze.enabled": true,
      "followUp.enabled": true, "followUp.defaultDays": 3, "tracking.enabled": true, "unsubscribe.enabled": true,
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": true, "split.cat.calendar.enabled": false,
      "screener.enabled": false, "notify.enabled": true, "notify.avatar": "contact"
    }
  },
  {
    id: "hey",
    icon: "👋",
    name: "HEY style",
    inspiredBy: "HEY",
    description: "The Screener decides who reaches you, mail is split into Imbox, The Feed and Paper Trail, spy trackers are blocked and tagged, read receipts are off and there are no new-mail alerts.",
    tb: {
      "mail.pane_config.dynamic": 0, "mail.threadpane.listview": 0, "mail.uidensity": 1, ...CONVERSATIONS,
      "mailnews.start_page.enabled": false,
      "mailnews.message_display.disable_remote_image": true, "mail.mdn.report.enabled": false,
      "mail.receipt.request_return_receipt_on": false,
      "mail.biff.show_alert": false, "mail.biff.play_sound": false, "mail.biff.show_badge": false, "mail.chat.enabled": false
    },
    addon: {
      "cleanup.enabled": false, "mute.enabled": true,
      "screener.enabled": true, "screener.pendingAction": "folder", "screener.autoAllowRecipients": true, "screener.allowAutomated": false,
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": true, "split.cat.calendar.enabled": false,
      "tracking.enabled": true, "tracking.badge": true, "tracking.tag": true, "unsubscribe.enabled": true,
      "snooze.enabled": true, "followUp.enabled": true
    }
  },
  {
    id: "spark",
    icon: "✨",
    name: "Spark style",
    inspiredBy: "Spark",
    description: "Smart inbox (people, notifications, newsletters), smart notifications only for people, a gatekeeper for new senders, card list with a reading pane, snooze, send later, follow-up reminders, templates and undo send.",
    tb: {
      "mail.pane_config.dynamic": 2, "mail.threadpane.listview": 0, "mail.uidensity": 1, ...CONVERSATIONS,
      "mailnews.default_sort_order": 2, "mailnews.start_page.enabled": false, "mail.tabs.autoHide": true,
      "mailnews.mark_message_read.auto": true, "mailnews.mark_message_read.delay": false,
      ...REPLY_ABOVE, "mail.biff.use_system_alert": true
    },
    addon: {
      "mute.enabled": true, "notify.quiet.enabled": true,
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": false, "split.cat.calendar.enabled": true,
      "screener.enabled": true, "screener.pendingAction": "tag", "screener.allowAutomated": true,
      "snooze.enabled": true, "sendLater.enabled": true, "followUp.enabled": true,
      "undoSend.enabled": true, "undoSend.seconds": 5, "snippets.enabled": true, "palette.enabled": true,
      "notify.enabled": true, "notify.show.newsletter": false, "notify.show.automated": false, "notify.show.receipt": false
    }
  },
  {
    id: "privacy",
    icon: "🔒",
    name: "Privacy first",
    inspiredBy: "Proton Mail, Tuta",
    description: "Blocks remote content, never sends read receipts or the Thunderbird version, turns on scam warnings and automatic encryption, detects and tags trackers, and keeps the AI assistant off.",
    tb: {
      "mailnews.message_display.disable_remote_image": true, "mail.phishing.detection.enabled": true,
      "mail.mdn.report.enabled": false, "mail.receipt.request_return_receipt_on": false,
      "mailnews.headers.sendUserAgent": false, "mail.e2ee.auto_enable": true, "mail.compose.add_link_preview": false
    },
    addon: {
      "tracking.enabled": true, "tracking.badge": true, "tracking.detectPixels": true, "tracking.detectLinks": true, "tracking.tag": true,
      "unsubscribe.confirm": true, "ai.enabled": false, "ai.confirmCloud": true
    }
  },
  {
    id: "focus",
    icon: "🧘",
    name: "Quiet focus",
    inspiredBy: "Inbox Zero",
    description: "No new-mail alerts, sounds or badges, no start page or chat; the split inbox, snooze, follow-ups and the command palette help you get to zero.",
    tb: {
      "mail.biff.show_alert": false, "mail.biff.play_sound": false, "mail.biff.show_badge": false,
      "mailnews.start_page.enabled": false, "mail.chat.enabled": false, "mail.tabs.autoHide": true, ...CONVERSATIONS
    },
    addon: {
      "notify.quiet.enabled": true, "notify.quiet.allowVip": true, "notify.quiet.digest": true, "cleanup.enabled": true,
      "snooze.enabled": true, "followUp.enabled": true, "palette.enabled": true, "undoSend.enabled": true,
      "split.enabled": true, "split.cat.important.enabled": true, "split.cat.newsletters.enabled": true,
      "split.cat.notifications.enabled": true, "split.cat.receipts.enabled": true, "split.cat.calendar.enabled": true,
      "unsubscribe.enabled": true
    }
  }
];

const FIELDS = Object.fromEntries(flattenSchema().map((f) => [f.key, f]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function getPack(id) {
  const pack = PACKS.find((p) => p.id === id);
  if (!pack) throw new Error(`Unknown pack: ${id}`);
  return pack;
}

/** Packs for the UI, without the values (those come from previewPack). */
export async function listPacks() {
  const last = (await messenger.storage.local.get(LAST_KEY))[LAST_KEY] || null;
  const undo = (await messenger.storage.local.get(UNDO_KEY))[UNDO_KEY] || null;
  return {
    tbAvailable: tbPrefsAvailable(),
    last,
    undo: undo ? { packId: undo.packId, at: undo.at } : null,
    packs: PACKS.map(({ id, icon, name, inspiredBy, description, tb, addon }) => ({
      id, icon, name, inspiredBy, description, tbCount: Object.keys(tb).length, addonCount: Object.keys(addon).length
    }))
  };
}

/**
 * Every value the pack would change, compared with the current one.
 * Items: { kind: "tb" | "addon", key, label, from, to, options? }
 */
export async function previewPack(id) {
  const pack = getPack(id);
  const changes = [];
  if (tbPrefsAvailable()) {
    const current = await getTbPrefs(Object.keys(pack.tb));
    for (const [name, to] of Object.entries(pack.tb)) {
      const from = current[name]?.value ?? null;
      if (!same(from, to)) changes.push({ kind: "tb", key: name, label: TB_PREFS[name].label, from, to, options: TB_PREFS[name].options, locked: Boolean(current[name]?.locked) });
    }
  }
  const s = await getSettings();
  for (const [key, to] of Object.entries(pack.addon)) {
    if (!same(s[key], to)) changes.push({ kind: "addon", key, label: FIELDS[key].label, from: s[key], to, options: FIELDS[key].options });
  }
  return { id, tbAvailable: tbPrefsAvailable(), changes };
}

/** Apply a pack. parts: { tb, addon } choose which half to apply (both by default). */
export async function applyPack(id, { tb = true, addon = true } = {}) {
  const pack = getPack(id);
  const applyTb = tb && tbPrefsAvailable();
  const snapshot = { packId: id, at: Date.now(), tb: {}, addon: {} };

  if (applyTb) {
    const before = await getTbPrefs(Object.keys(pack.tb));
    for (const [name, info] of Object.entries(before)) snapshot.tb[name] = { value: info.value, hasUserValue: info.hasUserValue };
  }
  if (addon) {
    const s = await getSettings();
    for (const key of Object.keys(pack.addon)) snapshot.addon[key] = s[key];
  }
  await messenger.storage.local.set({ [UNDO_KEY]: snapshot });

  let tbChanged = 0, addonChanged = 0;
  if (applyTb) {
    const locked = new Set(Object.entries(await getTbPrefs(Object.keys(pack.tb))).filter(([, i]) => i.locked).map(([n]) => n));
    const values = Object.fromEntries(Object.entries(pack.tb).filter(([n]) => !locked.has(n)));
    await setTbPrefs(values);
    tbChanged = Object.keys(values).length;
  }
  if (addon) {
    await setSettings(pack.addon);
    addonChanged = Object.keys(pack.addon).length;
  }
  await messenger.storage.local.set({ [LAST_KEY]: { packId: id, at: snapshot.at } });
  return { tbChanged, addonChanged, tbSkipped: tb && !applyTb };
}

/** Put back every value the last applied pack changed. */
export async function undoLastPack() {
  const snap = (await messenger.storage.local.get(UNDO_KEY))[UNDO_KEY];
  if (!snap) return { restored: 0 };
  let restored = 0;
  const tbNames = Object.keys(snap.tb || {});
  if (tbNames.length && tbPrefsAvailable()) {
    const toReset = tbNames.filter((n) => !snap.tb[n].hasUserValue);
    const toSet = Object.fromEntries(tbNames.filter((n) => snap.tb[n].hasUserValue).map((n) => [n, snap.tb[n].value]));
    if (toReset.length) await resetTbPrefs(toReset);
    if (Object.keys(toSet).length) await setTbPrefs(toSet);
    restored += tbNames.length;
  }
  if (Object.keys(snap.addon || {}).length) {
    await setSettings(snap.addon);
    restored += Object.keys(snap.addon).length;
  }
  await messenger.storage.local.remove(UNDO_KEY);
  await messenger.storage.local.remove(LAST_KEY);
  return { restored, packId: snap.packId };
}

/** Exposed for tests: every addon key a pack uses exists and every value is valid as-is. */
export function packProblems() {
  const problems = [];
  for (const p of PACKS) {
    for (const [k, v] of Object.entries(p.addon)) {
      const f = FIELDS[k];
      if (!f) { problems.push(`${p.id}: unknown setting ${k}`); continue; }
      if (typeof v !== typeof DEFAULTS[k]) problems.push(`${p.id}: ${k} has the wrong type`);
      if (f.options && !f.options.some(([o]) => o === v)) problems.push(`${p.id}: ${k}=${v} is not an option`);
      if (f.type === "number" && ((f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max))) problems.push(`${p.id}: ${k} out of range`);
    }
    for (const [n, v] of Object.entries(p.tb)) {
      const def = TB_PREFS[n];
      if (!def) { problems.push(`${p.id}: unknown Thunderbird pref ${n}`); continue; }
      if (def.type === "bool" && typeof v !== "boolean") problems.push(`${p.id}: ${n} must be a boolean`);
      if (def.type === "int" && !Number.isInteger(v)) problems.push(`${p.id}: ${n} must be an integer`);
      if (def.options && !def.options.some(([o]) => o === v)) problems.push(`${p.id}: ${n}=${v} is not an option`);
    }
  }
  return problems;
}
