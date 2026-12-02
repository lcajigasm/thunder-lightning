import { getSettings } from "./settings.js";
import { parseAddress, matchesAddressList } from "./util.js";
import { signals } from "./classifier.js";
import {
  log, getState, updateState, ensureFolder, ensureTag, tagKeyFor, addTag, removeTag, collect, sentFolders,
  findSpecialFolder, inboxFolders, myAddresses, recipientsOf
} from "./tb.js";
import { describe } from "./split.js";

const KEY = "screener"; // { allow: [], block: [], pending: { email: {name, count, lastSubject, lastAt} } }
const empty = () => ({ allow: [], block: [], pending: {} });

export async function getScreener() { return { ...empty(), ...(await getState(KEY, empty())) }; }

export async function decision(email, s, data) {
  const e = email.toLowerCase();
  if (data.allow.includes(e) || matchesAddressList(e, s["screener.allowDomains"])) return "allow";
  if (data.block.includes(e) || matchesAddressList(e, s["screener.blockDomains"])) return "block";
  return "unknown";
}

async function applyBlocked(m, s) {
  switch (s["screener.blockedAction"]) {
    case "archive": return messenger.messages.archive([m.id]);
    case "read": return messenger.messages.update(m.id, { read: true });
    case "trash": return messenger.messages.delete([m.id], { deletePermanently: false });
    default: {
      const f = await ensureFolder(m.folder.accountId, s["screener.blockedFolderName"]);
      if (m.folder.id !== f.id) return messenger.messages.move([m.id], f.id);
    }
  }
}

async function applyPending(m, s) {
  if (s["screener.pendingAction"] === "folder") {
    const f = await ensureFolder(m.folder.accountId, s["screener.folderName"]);
    if (m.folder.id !== f.id) await messenger.messages.move([m.id], f.id);
  } else {
    const k = await ensureTag(tagKeyFor(s["screener.tagName"]), s["screener.tagName"], "#f39c12");
    await addTag(m.id, k);
  }
}

export async function onNewMail(folder, messages) {
  const s = await getSettings();
  if (!s["screener.enabled"] || !(folder.specialUse || []).includes("inbox")) return;
  const data = await getScreener();
  const mine = await myAddresses();
  let changed = false;
  for (const m of messages) {
    if (m.junk) continue;
    const from = parseAddress(m.author);
    if (!from.email || mine.has(from.email)) continue;
    const d = await decision(from.email, s, data);
    if (d === "allow") continue;
    if (d === "block") { await applyBlocked(m, s).catch(console.warn); continue; }
    if (s["screener.allowAutomated"]) {
      const desc = await describe(m, mine).catch(() => null);
      if (desc && signals(desc, s).automated) continue;
    }
    await applyPending(m, s).catch(console.warn);
    const p = data.pending[from.email] || { name: from.name, count: 0 };
    data.pending[from.email] = { ...p, name: from.name || p.name, count: p.count + 1, lastSubject: m.subject, lastAt: Date.now() };
    changed = true;
  }
  if (changed) await updateState(KEY, empty(), (cur) => ({ ...cur, pending: { ...cur.pending, ...data.pending } }));
}

async function messagesFrom(email) {
  const inboxes = await inboxFolders();
  const s = await getSettings();
  const ids = inboxes.map((f) => f.id);
  for (const f of inboxes) {
    for (const name of [s["screener.folderName"], s["screener.blockedFolderName"]]) {
      const sub = (await messenger.folders.getSubFolders((await messenger.accounts.get(f.accountId)).rootFolder.id, false)).find((x) => x.name === name);
      if (sub) ids.push(sub.id);
    }
  }
  return collect(messenger.messages.query({ folderId: ids, author: email }), 2000);
}

export async function setDecision(email, kind) {
  const s = await getSettings();
  const e = email.toLowerCase();
  await updateState(KEY, empty(), (cur) => {
    const next = { ...empty(), ...cur };
    next.allow = next.allow.filter((x) => x !== e);
    next.block = next.block.filter((x) => x !== e);
    if (kind === "allow") next.allow.push(e);
    if (kind === "block") next.block.push(e);
    delete next.pending[e];
    return next;
  });
  if (!s["screener.moveExistingOnDecision"] || kind === "forget") return;
  const msgs = await messagesFrom(e).catch(() => []);
  const tagKey = await ensureTag(tagKeyFor(s["screener.tagName"]), s["screener.tagName"], "#f39c12");
  for (const m of msgs) {
    if (parseAddress(m.author).email !== e) continue;
    if (kind === "allow") {
      await removeTag(m.id, tagKey).catch(() => {});
      if (m.folder.name === s["screener.folderName"] || m.folder.name === s["screener.blockedFolderName"]) {
        const inbox = await findSpecialFolder(m.folder.accountId, "inbox");
        if (inbox) await messenger.messages.move([m.id], inbox.id).catch(() => {});
      }
    } else {
      await removeTag(m.id, tagKey).catch(() => {});
      await applyBlocked(m, s).catch(() => {});
    }
  }
  log("screener decision", e, kind, msgs.length);
}

export async function onAfterSend(tab, sendInfo) {
  const s = await getSettings();
  if (!s["screener.enabled"] || !s["screener.autoAllowRecipients"] || sendInfo.error) return;
  const rcpts = recipientsOf(sendInfo.details || {}).map((r) => r.email);
  if (!rcpts.length) return;
  await updateState(KEY, empty(), (cur) => {
    const next = { ...empty(), ...cur };
    for (const e of rcpts) { if (!next.allow.includes(e)) next.allow.push(e); delete next.pending[e]; }
    next.block = next.block.filter((x) => !rcpts.includes(x));
    return next;
  });
}

export async function seedFromSent() {
  const s = await getSettings();
  const since = new Date(Date.now() - s["screener.seedDays"] * 86_400_000);
  const sent = await sentFolders();
  const msgs = await collect(messenger.messages.query({ folderId: sent.map((f) => f.id), fromDate: since }), 20000);
  const found = new Set();
  for (const m of msgs) for (const r of [...(m.recipients || []), ...(m.ccList || [])]) { const e = parseAddress(r).email; if (e) found.add(e); }
  await updateState(KEY, empty(), (cur) => {
    const next = { ...empty(), ...cur };
    for (const e of found) if (!next.allow.includes(e) && !next.block.includes(e)) next.allow.push(e);
    return next;
  });
  return found.size;
}
