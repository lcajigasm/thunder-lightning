// Send checks, quick steps, mute thread, send & archive, clean up sender, auto-cleanup, insights
// and quiet hours: pure logic plus the real background.js against the Thunderbird fake.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createMessenger } from "./mock-messenger.js";
import { runChecks, findWords } from "../extension/modules/sendChecks-core.js";
import { isQuiet, breaksQuiet } from "../extension/modules/notify-core.js";
import { DEFAULTS } from "../extension/modules/settings-schema.js";

const m = createMessenger();
globalThis.messenger = m;
globalThis.browser = m;
const send = (type, payload = {}) => m.runtime.sendMessage({ type, ...payload });
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const set = (values) => send("settings:set", { values });
const inFolder = (id, folder) => m._messages.get(id)?.header.folderId === folder.id;
const byHmid = (hmid) => [...m._messages.values()].find((x) => x.header.headerMessageId === hmid)?.header;

let workflow, cleanup, insights;
before(async () => {
  await import("../extension/background.js");
  await m._fire("runtime.onInstalled", { reason: "update" });
  workflow = await import("../extension/modules/workflow.js");
  cleanup = await import("../extension/modules/cleanup.js");
  insights = await import("../extension/modules/insights.js");
});

// ------------------------------------------------------------------ pure
test("send checks: attachment words, empty subject, placeholders, many recipients, external", () => {
  const s = { ...DEFAULTS, "sendChecks.external": true, "sendChecks.maxRecipients": 2, "sendChecks.words": ["confidential"] };
  const ids = (input) => runChecks(input, s).map((i) => i.id);
  assert.deepEqual(ids({ subject: "Report", text: "Hi, the report is attached.", recipients: [{ email: "a@me.com" }], attachments: 0, myDomains: ["me.com"] }), ["attachment"]);
  assert.deepEqual(ids({ subject: "Report", text: "Hi, the report is attached.", recipients: [{ email: "a@me.com" }], attachments: 1, myDomains: ["me.com"] }), []);
  assert.deepEqual(ids({ subject: "", text: "Hola [NOMBRE], te adjunto el informe", recipients: [{ email: "x@other.org" }], attachments: 0, myDomains: ["me.com"] }), ["subject", "attachment", "external", "placeholder"]);
  assert.deepEqual(ids({ subject: "x", text: "This is confidential", recipients: [1, 2, 3].map((i) => ({ email: `p${i}@me.com` })), toCc: 3, attachments: 0, myDomains: ["me.com"] }), ["many", "bcc", "words"]);
  assert.deepEqual(ids({ subject: "x", text: "", recipients: [{ email: "a@me.com" }], attachments: 0, myDomains: ["me.com"] }), ["body"]);
  assert.deepEqual(ids({ subject: "x", text: "hi", recipients: [{ email: "a@sub.me.com" }], attachments: 0, myDomains: ["me.com"] }), [], "subdomains are internal");
  assert.deepEqual(findWords("Siehe Anhang.", ["anhang"]), ["anhang"]);
  assert.deepEqual(findWords("ファイルを添付します", ["添付"]), ["添付"], "CJK words match without word boundaries");
  assert.deepEqual(findWords("attachments policy", ["attached"]), [], "whole words only");
  assert.match(runChecks({ subject: "", text: "x", recipients: [], attachments: 0 }, s)[0].text, /subject is empty/);
});

test("quick steps: compose actions first, one terminal action last", () => {
  const plan = workflow.planSteps([{ type: "archive" }, { type: "markRead" }, { type: "reply" }, { type: "trash" }, { type: "bogus" }, { type: "tag", value: "x" }]);
  assert.deepEqual(plan.map((a) => a.type), ["reply", "markRead", "tag", "archive"]);
});

test("mute: thread ids come from References, In-Reply-To and Message-ID", () => {
  const h = { references: ["<a@x> <b@x>"], "in-reply-to": ["<b@x>"] };
  assert.deepEqual(workflow.threadIds(h, "c@x"), ["a@x", "b@x", "c@x"]);
});

test("cleanup: rule matching by category, age, read state, sender and starred", () => {
  const now = Date.now(), old = new Date(now - 20 * 86400000), fresh = new Date(now - 86400000);
  const r = { category: "newsletters", olderThanDays: 14, onlyRead: true, action: "archive" };
  const msg = (o) => ({ date: old, read: true, flagged: false, tags: ["tl_newsletters"], author: "News <n@shop.com>", subject: "Deals", ...o });
  assert.ok(cleanup.ruleMatches(r, msg(), { catKey: "tl_newsletters", now }));
  assert.ok(!cleanup.ruleMatches(r, msg({ date: fresh }), { catKey: "tl_newsletters", now }));
  assert.ok(!cleanup.ruleMatches(r, msg({ read: false }), { catKey: "tl_newsletters", now }));
  assert.ok(!cleanup.ruleMatches(r, msg({ flagged: true }), { catKey: "tl_newsletters", now }));
  assert.ok(!cleanup.ruleMatches(r, msg({ tags: [] }), { catKey: "tl_newsletters", now }));
  assert.ok(cleanup.ruleMatches({ from: ["*@shop.com"], action: "read" }, msg(), { now }));
  assert.ok(!cleanup.ruleMatches({ action: "trash" }, msg(), { now }), "a rule without conditions never matches");
  assert.deepEqual(cleanup.validRules([{ action: "archive" }, { action: "explode" }, { action: "move:Old" }, null]).length, 2);
});

test("insights: aggregation and median", () => {
  const now = new Date(2026, 11, 3, 12).getTime();
  const d = (h, daysAgo = 0) => new Date(now - daysAgo * 86400000 - h * 3600000);
  const received = [
    { author: "Ana <ana@a.com>", date: d(1), read: false, tags: ["tl_important"] },
    { author: "Ana <ana@a.com>", date: d(2, 1), read: true, tags: [] },
    { author: "Bob <bob@b.com>", date: d(3, 2), read: true, tags: [] },
    { author: "Me <me@me.com>", date: d(1), read: true, tags: [] }
  ];
  const sent = [{ date: d(1), recipients: ["Ana <ana@a.com>"], ccList: ["bob@b.com"] }];
  const r = insights.aggregate({ received, sent, days: 7, topN: 5, mine: new Set(["me@me.com"]), cats: [{ id: "important", key: "tl_important", name: "Important", color: "#c00" }], now });
  assert.equal(r.received, 3);
  assert.equal(r.sent, 1);
  assert.equal(r.unread, 1);
  assert.equal(r.perDay.length, 7);
  assert.equal(r.topSenders[0].key, "ana@a.com");
  assert.equal(r.topSenders[0].count, 2);
  assert.equal(r.topRecipients.length, 2);
  assert.equal(r.categories.find((c) => c.name === "Important").count, 1);
  assert.equal(insights.median([5, 1, 3]), 3);
  assert.equal(insights.median([1, 2, 3, 4]), 2.5);
  assert.equal(insights.median([]), null);
});

test("quiet hours: windows across midnight, weekends and who breaks through", () => {
  const s = { ...DEFAULTS, "notify.quiet.enabled": true, "notify.quiet.start": "20:00", "notify.quiet.end": "08:00", "notify.quiet.weekends": false, "split.vipSenders": ["*@boss.com"] };
  const at = (h, m = 0, day = 3) => new Date(2026, 11, day, h, m); // 3 Dec 2026 is a Thursday
  assert.ok(isQuiet(s, at(22)));
  assert.ok(isQuiet(s, at(7, 59)));
  assert.ok(!isQuiet(s, at(8)));
  assert.ok(!isQuiet(s, at(12)));
  assert.ok(isQuiet({ ...s, "notify.quiet.weekends": true }, at(12, 0, 5)), "Saturday");
  assert.ok(!isQuiet({ ...s, "notify.quiet.enabled": false }, at(22)));
  assert.ok(isQuiet({ ...s, "notify.quiet.start": "13:00", "notify.quiet.end": "14:00" }, at(13, 30)), "same-day window");
  assert.ok(breaksQuiet({ fromEmail: "ceo@boss.com", kind: "personal" }, s));
  assert.ok(!breaksQuiet({ fromEmail: "x@y.com", kind: "attention" }, s));
  assert.ok(breaksQuiet({ fromEmail: "x@y.com", kind: "attention" }, { ...s, "notify.quiet.allowAttention": true }));
});

// ------------------------------------------------------------------ integration
test("send checks: a risky send waits for a decision; 'back' cancels, 'send' continues", async () => {
  await set({ "undoSend.enabled": false, "sendChecks.enabled": true });
  const tab = await m.compose.beginNew(undefined, { to: ["Ana <ana@client.com>"], subject: "", body: "<html><body><p>See the attached file</p></body></html>" });
  const before = m._windows.length;
  const p = m.compose.sendMessage(tab.id).then(() => "sent", (e) => e.message);
  await tick(50);
  const w = m._windows.at(-1);
  assert.equal(m._windows.length, before + 1, "a checks window opened");
  const token = new URL(w.url).searchParams.get("token");
  const info = await send("checks:get", { token });
  assert.equal(info.issues.length, 2, "empty subject + missing attachment");
  await send("checks:decide", { token, decision: "back" });
  assert.match(await p, /aborted/);

  const p2 = m.compose.sendMessage(tab.id).then(() => "sent", (e) => e.message);
  await tick(50);
  await send("checks:decide", { token: new URL(m._windows.at(-1).url).searchParams.get("token"), decision: "send" });
  assert.equal(await p2, "sent");

  // A clean message goes straight out.
  const ok = await m.compose.beginNew(undefined, { to: ["luis@me.com"], subject: "Hi", body: "<html><body><p>Hello there</p></body></html>" });
  const n = m._windows.length;
  await m.compose.sendMessage(ok.id);
  assert.equal(m._windows.length, n, "no window for a clean message");
});

test("quick steps: run from the router, shown in the context menu", async () => {
  assert.ok(m._menus.has("tl-qs"), "quick steps submenu");
  assert.ok(m._menus.has("tl-qs:0"));
  const msg = m._addMessage({ author: "Ana <ana@client.com>", subject: "Quick step me" });
  const r = await send("qs:run", { index: 0, ids: [msg.id] }); // Done: read + archive
  assert.equal(r.count, 1);
  const moved = [...m._messages.values()].find((x) => x.header.subject === "Quick step me").header;
  assert.equal(moved.read, true);
  assert.equal(moved.folderId, "acc1://Archives");

  const msg2 = m._addMessage({ author: "Ana <ana@client.com>", subject: "To do please" });
  await send("qs:run", { index: 1, ids: [msg2.id] }); // To do: star + tag
  const h = m._messageHeader(msg2.id);
  assert.equal(h.flagged, true);
  assert.ok(h.tags.includes("tl_to_do"));
  assert.ok(m._tags.find((t) => t.key === "tl_to_do"));

  await set({ "quickSteps.items": [{ name: "Move", actions: [{ type: "move", value: "Trabajo › Drafts" }] }] });
  const msg3 = m._addMessage({ author: "x@y.com", subject: "Move me" });
  await send("qs:run", { index: 0, ids: [msg3.id] });
  assert.equal([...m._messages.values()].find((x) => x.header.subject === "Move me").header.folderId, "acc1://Drafts");
  await set({ "quickSteps.items": DEFAULTS["quickSteps.items"] });
});

test("mute thread: muting archives it and later replies skip the inbox", async () => {
  const first = m._addMessage({ author: "List <list@club.org>", subject: "Party planning", headerMessageId: "party1@club.org", headers: { "Message-ID": "<party1@club.org>" } });
  const r = await workflow.muteMessages([m._messageHeader(first.id)]);
  assert.equal(r.count, 1);
  assert.ok(!inFolder(first.id, m._inbox), "archived on mute");
  assert.equal((await send("mute:list")).length, 1);

  const reply = m._addMessage({ author: "Bob <bob@club.org>", subject: "Re: Party planning", headers: { "In-Reply-To": "<party1@club.org>", References: "<party1@club.org>" }, headerMessageId: "party2@club.org" });
  const other = m._addMessage({ author: "Bob <bob@club.org>", subject: "Something else" });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [reply, other] });
  const r2 = byHmid("party2@club.org");
  assert.equal(r2.folderId, "acc1://Archives");
  assert.equal(r2.read, true);
  assert.ok(inFolder(other.id, m._inbox), "unrelated mail untouched");

  // A reply to the reply (only References to party2) is still caught: the thread grows.
  const deeper = m._addMessage({ author: "Eve <eve@club.org>", subject: "Re: Re: Party", headers: { "In-Reply-To": "<party2@club.org>" }, headerMessageId: "party3@club.org" });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [deeper] });
  assert.equal(byHmid("party3@club.org").folderId, "acc1://Archives");

  const [{ key }] = await send("mute:list");
  await send("mute:unmute", { key });
  assert.equal((await send("mute:list")).length, 0);
});

test("send and archive: replying archives the original only when enabled", async () => {
  await set({ "sendArchive.enabled": true, "sendChecks.enabled": false });
  const orig = m._addMessage({ author: "Ana <ana@client.com>", subject: "Question", headerMessageId: "q1@client.com" });
  const tab = await m.compose.beginNew(undefined, { to: ["ana@client.com"], subject: "Re: Question", body: "<p>Answer</p>", type: "reply", relatedMessageId: orig.id });
  await m.compose.sendMessage(tab.id);
  assert.equal(byHmid("q1@client.com").folderId, "acc1://Archives");
  assert.equal(byHmid("q1@client.com").read, true);

  await set({ "sendArchive.enabled": false });
  const orig2 = m._addMessage({ author: "Ana <ana@client.com>", subject: "Question 2", headerMessageId: "q2@client.com" });
  const tab2 = await m.compose.beginNew(undefined, { to: ["ana@client.com"], subject: "Re: Question 2", body: "<p>Answer</p>", type: "reply", relatedMessageId: orig2.id });
  await m.compose.sendMessage(tab2.id);
  assert.equal(byHmid("q2@client.com").folderId, "acc1://Inbox");
  await set({ "sendChecks.enabled": true });
});

test("clean up sender archives everything from that sender except starred", async () => {
  const a = m._addMessage({ author: "Promo <promo@deals.com>", subject: "Deal 1" });
  const b = m._addMessage({ author: "Promo <promo@deals.com>", subject: "Deal 2" });
  m._messages.get(b.id).header.flagged = true;
  const r = await workflow.cleanupSender(m._messageHeader(a.id));
  assert.equal(r.count, 1);
  assert.ok(!inFolder(a.id, m._inbox));
  assert.ok(inFolder(b.id, m._inbox), "starred kept");
});

test("auto-cleanup: preview counts, run archives, processDue respects the interval", async () => {
  const old = new Date(Date.now() - 30 * 86400000);
  const n1 = m._addMessage({ author: "News <news@paper.com>", subject: "Old issue", date: old, read: true });
  m._messages.get(n1.id).header.tags = ["tl_newsletters"];
  const rules = [{ name: "Old newsletters", enabled: true, category: "newsletters", olderThanDays: 14, action: "archive" }];
  await set({ "cleanup.enabled": true, "cleanup.rules": rules });
  const preview = await send("cleanup:run", { dryRun: true });
  assert.equal(preview.total, 1);
  assert.ok(inFolder(n1.id, m._inbox), "dry run changes nothing");
  const done = await cleanup.processDue();
  assert.equal(done.total, 1);
  assert.ok(!inFolder(n1.id, m._inbox));
  assert.equal(await cleanup.processDue(), null, "not due again yet");
  await set({ "cleanup.enabled": false });
});

test("insights: computed from inbox and sent folders, with reply times", async () => {
  const q = m._addMessage({ author: "Zoe <zoe@z.com>", subject: "Ping", headerMessageId: "ping@z.com", date: new Date(Date.now() - 3 * 3600000) });
  const tab = await m.compose.beginNew(undefined, { to: ["zoe@z.com"], subject: "Re: Ping", body: "<p>Pong</p>" });
  await set({ "sendChecks.enabled": false });
  await m.compose.sendMessage(tab.id);
  const sentMsg = [...m._messages.values()].find((x) => x.header.subject === "Re: Ping" && x.header.folderId === "acc1://Sent");
  sentMsg.headers["in-reply-to"] = ["<ping@z.com>"];
  const r = await send("insights:compute");
  assert.ok(r.received >= 1 && r.sent >= 1);
  assert.equal(r.days, DEFAULTS["insights.days"]);
  assert.ok(r.replies >= 1);
  assert.ok(r.medianReplyMinutes >= 0);
  assert.ok(q);
});

test("quiet hours: alerts are held and summarized once the window ends", async () => {
  const smart = await import("../extension/modules/smartNotify.js");
  await set({ "notify.enabled": true, "notify.quiet.enabled": true, "notify.quiet.start": "00:00", "notify.quiet.end": "23:59", "notify.quiet.weekends": true, "notify.show.personal": true });
  const before = m._notifications.length;
  const msg = m._addMessage({ author: "Pat <pat@friends.com>", subject: "Dinner?", html: "<p>Are you free on Friday?</p>" });
  await m._fire("messages.onNewMailReceived", m._inbox, { messages: [msg] });
  assert.equal(m._notifications.length, before, "held during quiet hours");
  assert.equal((await m.storage.local.get("notifyQuietHeld")).notifyQuietHeld.count, 1);
  await set({ "notify.quiet.enabled": false });
  assert.equal(await smart.flushQuietDigest(), true);
  assert.equal(m._notifications.length, before + 1, "one digest");
  assert.equal(await smart.flushQuietDigest(), false, "nothing left");
  await set({ "notify.enabled": false });
});

test("caches: headers are read once per message", async () => {
  const msg = m._addMessage({ author: "c@c.com", subject: "cache", headers: { "X-Test": "1" } });
  const tb = await import("../extension/modules/tb.js");
  let calls = 0;
  const orig = m.messages.getHeaders;
  m.messages.getHeaders = async (id) => { calls++; return orig(id); };
  try {
    const h1 = await tb.getHeaders(msg.id);
    h1.mutated = ["x"];
    const h2 = await tb.getHeaders(msg.id);
    assert.equal(calls, 1);
    assert.equal(h2.mutated, undefined, "callers get a copy");
  } finally { m.messages.getHeaders = orig; }
});

// ------------------------------------------------------------------ AI labels
test("AI labels: labels are validated and the model's answer is parsed", async () => {
  const al = await import("../extension/modules/aiLabels.js");
  const labels = al.validLabels([...DEFAULTS["aiLabels.labels"], { id: "Bad Id", name: "x" }, { id: "fyi", name: "dup" }, { id: "nocolor", name: "N", color: "red" }]);
  assert.deepEqual(labels.map((l) => l.id), ["respond", "fyi", "meeting", "marketing", "cold", "nocolor"]);
  assert.equal(labels.at(-1).color, "#8b5cf6");
  assert.equal(al.parseLabel("respond", labels).id, "respond");
  assert.equal(al.parseLabel("  \"Marketing\".", labels).id, "marketing");
  assert.equal(al.parseLabel("The label is: cold (unsolicited)", labels).id, "cold");
  assert.equal(al.parseLabel("none", labels), null);
  assert.equal(al.parseLabel("", labels), null);
  assert.equal(al.parseLabel("unrelated words", labels), null);
  const p = al.buildPrompt(DEFAULTS["aiLabels.prompt"], labels.slice(0, 2), "From: a\n\nHi");
  assert.match(p, /respond: A person is asking/);
  assert.match(p, /<email>\nFrom: a\n\nHi\n<\/email>$/);
});

test("AI labels: new mail is tagged on device, a label can archive, cloud needs opting in", async () => {
  const orig = m.runtime.sendNativeMessage;
  const prompts = [];
  m.runtime.sendNativeMessage = async (host, msg) => {
    prompts.push(msg.prompt);
    return { ok: true, text: /Huge sale/.test(msg.prompt) ? "marketing" : /Can you review/.test(msg.prompt) ? "respond" : "none" };
  };
  try {
    const labels = DEFAULTS["aiLabels.labels"].map((l) => (l.id === "marketing" ? { ...l, archive: true, markRead: true } : l));
    await set({ "ai.enabled": true, "ai.provider": "apple", "ai.apple.model": "onDevice", "aiLabels.enabled": true, "aiLabels.labels": labels });
    const ask = m._addMessage({ author: "Ana <ana@client.com>", subject: "Contract", text: "Can you review the contract by Friday?" });
    const promo = m._addMessage({ author: "Shop <deals@shop.com>", subject: "Huge sale", text: "Huge sale today only" });
    const other = m._addMessage({ author: "Bob <bob@x.com>", subject: "Hello", text: "Just saying hi" });
    await m._fire("messages.onNewMailReceived", m._inbox, { messages: [ask, promo, other] });
    const get = (subject) => [...m._messages.values()].find((x) => x.header.subject === subject).header;
    const ai = (subject) => get(subject).tags.filter((k) => k.startsWith("tl_ai_"));
    assert.deepEqual(ai("Contract"), ["tl_ai_respond"]);
    assert.ok(m._tags.some((t) => t.key === "tl_ai_respond" && t.tag === "To respond"));
    assert.equal(get("Contract").folderId, m._inbox.id, "a label without archive leaves the email in the inbox");
    assert.deepEqual(ai("Huge sale"), ["tl_ai_marketing"]);
    assert.equal(get("Huge sale").read, true);
    assert.notEqual(get("Huge sale").folderId, m._inbox.id, "archived");
    assert.deepEqual(ai("Hello"), [], "none: no label");
    assert.ok(prompts.every((p) => p.includes("cold: Unsolicited")), "labels are listed in the prompt");

    // Cloud providers are not used unattended unless allowed.
    prompts.length = 0;
    await set({ "ai.apple.model": "privateCloud" });
    const ask2 = m._addMessage({ author: "Ana <ana@client.com>", subject: "Contract 2", text: "Can you review this too?" });
    await m._fire("messages.onNewMailReceived", m._inbox, { messages: [ask2] });
    assert.equal(prompts.length, 0, "no cloud call");
    assert.deepEqual(ai("Contract 2"), []);
    await set({ "aiLabels.allowCloud": true });
    await m._fire("messages.onNewMailReceived", m._inbox, { messages: [ask2] });
    assert.deepEqual(ai("Contract 2"), ["tl_ai_respond"]);

    // By hand: one AI label replaces another, and archive/mark read do not apply.
    await set({ "ai.apple.model": "onDevice", "aiLabels.allowCloud": false });
    const promo2 = m._addMessage({ author: "Shop <deals@shop.com>", subject: "Huge sale again", text: "Huge sale" });
    await m.messages.update(promo2.id, { tags: ["tl_ai_fyi", "$label1"] });
    const r = await send("aiLabels:list");
    assert.equal(r.length, 5);
    const al = await import("../extension/modules/aiLabels.js");
    const res = await al.labelMessages([await m.messages.get(promo2.id)]);
    assert.equal(res.count, 1);
    assert.deepEqual(ai("Huge sale again"), ["tl_ai_marketing"]);
    assert.ok(get("Huge sale again").tags.includes("$label1"), "other tags kept");
    assert.equal(get("Huge sale again").folderId, m._inbox.id);
    assert.equal(get("Huge sale again").read, false);
  } finally {
    m.runtime.sendNativeMessage = orig;
    await send("settings:reset", { keys: ["ai.enabled", "ai.provider", "ai.apple.model", "aiLabels.enabled", "aiLabels.labels", "aiLabels.allowCloud"] });
  }
});

test("AI labels: off by default and nothing runs while AI is off", async () => {
  assert.equal(DEFAULTS["aiLabels.enabled"], false);
  const al = await import("../extension/modules/aiLabels.js");
  await set({ "aiLabels.enabled": true });
  const msg = m._addMessage({ author: "Ana <ana@client.com>", subject: "No AI", text: "Can you review?" });
  assert.deepEqual(await al.onNewMail(m._inbox, [await m.messages.get(msg.id)]), []);
  await assert.rejects(al.labelMessages([await m.messages.get(msg.id)]), /AI assistant is turned off/);
  await send("settings:reset", { keys: ["aiLabels.enabled"] });
});

test("manifest: every permission is a real Thunderbird permission name", async () => {
  const { readFile } = await import("node:fs/promises");
  const { KNOWN_PERMISSIONS } = await import("./mock-messenger.js");
  const man = JSON.parse(await readFile(new URL("../extension/manifest.json", import.meta.url), "utf8"));
  const names = [...man.permissions, ...(man.optional_permissions || [])];
  assert.deepEqual(names.filter((p) => !KNOWN_PERMISSIONS.has(p)), []);
  assert.ok(man.optional_permissions.includes("addressBooks"), "contact photos use the addressBooks permission");
  assert.throws(() => m.permissions.contains({ permissions: ["addressBooksRead"] }), /valid permission name/);
});
