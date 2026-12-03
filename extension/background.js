import { getSettings, setSettings, resetSettings, applyLocaleDefaults } from "./modules/settings.js";
import { initI18n, t } from "./modules/i18n.js";
import { SCHEMA, DEFAULTS } from "./modules/settings-schema.js";
import { presetLabel } from "./modules/util.js";
import { notify, selectedMessages, allFolders, activeMailTab, getState } from "./modules/tb.js";
import * as snooze from "./modules/snooze.js";
import * as sendLater from "./modules/sendLater.js";
import * as undoSend from "./modules/undoSend.js";
import * as followUp from "./modules/followUp.js";
import * as split from "./modules/split.js";
import * as screener from "./modules/screener.js";
import * as unsubscribe from "./modules/unsubscribe.js";
import * as tracking from "./modules/tracking.js";
import * as snippets from "./modules/snippets.js";
import * as ai from "./modules/ai/index.js";
import { allCategories } from "./modules/classifier.js";
import { TB_PREF_GROUPS } from "./modules/tbprefs-catalog.js";
import { tbPrefsAvailable, getTbPrefs, setTbPrefs, resetTbPrefs } from "./modules/tbprefs.js";
import * as packs from "./modules/packs.js";
import * as smartNotify from "./modules/smartNotify.js";
import * as sendChecks from "./modules/sendChecks.js";
import * as workflow from "./modules/workflow.js";
import * as cleanup from "./modules/cleanup.js";
import * as insights from "./modules/insights.js";
import * as aiLabels from "./modules/aiLabels.js";

// ------------------------------------------------------------------ i18n
// Event pages can restart and receive an event before init() runs, so every entry point awaits this.
let i18nReady = null;
function ensureI18n(force = false) {
  if (force || !i18nReady) i18nReady = initI18n().catch((e) => console.error("i18n init failed", e));
  return i18nReady;
}

// ------------------------------------------------------------------ alarms
const TICK = "tl-tick";

async function ensureTick() {
  const s = await getSettings();
  const existing = await messenger.alarms.get(TICK);
  if (!existing || existing.periodInMinutes !== s["general.tickMinutes"]) {
    await messenger.alarms.create(TICK, { periodInMinutes: s["general.tickMinutes"], delayInMinutes: 1 });
  }
}

async function processAll(startup = false) {
  const s = await getSettings();
  if (s["snooze.enabled"]) await snooze.processDue().catch(console.error);
  if (s["sendLater.enabled"]) await sendLater.processDue({ startup }).catch(console.error);
  if (s["followUp.enabled"]) await followUp.processDue().catch(console.error);
  if (s["cleanup.enabled"]) await cleanup.processDue().catch(console.error);
  await smartNotify.flushQuietDigest().catch(console.error);
  if (s["mute.enabled"]) await workflow.expireMuted().catch(console.error);
}

messenger.alarms.onAlarm.addListener(async (alarm) => {
  const [kind, id] = alarm.name.split(":");
  try {
    await ensureI18n();
    if (alarm.name === TICK) return processAll();
    if (kind === "snooze") return snooze.wake(id);
    if (kind === "send") return sendLater.sendNow(id);
    if (kind === "followup") return followUp.check(id);
  } catch (e) { console.error("alarm", alarm.name, e); }
});

// ------------------------------------------------------------------ mail events
messenger.messages.onNewMailReceived.addListener(async (folder, list) => {
  const messages = list?.messages || [];
  if (!messages.length) return;
  await ensureI18n();
  // Follow-ups and snoozes must see every reply, even in muted threads.
  await snooze.onNewMail(messages).catch(console.error);
  await followUp.onNewMail(messages).catch(console.error);
  const muted = new Set(await workflow.onNewMail(folder, messages).catch((e) => { console.error(e); return []; }));
  const rest = messages.filter((m) => !muted.has(m.id));
  if (!rest.length) return;
  await screener.onNewMail(folder, rest).catch(console.error);
  await split.onNewMail(folder, rest).catch(console.error);
  await smartNotify.onNewMail(folder, rest).catch(console.error);
  await aiLabels.onNewMail(folder, rest).catch(console.error);
});

messenger.notifications.onClicked.addListener((id) => smartNotify.onClicked(id).catch(console.error));

messenger.compose.onBeforeSend.addListener(async (tab, details) => {
  await ensureI18n();
  const checked = await sendChecks.onBeforeSend(tab, details);
  if (checked?.cancel) { undoSend.consumeBypass(tab.id); return checked; }
  workflow.onBeforeSend(tab, details);
  return undoSend.onBeforeSend(tab, details);
});

messenger.compose.onAfterSend.addListener(async (tab, sendInfo) => {
  await ensureI18n();
  await followUp.onAfterSend(tab, sendInfo).catch(console.error);
  await screener.onAfterSend(tab, sendInfo).catch(console.error);
  await workflow.onAfterSend(tab, sendInfo).catch(console.error);
});

messenger.messageDisplay.onMessagesDisplayed.addListener(async (tab, displayed) => {
  await ensureI18n();
  await tracking.onMessagesDisplayed(tab, displayed).catch(console.error);
});

// ------------------------------------------------------------------ menus
async function buildMenus() {
  await messenger.menus.removeAll();
  const s = await getSettings();
  const add = (props) => messenger.menus.create(props);
  if (s["menus.messageList"]) {
    if (s["snooze.enabled"] && s["snooze.contextMenu"]) {
      add({ id: "tl-snooze", title: t("⏰ Snooze"), contexts: ["message_list"] });
      for (const p of s["snooze.presets"]) add({ id: `tl-snooze:${p}`, parentId: "tl-snooze", title: presetLabel(p), contexts: ["message_list"] });
      add({ id: "tl-snooze-sep", parentId: "tl-snooze", type: "separator", contexts: ["message_list"] });
      add({ id: "tl-snooze:custom", parentId: "tl-snooze", title: t("Pick a date…"), contexts: ["message_list"] });
    }
    if (s["split.enabled"] && s["menus.splitMove"]) {
      add({ id: "tl-cat", title: t("🗂 Move to category"), contexts: ["message_list"] });
      for (const c of allCategories(s)) add({ id: `tl-cat:${c.id}`, parentId: "tl-cat", title: c.name, contexts: ["message_list"] });
      add({ id: "tl-cat:none", parentId: "tl-cat", title: t("No category"), contexts: ["message_list"] });
    }
    if (s["screener.enabled"] && s["menus.screener"]) {
      add({ id: "tl-scr", title: "🛡 Screener", contexts: ["message_list"] });
      add({ id: "tl-scr:allow", parentId: "tl-scr", title: t("Approve sender"), contexts: ["message_list"] });
      add({ id: "tl-scr:block", parentId: "tl-scr", title: t("Block sender"), contexts: ["message_list"] });
    }
    if (s["unsubscribe.enabled"] && s["menus.unsubscribe"]) add({ id: "tl-unsub", title: t("🚫 Unsubscribe from this sender"), contexts: ["message_list"] });
    if (s["ai.enabled"] && s["menus.ai"] && s["ai.feature.summarize"]) add({ id: "tl-ai-sum", title: t("✨ AI: summarize"), contexts: ["message_list"] });
    if (s["ai.enabled"] && s["aiLabels.enabled"] && s["menus.aiLabels"]) add({ id: "tl-ai-label", title: t("🏷 AI: label"), contexts: ["message_list"] });
    if (s["quickSteps.enabled"] && s["menus.quickSteps"]) {
      const steps = await workflow.listQuickSteps();
      if (steps.length) {
        add({ id: "tl-qs", title: t("⚡ Quick steps"), contexts: ["message_list"] });
        for (const q of steps) add({ id: `tl-qs:${q.index}`, parentId: "tl-qs", title: `${q.icon} ${q.name}`, contexts: ["message_list"] });
      }
    }
    if (s["mute.enabled"] && s["menus.mute"]) add({ id: "tl-mute", title: t("🔇 Mute thread"), contexts: ["message_list"] });
    if (s["menus.cleanupSender"]) add({ id: "tl-cleanup-sender", title: t("🧹 Clean up sender"), contexts: ["message_list"] });
  }
  if (s["menus.toolsMenu"]) {
    add({ id: "tl-tools-dashboard", title: t("Thunder Lightning: dashboard"), contexts: ["tools_menu"] });
    add({ id: "tl-tools-options", title: t("Thunder Lightning: options"), contexts: ["tools_menu"] });
  }
}

async function openPicker(purpose, ids) {
  await messenger.windows.create({ url: messenger.runtime.getURL(`ui/picker/picker.html?purpose=${purpose}&ids=${ids.join(",")}`), type: "popup", width: 380, height: 420 });
}

async function openPage(path) {
  const url = messenger.runtime.getURL(path);
  await messenger.tabs.create({ url });
}

messenger.menus.onClicked.addListener(async (info, tab) => {
  await ensureI18n();
  try {
    const id = String(info.menuItemId);
    const msgs = info.selectedMessages ? (info.selectedMessages.messages || []) : await selectedMessages(tab);
    if (id === "tl-tools-dashboard") return openPage("ui/dashboard/dashboard.html");
    if (id === "tl-tools-options") return messenger.runtime.openOptionsPage();
    if (!msgs.length) return;
    if (id === "tl-snooze:custom") return openPicker("snooze", msgs.map((m) => m.id));
    if (id.startsWith("tl-snooze:")) {
      const r = await snooze.snoozeMessages(msgs, id.slice(10));
      return notify(t("Snoozed"), t("Until {when} · messages: {count}", { count: r.count, when: r.label }));
    }
    if (id.startsWith("tl-cat:")) { const r = await split.moveToCategory(msgs, id.slice(7)); return notify(t("Category"), `${r.count} → ${r.category}`); }
    if (id.startsWith("tl-scr:")) {
      const { parseAddress } = await import("./modules/util.js");
      for (const e of new Set(msgs.map((m) => parseAddress(m.author).email))) await screener.setDecision(e, id.slice(7));
      return notify(t("Screener"), id.endsWith("allow") ? t("Sender approved") : t("Sender blocked"));
    }
    if (id === "tl-unsub") return openPage(`ui/dashboard/dashboard.html#subs:${msgs[0].id}`);
    if (id.startsWith("tl-qs:")) return workflow.runQuickStep(Number(id.slice(6)), msgs);
    if (id === "tl-mute") { const r = await workflow.muteMessages(msgs); return notify(t("Thread muted"), t("New replies will skip the inbox ({n} thread(s)).", { n: r.count })); }
    if (id === "tl-cleanup-sender") { const r = await workflow.cleanupSender(msgs[0]); return notify(t("Clean up sender"), t("{n} message(s) from {email}", { n: r.count, email: r.email })); }
    if (id === "tl-ai-label") return aiLabels.labelMessages(msgs);
    if (id === "tl-ai-sum") return openPage(`ui/message/message.html?messageId=${msgs[0].id}&action=summarize&standalone=1`);
  } catch (e) {
    await notify(t("Error"), e.message || String(e));
  }
});

// ------------------------------------------------------------------ commands
messenger.commands.onCommand.addListener(async (command, tab) => {
  await ensureI18n();
  try {
    const s = await getSettings();
    if (command === "tl-snooze" && s["snooze.enabled"]) {
      const msgs = await selectedMessages(tab);
      if (msgs.length) await openPicker("snooze", msgs.map((m) => m.id));
    }
    if (command === "tl-summarize" && s["ai.enabled"]) {
      const msgs = await selectedMessages(tab);
      if (msgs.length) await openPage(`ui/message/message.html?messageId=${msgs[0].id}&action=summarize&standalone=1`);
    }
    if (command === "tl-dashboard") await openPage("ui/dashboard/dashboard.html");
  } catch (e) { await notify(t("Error"), e.message || String(e)); }
});

// ------------------------------------------------------------------ message router for UI pages
const handlers = {
  // settings
  "settings:get": () => getSettings(),
  "settings:schema": () => ({ schema: SCHEMA, defaults: DEFAULTS }),
  "settings:set": ({ values }) => setSettings(values),
  "settings:reset": ({ keys }) => resetSettings(keys),
  // Thunderbird's own settings and configuration packs
  "tbprefs:catalog": () => ({ groups: TB_PREF_GROUPS, available: tbPrefsAvailable() }),
  "tbprefs:get": ({ names }) => getTbPrefs(names),
  "tbprefs:set": ({ values }) => setTbPrefs(values),
  "tbprefs:reset": ({ names }) => resetTbPrefs(names),
  "packs:list": () => packs.listPacks(),
  "packs:preview": ({ id }) => packs.previewPack(id),
  "packs:apply": ({ id, tb, addon }) => packs.applyPack(id, { tb, addon }),
  "packs:undo": () => packs.undoLastPack(),
  // smart notifications
  "notify:test": () => smartNotify.testNotification(),
  // context
  "ctx:selected": async () => { const tab = await activeMailTab(); return tab ? selectedMessages(tab) : []; },
  "ctx:folders": () => allFolders(),
  "ctx:openFolder": async ({ folderId }) => { const tab = await activeMailTab(); await messenger.mailTabs.update(tab.tabId ?? tab.id, { displayedFolderId: folderId }); },
  "ctx:open": ({ path }) => openPage(path),
  "ctx:options": () => messenger.runtime.openOptionsPage(),
  "ctx:compose": () => messenger.compose.beginNew(),
  "ctx:archive": async () => { const m = await handlers["ctx:selected"](); if (m.length) await messenger.messages.archive(m.map((x) => x.id)); return m.length; },
  "ctx:markRead": async ({ read = true }) => { const m = await handlers["ctx:selected"](); for (const x of m) await messenger.messages.update(x.id, { read }); return m.length; },
  "ctx:flag": async () => { const m = await handlers["ctx:selected"](); for (const x of m) await messenger.messages.update(x.id, { flagged: !x.flagged }); return m.length; },
  "ctx:reply": async ({ all }) => { const m = await handlers["ctx:selected"](); if (m[0]) await messenger.compose.beginReply(m[0].id, all ? "replyToAll" : "replyToSender"); },
  "ctx:forward": async () => { const m = await handlers["ctx:selected"](); if (m[0]) await messenger.compose.beginForward(m[0].id, "forwardInline"); },
  "ctx:picker": ({ purpose, ids }) => openPicker(purpose, ids),
  "ctx:recent": () => getState("paletteRecent", []),
  "ctx:pushRecent": async ({ id }) => {
    const s = await getSettings();
    const max = s["palette.rememberRecent"];
    const cur = (await getState("paletteRecent", [])).filter((x) => x !== id);
    await messenger.storage.local.set({ paletteRecent: max ? [id, ...cur].slice(0, max) : [] });
  },
  // snooze
  "snooze:apply": async ({ ids, when }) => { const msgs = ids ? await Promise.all(ids.map((i) => messenger.messages.get(i))) : await handlers["ctx:selected"](); return snooze.snoozeMessages(msgs, when); },
  "snooze:list": () => snooze.listSnoozes(),
  "snooze:wake": ({ id }) => snooze.wake(id, "manual"),
  "snooze:reschedule": ({ id, when }) => snooze.reschedule(id, when),
  // send later
  "send:schedule": ({ tabId, when, followUpDays }) => sendLater.schedule(tabId, when, { followUpDays }),
  "send:list": () => sendLater.listScheduled(),
  "send:cancel": ({ id }) => sendLater.cancelScheduled(id),
  "send:now": ({ id }) => sendLater.confirmMissed(id),
  "send:reschedule": ({ id, when }) => sendLater.reschedule(id, when),
  "send:edit": ({ id }) => sendLater.openDraft(id),
  // undo
  "undo:decide": ({ token, decision }) => undoSend.decide(token, decision),
  "undo:pending": () => undoSend.pendingSends(),
  // follow-up
  "followup:setForTab": ({ tabId, days }) => followUp.setPendingForTab(tabId, days),
  "followup:getForTab": ({ tabId }) => followUp.getPendingForTab(tabId),
  "followup:list": () => followUp.listFollowUps(),
  "followup:cancel": ({ id }) => followUp.cancelFollowUp(id),
  "followup:checkNow": ({ id }) => followUp.check(id),
  // split
  "split:categories": async () => allCategories(await getSettings()),
  "split:counts": () => split.unreadCounts(),
  "split:show": ({ id }) => split.showCategory(id),
  "split:reclassify": () => split.reclassifyInbox(),
  "split:move": async ({ id }) => split.moveToCategory(await handlers["ctx:selected"](), id),
  // screener
  "screener:get": () => screener.getScreener(),
  "screener:decide": ({ email, kind }) => screener.setDecision(email, kind),
  "screener:seed": () => screener.seedFromSent(),
  // unsubscribe
  "unsub:scan": () => unsubscribe.scan(),
  "unsub:do": (p) => unsubscribe.unsubscribe(p),
  "unsub:forMessage": async ({ messageId }) => {
    const m = await messenger.messages.get(messageId);
    const { parseAddress } = await import("./modules/util.js");
    const email = parseAddress(m.author).email;
    return { email, name: parseAddress(m.author).name, unsub: await unsubscribe.infoForMessage(messageId), messageIds: await unsubscribe.messagesFromSender(email) };
  },
  // tracking
  "tracking:report": ({ messageId }) => tracking.analyze(messageId),
  // snippets
  "snippets:list": () => snippets.listSnippets(),
  "snippets:ask": async ({ index }) => snippets.askFields((await snippets.listSnippets())[index]?.body || ""),
  "snippets:insert": ({ tabId, index, answers }) => snippets.insertSnippet(tabId, index, answers),
  // AI
  "ai:run": async (p) => {
    try { return { ok: true, result: await ai.runAction(p.action, p) }; }
    catch (e) { return { ok: false, code: e.code, provider: e.provider, error: e.message || String(e) }; }
  },
  "ai:confirmSession": () => ai.confirmCloudForSession(),
  "ai:composeText": ({ tabId }) => ai.composeEditableText(tabId),
  "ai:composeReplace": ({ tabId, text }) => ai.replaceComposeEditable(tabId, text),
  "ai:replyWith": ({ messageId, text, replyType }) => ai.replyWith(messageId, text, replyType),
  "ai:test": async () => { try { return { ok: true, result: await ai.testProvider() } } catch (e) { return { ok: false, error: e.message || String(e) }; } },
  // send checks
  "checks:get": ({ token }) => sendChecks.getPending(token),
  "checks:decide": ({ token, decision }) => sendChecks.decide(token, decision),
  // quick steps, mute, clean up sender
  "qs:list": () => workflow.listQuickSteps(),
  "qs:run": async ({ index, ids }) => workflow.runQuickStep(index, ids ? await Promise.all(ids.map((i) => messenger.messages.get(i))) : await handlers["ctx:selected"]()),
  "mute:selected": async () => workflow.muteMessages(await handlers["ctx:selected"]()),
  "mute:list": () => workflow.listMuted(),
  "mute:unmute": ({ key }) => workflow.unmute(key),
  "cleanup:sender": async () => { const m = await handlers["ctx:selected"](); if (!m.length) throw new Error(t("Select a message")); return workflow.cleanupSender(m[0]); },
  // auto-cleanup
  "cleanup:run": ({ dryRun, rule }) => cleanup.run({ dryRun, onlyRule: rule ?? null }),
  "cleanup:info": async () => ({ last: await cleanup.lastRun(), rules: cleanup.validRules((await getSettings())["cleanup.rules"]) }),
  // insights
  "insights:compute": () => insights.compute(),
  // AI labels
  "aiLabels:selected": async () => aiLabels.labelMessages(await handlers["ctx:selected"]()),
  "aiLabels:recent": ({ days }) => aiLabels.labelRecent({ days }),
  "aiLabels:list": () => aiLabels.listLabels(),
  // commands
  "commands:list": () => messenger.commands.getAll(),
  "commands:update": ({ name, shortcut }) => messenger.commands.update({ name, shortcut }),
  "commands:reset": ({ name }) => messenger.commands.reset(name)
};

messenger.runtime.onMessage.addListener((msg) => {
  const h = handlers[msg?.type];
  if (!h) return undefined;
  return ensureI18n().then(() => h(msg)).catch((e) => { console.error(msg.type, e); throw e; });
});

// ------------------------------------------------------------------ lifecycle
messenger.storage.onChanged.addListener(async (changes, area) => {
  if (area !== "local" || !changes.settings) return;
  const { oldValue = {}, newValue = {} } = changes.settings;
  if (oldValue["general.language"] !== newValue["general.language"]) await ensureI18n(true);
  await buildMenus().catch(console.error);
  await ensureTick().catch(console.error);
  await smartNotify.syncNativeAlert();
  const s = await getSettings();
  if (s["split.enabled"]) split.ensureCategoryTags().catch(console.error);
});

async function init(startup) {
  await ensureI18n(true);
  await buildMenus().catch(console.error);
  await ensureTick().catch(console.error);
  await smartNotify.syncNativeAlert();
  const s = await getSettings();
  if (s["split.enabled"]) await split.ensureCategoryTags().catch(console.error);
  await processAll(startup).catch(console.error);
}

messenger.runtime.onInstalled.addListener(async ({ reason }) => {
  await ensureI18n(true);
  // First install with a Spanish UI: use Spanish folder/tag names and sample snippets.
  if (reason === "install") await applyLocaleDefaults().catch(console.error);
  await init(false);
  if (reason === "install") await openPage("ui/welcome/welcome.html");
});
messenger.runtime.onStartup.addListener(() => init(true));
