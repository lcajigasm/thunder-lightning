// Triage helpers: quick steps (Outlook-style macros), mute thread (Gmail), send & archive
// (Gmail / Superhuman "mark done") and "clean up sender".
import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress } from "./util.js";
import {
  log, notify, getState, updateState, getHeaders, header, ensureTag, tagKeyFor, addTag, removeTag, allFolders,
  inboxFolders, collect, myAddresses
} from "./tb.js";
import * as snooze from "./snooze.js";
import * as split from "./split.js";
import * as screener from "./screener.js";
import * as snippets from "./snippets.js";

// ------------------------------------------------------------------ quick steps
export const STEP_TYPES = [
  "markRead", "markUnread", "flag", "unflag", "tag", "untag", "category", "copy", "reply", "replyAll", "forward",
  "blockSender", "allowSender", "move", "archive", "trash", "snooze", "mute"
];
const COMPOSE = new Set(["reply", "replyAll", "forward"]);
// After one of these the message has a new id (or is gone), so nothing else can follow it.
const TERMINAL = new Set(["move", "archive", "trash", "snooze", "mute"]);

export async function listQuickSteps() {
  const s = await getSettings();
  if (!s["quickSteps.enabled"]) return [];
  return (Array.isArray(s["quickSteps.items"]) ? s["quickSteps.items"] : [])
    .filter((q) => q && q.name && Array.isArray(q.actions))
    .map((q, index) => ({ index, name: String(q.name), icon: q.icon || "⚡", actions: q.actions }));
}

/** Order the actions so compose actions run first and at most one terminal action runs, last. */
export function planSteps(actions = []) {
  const valid = actions.filter((a) => a && STEP_TYPES.includes(a.type));
  const compose = valid.filter((a) => COMPOSE.has(a.type));
  const middle = valid.filter((a) => !COMPOSE.has(a.type) && !TERMINAL.has(a.type));
  const terminal = valid.filter((a) => TERMINAL.has(a.type));
  return [...compose, ...middle, ...terminal.slice(0, 1)];
}

export async function resolveFolder(value, accountId) {
  const v = String(value || "").trim().toLowerCase();
  if (!v) return null;
  const all = await allFolders();
  const score = (f) => {
    const path = f.path.toLowerCase(), name = f.name.toLowerCase();
    let sc = path === v ? 4 : path.endsWith("› " + v) ? 3 : name === v ? 2 : 0;
    if (sc && f.accountId === accountId) sc += 0.5;
    return sc;
  };
  return all.map((f) => ({ f, sc: score(f) })).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc)[0]?.f || null;
}

async function runAction(a, msgs, s) {
  const ids = msgs.map((m) => m.id);
  switch (a.type) {
    case "markRead": for (const id of ids) await messenger.messages.update(id, { read: true }); break;
    case "markUnread": for (const id of ids) await messenger.messages.update(id, { read: false }); break;
    case "flag": for (const id of ids) await messenger.messages.update(id, { flagged: true }); break;
    case "unflag": for (const id of ids) await messenger.messages.update(id, { flagged: false }); break;
    case "tag":
    case "untag": {
      const name = String(a.value || "").trim();
      if (!name) break;
      const key = await ensureTag(tagKeyFor(name), name, a.color || "#3b82f6");
      for (const id of ids) await (a.type === "tag" ? addTag(id, key) : removeTag(id, key));
      break;
    }
    case "category": await split.moveToCategory(await Promise.all(ids.map((id) => messenger.messages.get(id))), String(a.value || "none")); break;
    case "copy":
    case "move": {
      const byAccount = new Map();
      for (const m of msgs) {
        const f = await resolveFolder(a.value, m.folder?.accountId);
        if (!f) throw new Error(t("Folder not found: {name}", { name: a.value }));
        if (f.id === m.folder?.id) continue;
        byAccount.set(f.id, [...(byAccount.get(f.id) || []), m.id]);
      }
      for (const [fid, list] of byAccount) await (a.type === "move" ? messenger.messages.move(list, fid) : messenger.messages.copy(list, fid));
      break;
    }
    case "archive": await messenger.messages.archive(ids); break;
    case "trash": await messenger.messages.delete(ids, { deletePermanently: false }); break;
    case "snooze": await snooze.snoozeMessages(await Promise.all(ids.map((id) => messenger.messages.get(id))), a.value || "tomorrow"); break;
    case "mute": await muteMessages(await Promise.all(ids.map((id) => messenger.messages.get(id)))); break;
    case "blockSender":
    case "allowSender":
      for (const e of new Set(msgs.map((m) => parseAddress(m.author).email).filter(Boolean))) await screener.setDecision(e, a.type === "blockSender" ? "block" : "allow");
      break;
    case "reply":
    case "replyAll": {
      const tab = await messenger.compose.beginReply(ids[0], a.type === "replyAll" ? "replyToAll" : "replyToSender");
      if (a.value && s["snippets.enabled"]) {
        const list = await snippets.listSnippets();
        const i = list.findIndex((x) => String(x.name).toLowerCase() === String(a.value).toLowerCase() || x.trigger === a.value);
        if (i >= 0) await snippets.insertSnippet(tab.id, i).catch((e) => console.warn("quick step snippet", e));
      }
      break;
    }
    case "forward": await messenger.compose.beginForward(ids[0], "forwardInline", a.value ? { to: String(a.value).split(/[,;]\s*/).filter(Boolean) } : undefined); break;
  }
}

export async function runQuickStep(index, messages) {
  const s = await getSettings();
  if (!s["quickSteps.enabled"]) throw new Error(t("Quick steps are turned off in the options."));
  const step = (await listQuickSteps())[index];
  if (!step) throw new Error(t("Quick step not found"));
  if (!messages.length) throw new Error(t("Select one or more messages"));
  const plan = planSteps(step.actions);
  for (const a of plan) await runAction(a, messages, s);
  log("quick step", step.name, plan.map((a) => a.type), messages.length);
  if (s["quickSteps.notify"]) await notify(t("Quick step"), t("{name}: {n} message(s)", { name: step.name, n: messages.length }));
  return { name: step.name, count: messages.length, actions: plan.length };
}

// ------------------------------------------------------------------ mute thread
const MUTE_KEY = "muted"; // { [key]: { subject, at, ids: [message-ids] } }

const cleanId = (v) => String(v || "").trim().replace(/^<|>$/g, "");
export function threadIds(h, headerMessageId) {
  const refs = `${header(h, "references")} ${header(h, "in-reply-to")}`.match(/<[^>]+>/g) || [];
  return [...new Set([...refs.map(cleanId), cleanId(headerMessageId || header(h, "message-id"))].filter(Boolean))];
}

export async function listMuted() {
  return Object.entries(await getState(MUTE_KEY, {})).map(([key, v]) => ({ key, subject: v.subject, at: v.at, author: v.author || "" }))
    .sort((a, b) => b.at - a.at);
}

export async function muteMessages(messages) {
  const s = await getSettings();
  if (!s["mute.enabled"]) throw new Error(t("Mute thread is turned off in the options."));
  const entries = [];
  for (const m of messages) {
    const h = await getHeaders(m.id).catch(() => ({}));
    const ids = threadIds(h, m.headerMessageId);
    if (ids.length) entries.push({ key: ids[0], subject: m.subject || "", author: m.author || "", ids });
  }
  await updateState(MUTE_KEY, {}, (cur) => {
    const next = { ...cur };
    for (const e of entries) {
      const prev = next[e.key];
      next[e.key] = { subject: e.subject, author: e.author, at: Date.now(), ids: [...new Set([...(prev?.ids || []), ...e.ids])].slice(-200) };
    }
    return next;
  });
  if (s["mute.archiveOnMute"]) {
    const ids = messages.map((m) => m.id);
    for (const id of ids) await messenger.messages.update(id, { read: true }).catch(() => {});
    await messenger.messages.archive(ids).catch((e) => console.warn("archive on mute", e));
  }
  return { count: entries.length };
}

export async function unmute(key) {
  await updateState(MUTE_KEY, {}, (cur) => { const next = { ...cur }; delete next[key]; return next; });
}

/** New mail in a muted conversation skips the inbox. Returns the ids it handled. */
export async function onNewMail(folder, messages) {
  const s = await getSettings();
  if (!s["mute.enabled"] || !(folder?.specialUse || []).includes("inbox")) return [];
  const muted = await getState(MUTE_KEY, {});
  const keys = Object.keys(muted);
  if (!keys.length) return [];
  const index = new Map();
  for (const k of keys) for (const id of muted[k].ids || [k]) index.set(id, k);
  const mine = s["mute.unmuteIfToMe"] ? await myAddresses() : null;
  const hits = [];
  for (const m of messages) {
    const h = await getHeaders(m.id).catch(() => ({}));
    const ids = threadIds(h, m.headerMessageId);
    const key = ids.map((id) => index.get(id)).find(Boolean);
    if (!key) continue;
    if (mine) {
      const to = (m.recipients || []).map((r) => parseAddress(r).email);
      if (to.length && to.every((e) => mine.has(e)) && !(m.ccList || []).length) { await unmute(key); continue; }
    }
    hits.push({ m, key, ids });
  }
  if (!hits.length) return [];
  await updateState(MUTE_KEY, {}, (cur) => {
    const next = { ...cur };
    for (const { key, ids } of hits) if (next[key]) next[key] = { ...next[key], ids: [...new Set([...next[key].ids, ...ids])].slice(-200) };
    return next;
  });
  const ids = hits.map((x) => x.m.id);
  if (s["mute.action"] === "trash") await messenger.messages.delete(ids, { deletePermanently: false });
  else {
    for (const id of ids) await messenger.messages.update(id, { read: true });
    if (s["mute.action"] === "archive") await messenger.messages.archive(ids);
  }
  log("muted thread", ids.length);
  return ids;
}

export async function expireMuted() {
  const s = await getSettings();
  const limit = Date.now() - s["mute.expireDays"] * 86400000;
  await updateState(MUTE_KEY, {}, (cur) => Object.fromEntries(Object.entries(cur).filter(([, v]) => (v.at || 0) >= limit)));
}

// ------------------------------------------------------------------ send & archive
const replyOf = new Map(); // compose tab id -> original message id

export function onBeforeSend(tab, details) {
  if (details?.relatedMessageId && (details.type === "reply" || !details.type)) replyOf.set(tab.id, details.relatedMessageId);
  else replyOf.delete(tab.id);
}

export async function onAfterSend(tab, sendInfo = {}) {
  const related = replyOf.get(tab.id) ?? (sendInfo.details?.type === "reply" ? sendInfo.details?.relatedMessageId : undefined);
  replyOf.delete(tab.id);
  const s = await getSettings();
  if (!s["sendArchive.enabled"] || sendInfo.error || !related) return false;
  if (sendInfo.mode && !["sendNow", "sendLater"].includes(sendInfo.mode)) return false;
  const m = await messenger.messages.get(related).catch(() => null);
  if (!m || !(m.folder?.specialUse || []).includes("inbox")) return false;
  if (s["sendArchive.markRead"]) await messenger.messages.update(m.id, { read: true }).catch(() => {});
  await messenger.messages.archive([m.id]);
  log("send & archive", m.subject);
  return true;
}

// ------------------------------------------------------------------ clean up sender
export async function cleanupSender(message) {
  const s = await getSettings();
  const email = parseAddress(message.author).email;
  if (!email) return { count: 0, email };
  const inboxes = await inboxFolders();
  const found = await collect(messenger.messages.query({ folderId: inboxes.map((f) => f.id), author: email }), 5000);
  const list = found.filter((m) => parseAddress(m.author).email === email && !(s["cleanupSender.keepFlagged"] && m.flagged));
  const ids = list.map((m) => m.id);
  if (!ids.length) return { count: 0, email };
  const action = s["cleanupSender.action"];
  if (action === "trash") await messenger.messages.delete(ids, { deletePermanently: false });
  else {
    for (const id of ids) await messenger.messages.update(id, { read: true });
    if (action === "archive") await messenger.messages.archive(ids);
  }
  return { count: ids.length, email, action };
}
