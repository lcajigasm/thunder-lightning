// Runs the real background.js against an in-memory Thunderbird fake.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createMessenger } from "./mock-messenger.js";
import { DEFAULTS } from "../extension/modules/settings-schema.js";
import { askFields } from "../extension/modules/snippets-core.js";

const m = createMessenger();
globalThis.messenger = m;
globalThis.browser = m;

const send = (type, payload = {}) => m.runtime.sendMessage({ type, ...payload });
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const fireAlarm = async (name) => { for (const fn of [m._alarms.get(name)].filter(Boolean)) await m._fire("alarms.onAlarm", fn); };

// Thunderbird's built-in "$label1" tag carries the localized name of our "important" category.
m._tags[0].tag = DEFAULTS["split.cat.important.name"];

let tagKeyFor; // imported after globalThis.messenger is set (settings.js hooks storage events at load)

before(async () => {
  await import("../extension/background.js");
  ({ tagKeyFor } = await import("../extension/modules/tb.js"));
  await m._fire("runtime.onInstalled", { reason: "install" });
});

test("install: menus, tick alarm, category tags, welcome page", async () => {
  assert.ok(m._menus.has("tl-snooze"), "snooze menu");
  assert.ok(m._menus.has("tl-snooze:tomorrow"));
  assert.ok(m._menus.has("tl-cat:newsletters"));
  assert.ok(!m._menus.has("tl-scr"), "screener disabled by default");
  assert.ok(m._alarms.has("tl-tick"));
  assert.ok(m._tags.find((t) => t.key === "tl_newsletters"));
  assert.ok(m._openedUrls.some((u) => u.includes("welcome")));
  assert.equal(m._menus.get("tl-snooze").title, "⏰ Snooze", "English UI gets English menus");
  assert.equal(m._store.local.settings?.["snooze.folderName"], undefined, "English UI keeps the default data values");
});

test("settings router: get / set / reset / disabling a feature removes its menu", async () => {
  const s = await send("settings:get");
  assert.equal(s["undoSend.seconds"], 10);
  await send("settings:set", { values: { "undoSend.seconds": 999, "snooze.contextMenu": false } });
  const s2 = await send("settings:get");
  assert.equal(s2["undoSend.seconds"], 120, "clamped to max");
  await tick();
  assert.ok(!m._menus.has("tl-snooze"), "menu removed when disabled");
  await send("settings:reset", { keys: ["undoSend.seconds", "snooze.contextMenu"] });
  await tick();
  assert.equal((await send("settings:get"))["undoSend.seconds"], 10);
  assert.ok(m._menus.has("tl-snooze"));
  const { schema } = await send("settings:schema");
  assert.ok(schema.length >= 10);
});

test("split inbox classifies new mail and switches views", async () => {
  const news = m._addMessage({ author: "Newsletter <news@shop.com>", subject: "Ofertas de la semana", headers: { "List-Unsubscribe": "<https://shop.com/u>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
  const person = m._addMessage({ author: "Ana Pérez <ana@cliente.com>", subject: "Reunión del jueves" });
  const notif = m._addMessage({ author: "GitHub <noreply@github.com>", subject: "[repo] New issue" });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [news, person, notif] });
  assert.deepEqual(m._messageHeader(news.id).tags, ["tl_newsletters"]);
  assert.deepEqual(m._messageHeader(person.id).tags, ["$label1"], "reuses the built-in tag with the same name");
  assert.deepEqual(m._messageHeader(notif.id).tags, ["tl_notifications"]);
  await send("split:show", { id: "newsletters" });
  assert.deepEqual(m._lastQuickFilter, { tags: { mode: "any", tags: { tl_newsletters: true } } });
  const counts = await send("split:counts");
  assert.equal(counts.newsletters, 1);
});

test("snooze moves to folder, wakes on alarm and marks unread", async () => {
  const msg = m._addMessage({ author: "Ana <ana@cliente.com>", subject: "Contrato", read: true });
  const r = await send("snooze:apply", { ids: [msg.id], when: "tomorrow" });
  assert.equal(r.count, 1);
  const list = await send("snooze:list");
  const item = list.find((i) => i.subject === "Contrato");
  assert.ok(item);
  const snoozedFolder = [...m._folders.values()].find((f) => f.name === DEFAULTS["snooze.folderName"]);
  assert.ok(snoozedFolder, "folder created");
  const moved = [...m._messages.values()].find((x) => x.header.subject === "Contrato");
  assert.equal(moved.header.folderId, snoozedFolder.id);
  assert.ok(m._alarms.has(`snooze:${item.id}`));
  await fireAlarm(`snooze:${item.id}`);
  const back = [...m._messages.values()].find((x) => x.header.subject === "Contrato");
  assert.equal(back.header.folderId, m._inbox.id, "back in inbox");
  assert.equal(back.header.read, false, "marked unread");
  assert.ok(back.header.tags.includes(tagKeyFor(DEFAULTS["snooze.returnTagName"])), "return tag");
  assert.ok(!back.header.tags.includes(tagKeyFor(DEFAULTS["snooze.tagName"])));
  assert.ok(m._notifications.some((n) => n.message === "Contrato"));
  assert.equal((await send("snooze:list")).length, 0);
});

test("snooze wakes early when a reply arrives", async () => {
  const msg = m._addMessage({ author: "Ana <ana@cliente.com>", subject: "Pregunta", headerMessageId: "orig-1@cliente.com" });
  await send("snooze:apply", { ids: [msg.id], when: "nextweek" });
  const reply = m._addMessage({ author: "Ana <ana@cliente.com>", subject: "Re: Pregunta", headers: { "In-Reply-To": "<orig-1@cliente.com>" } });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [reply] });
  assert.equal((await send("snooze:list")).length, 0);
});

test("schedule send: saves draft, closes compose, sends at alarm, registers follow-up", async () => {
  const tab = await m.compose.beginNew(undefined, { to: ["Bob <bob@acme.com>"], subject: "Propuesta 2027", body: "<html><body><p>Hola Bob</p></body></html>" });
  const r = await send("send:schedule", { tabId: tab.id, when: Date.now() + 3600_000, followUpDays: 2 });
  assert.ok(r.id);
  assert.ok(!m._tabs.has(tab.id), "compose closed");
  const draft = [...m._messages.values()].find((x) => x.header.folderId === m._drafts.id && x.header.subject === "Propuesta 2027");
  assert.ok(draft, "draft saved");
  assert.ok(draft.composeDetails.customHeaders.some((h) => h.name === "X-TL-Send-At"));
  await fireAlarm(`send:${r.id}`);
  const sent = m._sentMail.find((x) => x.subject === "Propuesta 2027");
  assert.ok(sent, "sent");
  assert.ok(!sent.customHeaders.some((h) => h.name === "X-TL-Send-At"), "internal header stripped before sending");
  assert.equal((await send("send:list")).length, 0);
  const fus = await send("followup:list");
  assert.ok(fus.some((f) => f.subject === "Propuesta 2027"), "follow-up registered");
  assert.ok(!m._windows.some((w) => w.url?.includes("undo")), "scheduled sends skip undo by default");
});

test("follow-up: no reply → notify + tag; reply → resolved", async () => {
  const fus = await send("followup:list");
  const fu = fus.find((f) => f.subject === "Propuesta 2027");
  await send("followup:checkNow", { id: fu.id });
  const sentMsg = [...m._messages.values()].find((x) => x.header.folderId === m._sent.id && x.header.subject === "Propuesta 2027");
  assert.ok(sentMsg.header.tags.includes(tagKeyFor(DEFAULTS["followUp.tagName"])));
  assert.ok(m._notifications.some((n) => n.title.includes("No reply")));

  // second follow-up that gets a reply
  const tab = await m.compose.beginNew(undefined, { to: ["Eva <eva@acme.com>"], subject: "Factura", body: "<p>x</p>" });
  await send("followup:setForTab", { tabId: tab.id, days: 3 });
  await send("settings:set", { values: { "undoSend.enabled": false } });
  await m.compose.sendMessage(tab.id, { mode: "sendNow" });
  const fu2 = (await send("followup:list")).find((f) => f.subject === "Factura");
  assert.ok(fu2);
  const hmid = fu2.headerMessageId;
  const reply = m._addMessage({ author: "Eva <eva@acme.com>", subject: "Re: Factura", headers: { References: `<${hmid}>` } });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [reply] });
  assert.ok(!(await send("followup:list")).some((f) => f.subject === "Factura"), "resolved by reply");
  await send("settings:reset", { keys: ["undoSend.enabled"] });
});

test("undo send: holds, undo cancels; timeout sends", async () => {
  await send("settings:set", { values: { "undoSend.seconds": 2 } });
  const tab = await m.compose.beginNew(undefined, { to: ["x@y.com"], subject: "Oops", body: "<p>x</p>" });
  const p = m.compose.sendMessage(tab.id, {}).then(() => "sent", (e) => e.message);
  await tick(50);
  const pending = await send("undo:pending");
  assert.equal(pending.length, 1);
  assert.ok(m._windows.some((w) => w.url.includes("undo.html")));
  await send("undo:decide", { token: pending[0].token, decision: "undo" });
  assert.match(await p, /aborted/);
  assert.ok(!m._sentMail.some((x) => x.subject === "Oops"));

  const tab2 = await m.compose.beginNew(undefined, { to: ["x@y.com"], subject: "Ok", body: "<p>x</p>" });
  const t0 = Date.now();
  assert.equal(await m.compose.sendMessage(tab2.id, {}).then(() => "sent"), "sent");
  assert.ok(Date.now() - t0 >= 1900, "held for the configured seconds");
  await send("settings:reset", { keys: ["undoSend.seconds"] });
});

test("screener: unknown senders tagged, approve/block, auto-allow recipients", async () => {
  await send("settings:set", { values: { "screener.enabled": true, "screener.blockedAction": "folder" } });
  const seeded = await send("screener:seed"); // Bob is in Sent → approved
  assert.ok(seeded >= 1);
  const stranger = m._addMessage({ author: "Spammy <promo@unknown.biz>", subject: "Hola!" });
  const known = m._addMessage({ author: "Bob <bob@acme.com>", subject: "Re: Propuesta" }); // we wrote to bob → auto-allowed
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [stranger, known] });
  const data = await send("screener:get");
  assert.ok(data.pending["promo@unknown.biz"], "stranger pending");
  assert.ok(!data.pending["bob@acme.com"], "recipient auto-allowed");
  assert.ok(m._messageHeader(stranger.id).tags.includes(tagKeyFor(DEFAULTS["screener.tagName"])));
  await send("screener:decide", { email: "promo@unknown.biz", kind: "block" });
  const blockedFolder = [...m._folders.values()].find((f) => f.name === DEFAULTS["screener.blockedFolderName"]);
  assert.ok(blockedFolder);
  assert.ok([...m._messages.values()].some((x) => x.header.subject === "Hola!" && x.header.folderId === blockedFolder.id));
  const again = m._addMessage({ author: "Spammy <promo@unknown.biz>", subject: "Otra vez" });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [again] });
  assert.ok([...m._messages.values()].some((x) => x.header.subject === "Otra vez" && x.header.folderId === blockedFolder.id));
  await send("settings:reset", { keys: ["screener.enabled", "screener.blockedAction"] });
});

test("unsubscribe: scan finds senders, one-click POST, then archive", async () => {
  const calls = [];
  globalThis.fetch = async (url, opts) => { calls.push({ url, opts }); return { ok: true, status: 200 }; };
  m._addMessage({ author: "Newsletter <news@shop.com>", subject: "Más ofertas", headers: { "List-Unsubscribe": "<https://shop.com/u>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
  const r = await send("unsub:scan");
  const entry = r.senders.find((e) => e.email === "news@shop.com");
  assert.ok(entry);
  assert.equal(entry.count, 2);
  assert.equal(entry.unsub.oneClick, true);
  await send("settings:set", { values: { "unsubscribe.after": "archive" } });
  const method = await send("unsub:do", { email: entry.email, unsub: entry.unsub, messageIds: entry.messageIds });
  assert.equal(method, "one-click");
  assert.equal(calls[0].opts.method, "POST");
  assert.equal(calls[0].opts.body, "List-Unsubscribe=One-Click");
  assert.equal([...m._messages.values()].filter((x) => x.header.author.includes("news@shop.com") && x.header.folderId === m._inbox.id).length, 0);
  await send("settings:reset", { keys: ["unsubscribe.after"] });
});

test("tracking: badge set on displayed message with pixel", async () => {
  const msg = m._addMessage({ author: "Promo <a@b.com>", subject: "Tracked", html: '<p>hi</p><img src="https://t.sendgrid.net/wf/open?x=1" width="1" height="1">' });
  await m._fire("messageDisplay.onMessagesDisplayed", { id: 7 }, { messages: [msg] });
  assert.equal(m.messageDisplayAction._badges[7], "1");
  const rep = await send("tracking:report", { messageId: msg.id });
  assert.equal(rep.trackers.pixels.length, 1);
});

test("snippets: variables + insertion above quote", async () => {
  const tab = await m.compose.beginReply([...m._messages.values()].find((x) => x.header.author.includes("ana@cliente.com")).header.id);
  const list = await send("snippets:list");
  const idx = list.findIndex((s) => s.trigger === "call");
  const asks = await send("snippets:ask", { index: idx });
  const expected = askFields(DEFAULTS["snippets.items"].find((s) => s.trigger === "call").body);
  assert.equal(asks.length, 1);
  assert.deepEqual(asks, expected);
  await send("snippets:insert", { tabId: tab.id, index: idx, answers: { [asks[0].label]: "15 min" } });
  const d = await m.compose.getComposeDetails(tab.id);
  assert.match(d.body, / Ana,/);
  assert.match(d.body, /15 min/);
  assert.match(d.body, /Luis<\/p>/);
  assert.ok(d.body.indexOf("tl-snippet") < d.body.indexOf("blockquote"), "inserted above the quote");
});

test("AI: disabled by default, confirm-cloud flow, Apple provider via native host", async () => {
  const msg = [...m._messages.values()].find((x) => x.header.subject === "Reunión del jueves").header;
  let r = await send("ai:run", { action: "summarize", messageId: msg.id });
  assert.equal(r.ok, false);
  assert.equal(r.error, "The AI assistant is turned off in the options.");
  await send("settings:set", { values: { "ai.enabled": true, "ai.provider": "anthropic" } });
  r = await send("ai:run", { action: "summarize", messageId: msg.id });
  assert.equal(r.code, "CONFIRM_CLOUD");
  r = await send("ai:run", { action: "summarize", messageId: msg.id, confirmed: true });
  assert.match(r.error, /API key/);
  await send("settings:set", { values: { "ai.provider": "apple" } });
  r = await send("ai:run", { action: "summarize", messageId: msg.id });
  assert.deepEqual(r, { ok: true, result: "apple:generate" });
  await send("settings:set", { values: { "ai.feature.summarize": false } });
  r = await send("ai:run", { action: "summarize", messageId: msg.id });
  assert.equal(r.error, "This AI feature is turned off in the options.");
  await send("settings:set", { values: { "ai.maxInputChars": 1000, "ai.feature.summarize": true } });
  m._addMessage({ author: "Long <l@x.com>", subject: "Largo", text: "x".repeat(5000) });
  const long = [...m._messages.values()].find((x) => x.header.subject === "Largo").header;
  r = await send("ai:run", { action: "summarize", messageId: long.id });
  assert.match(r.error, /exceeds the configured maximum \(1000\)/);
  await send("settings:reset", {});
});

test("context menu: snooze preset from message list", async () => {
  const msg = m._addMessage({ author: "Z <z@z.com>", subject: "Menu snooze" });
  await m._fire("menus.onClicked", { menuItemId: "tl-snooze:tomorrow", selectedMessages: { messages: [msg] } }, { id: 1 });
  assert.ok((await send("snooze:list")).some((i) => i.subject === "Menu snooze"));
  const n = m._notifications.at(-1);
  assert.equal(n.title, "⚡ Snoozed");
  assert.match(n.message, /^Until .+ · messages: 1$/);
});

test("changing general.language rebuilds menus in that language", async () => {
  await send("settings:set", { values: { "general.language": "es" } });
  await tick();
  assert.equal(m._menus.get("tl-snooze").title, "⏰ Posponer");
  assert.equal(m._menus.get("tl-snooze:tomorrow").title, "Mañana");
  const msg = m._addMessage({ author: "Z <z@z.com>", subject: "Menu snooze es" });
  await m._fire("menus.onClicked", { menuItemId: "tl-snooze:tomorrow", selectedMessages: { messages: [msg] } }, { id: 1 });
  assert.match(m._notifications.at(-1).message, /^1 mensaje\(s\) hasta /);
  await send("settings:set", { values: { "general.language": "en" } });
  await tick();
  assert.equal(m._menus.get("tl-snooze").title, "⏰ Snooze");
  await send("settings:reset", { keys: ["general.language"] });
});

test("Thunderbird settings: get, set, validate, reset", async () => {
  const cat = await send("tbprefs:catalog");
  assert.equal(cat.available, true);
  let p = await send("tbprefs:get", { names: ["mail.uidensity", "mail.biff.play_sound"] });
  assert.equal(p["mail.uidensity"].value, 1);
  assert.equal(p["mail.uidensity"].hasUserValue, false);
  p = await send("tbprefs:set", { values: { "mail.uidensity": 0, "mail.biff.play_sound": "false", "mail.pane_config.dynamic": 9, "browser.startup.homepage": "x" } });
  assert.deepEqual(Object.keys(p).sort(), ["mail.biff.play_sound", "mail.uidensity"], "invalid and unknown values are dropped");
  assert.equal(m._prefs.user.get("mail.biff.play_sound"), false);
  p = await send("tbprefs:reset", { names: ["mail.uidensity", "mail.biff.play_sound"] });
  assert.equal(p["mail.uidensity"].value, 1);
  assert.equal(m._prefs.user.size, 0);
});

test("packs: preview, apply and undo restore both Thunderbird and add-on settings", async () => {
  await send("settings:reset", {});
  m._prefs.user.set("mail.pane_config.dynamic", 1); // a value the user chose before
  const list = await send("packs:list");
  assert.ok(list.packs.length >= 6);
  assert.equal(list.undo, null);

  const prev = await send("packs:preview", { id: "hey" });
  const keys = prev.changes.map((c) => c.key);
  assert.ok(keys.includes("screener.enabled"), "add-on change listed");
  assert.ok(keys.includes("mail.biff.show_alert"), "Thunderbird change listed");
  assert.ok(!keys.includes("mailnews.message_display.disable_remote_image"), "already-matching values are not listed");

  const r = await send("packs:apply", { id: "hey" });
  assert.ok(r.tbChanged > 0 && r.addonChanged > 0);
  assert.equal((await send("settings:get"))["screener.enabled"], true);
  assert.equal(m._prefs.user.get("mail.biff.show_alert"), false);
  assert.equal(m._prefs.user.get("mail.pane_config.dynamic"), 0);
  assert.equal((await send("packs:list")).last.packId, "hey");
  assert.equal((await send("packs:preview", { id: "hey" })).changes.length, 0, "nothing left to change");

  const u = await send("packs:undo");
  assert.equal(u.packId, "hey");
  assert.equal((await send("settings:get"))["screener.enabled"], false);
  assert.equal(m._prefs.user.get("mail.pane_config.dynamic"), 1, "user value restored");
  assert.equal(m._prefs.user.has("mail.biff.show_alert"), false, "default restored by clearing the user value");
  assert.equal((await send("packs:list")).undo, null);
  m._prefs.user.clear();
});

test("packs: locked Thunderbird prefs are skipped, and without the experiment only add-on settings change", async () => {
  m._prefs.locked.add("mail.biff.show_alert");
  await send("packs:apply", { id: "focus" });
  assert.equal(m._prefs.user.has("mail.biff.show_alert"), false, "locked pref untouched");
  assert.equal(m._prefs.user.get("mail.biff.play_sound"), false);
  await send("packs:undo");
  m._prefs.locked.clear();

  const api = m.tlPrefs;
  delete m.tlPrefs;
  try {
    const r = await send("packs:apply", { id: "privacy" });
    assert.equal(r.tbSkipped, true);
    assert.equal(r.tbChanged, 0);
    assert.equal((await send("packs:preview", { id: "privacy" })).tbAvailable, false);
    await send("packs:undo");
  } finally { m.tlPrefs = api; }
  m._prefs.user.clear();
});

test("smart notifications: off by default, then kind + excerpt, filtered kinds, grouping, click opens", async () => {
  await send("settings:reset", {});
  const ours = () => m._notifications.filter((n) => String(n.id).startsWith("tlmail:"));
  const arrive = async (...list) => { const msgs = list.map((x) => m._addMessage(x)); await m._fire("messages.onNewMailReceived", m._inbox, { messages: msgs }); return msgs; };

  await arrive({ author: "Ana Pérez <ana@client.com>", subject: "Off", text: "Hi" });
  assert.equal(ours().length, 0, "off by default");

  await send("settings:set", { values: { "notify.enabled": true } });
  await tick();
  assert.equal(m._prefs.user.get("mail.biff.show_alert"), false, "Thunderbird's own alert turned off");

  const [q] = await arrive({ author: "Ana Pérez <ana@client.com>", subject: "Thursday", text: "Hi Luis,\n\nCan we meet on Thursday at 10?\n\n-- \nAna" });
  let n = ours().at(-1);
  assert.equal(n.id, `tlmail:${q.id}`);
  assert.equal(n.title, "🔴 Ana Pérez");
  assert.equal(n.message, "Needs your attention · asks a question\nThursday\nCan we meet on Thursday at 10?");

  const before = ours().length;
  await arrive({ author: "Shop <news@shop.com>", subject: "Deals", headers: { "List-Unsubscribe": "<https://shop.com/u>" }, text: "50% off" });
  assert.equal(ours().length, before, "newsletters are silent by default");

  await arrive(...[1, 2, 3, 4].map((i) => ({ author: `P${i} <p${i}@x.com>`, subject: `S${i}`, text: "Hello there." })));
  n = ours().at(-1);
  assert.match(n.id, /^tlmail:group:/);
  assert.equal(n.title, "4 new messages");

  await m._fire("notifications.onClicked", `tlmail:${q.id}`);
  assert.deepEqual(m._openedMessages.at(-1), { messageId: q.id, location: "tab", active: true });

  await send("settings:set", { values: { "notify.enabled": false } });
  await tick();
  assert.equal(m._prefs.user.has("mail.biff.show_alert"), false, "Thunderbird's alert restored to its default");
});

test("smart notifications: try it with the selected email, or a sample", async () => {
  await send("settings:reset", {});
  const r = await send("notify:test");
  assert.ok(r.subject !== undefined || r.sample);
  assert.ok(String(m._notifications.at(-1).id).startsWith("tlmail:"));
});

test("smart notifications: contact photos follow the address book permission", async () => {
  const { contactPhoto } = await import("../extension/modules/smartNotify.js");
  const photo = { fake: "blob" };
  m._contacts.push({ id: "c1", properties: { PrimaryEmail: "ana@photo.com" }, photo });
  assert.equal(await contactPhoto("ana@photo.com"), null, "no permission, no photo");
  assert.equal(m._contactQueries, 0, "address books not even queried");

  await m.permissions.request({ permissions: ["addressBooksRead"] });
  assert.equal(await contactPhoto("ana@photo.com"), photo);
  await contactPhoto("ana@photo.com");
  assert.equal(m._contactQueries, 1, "cached while granted");

  await m.permissions.remove({ permissions: ["addressBooksRead"] });
  assert.equal(await contactPhoto("ana@photo.com"), null, "withdrawn: cached photo no longer used");

  await m.permissions.request({ permissions: ["addressBooksRead"] });
  assert.equal(await contactPhoto("ana@photo.com"), photo);
  assert.equal(m._contactQueries, 2, "cache cleared when the permission changes");
  await m.permissions.remove({ permissions: ["addressBooksRead"] });
});
