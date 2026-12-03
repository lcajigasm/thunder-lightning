// Thin wrappers around Thunderbird MailExtension APIs shared by every module.
import { getSettings } from "./settings.js";
import { parseAddress } from "./util.js";

export async function log(...args) {
  const s = await getSettings();
  if (s["general.debug"]) console.log("[Thunder Lightning]", ...args);
}

export async function notify(title, message, id = undefined) {
  const s = await getSettings();
  if (!s["general.notifications"]) return;
  try {
    await messenger.notifications.create(id, {
      type: "basic",
      iconUrl: messenger.runtime.getURL("icons/icon-96.png"),
      title: `⚡ ${title}`,
      message: String(message).slice(0, 500)
    });
  } catch (e) {
    console.warn("notification failed", e);
  }
}

// ---------- state (separate from settings) ----------
export async function getState(key, fallback) {
  const v = (await messenger.storage.local.get(key))[key];
  return v === undefined ? fallback : v;
}
export async function setState(key, value) { await messenger.storage.local.set({ [key]: value }); }
export async function updateState(key, fallback, fn) {
  const cur = await getState(key, fallback);
  const next = await fn(cur);
  await setState(key, next);
  return next;
}

// ---------- messages ----------
export async function* iterateList(listPromise) {
  let page = await listPromise;
  while (page) {
    for (const m of page.messages) yield m;
    if (!page.id) break;
    page = await messenger.messages.continueList(page.id);
  }
}

export async function collect(listPromise, max = Infinity) {
  const out = [];
  for await (const m of iterateList(listPromise)) {
    out.push(m);
    if (out.length >= max) break;
  }
  return out;
}

// ---------- short-lived caches ----------
// Several modules look at the same new message within a few milliseconds (screener, split, snooze,
// follow-up, notifications), and a message's headers and body never change for a given id, so a
// small LRU cache avoids reading the same message from disk several times.
function lru(max, ttlMs) {
  const map = new Map();
  return {
    get(k) {
      const e = map.get(k);
      if (!e) return undefined;
      if (Date.now() - e.at > ttlMs) { map.delete(k); return undefined; }
      map.delete(k); map.set(k, e); // most recently used last
      return e.v;
    },
    set(k, v) { map.delete(k); map.set(k, { v, at: Date.now() }); while (map.size > max) map.delete(map.keys().next().value); },
    clear() { map.clear(); },
    get size() { return map.size; }
  };
}
const headerCache = lru(400, 10 * 60 * 1000);
const bodyCache = lru(40, 5 * 60 * 1000);
export function clearMessageCaches() { headerCache.clear(); bodyCache.clear(); }

/** Returns lower-cased header dictionary: { name: [values] } (cached per message id). */
export async function getHeaders(messageId) {
  const hit = headerCache.get(messageId);
  if (hit) return { ...hit };
  const h = await readHeaders(messageId);
  headerCache.set(messageId, h);
  return { ...h };
}

async function readHeaders(messageId) {
  try {
    if (messenger.messages.getHeaders) {
      const h = await messenger.messages.getHeaders(messageId);
      return Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), Array.isArray(v) ? v : [v]]));
    }
  } catch { /* fall through */ }
  const full = await messenger.messages.getFull(messageId, { decodeContent: false });
  return Object.fromEntries(Object.entries(full.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
}

export function header(h, name) { const v = h[name.toLowerCase()]; return v && v.length ? String(v[0]) : ""; }

export async function findByHeaderMessageId(headerMessageId, folderId) {
  const query = { headerMessageId: headerMessageId.replace(/^<|>$/g, "") };
  if (folderId) query.folderId = folderId;
  try {
    const list = await collect(messenger.messages.query(query), 5);
    return list[0] || null;
  } catch {
    if (folderId) return findByHeaderMessageId(headerMessageId);
    return null;
  }
}

/** Get HTML (preferred) and plain text of a message (cached per message id). */
export async function getBodies(messageId) {
  const hit = bodyCache.get(messageId);
  if (hit) return { ...hit };
  const b = await readBodies(messageId);
  bodyCache.set(messageId, b);
  return { ...b };
}

async function readBodies(messageId) {
  let html = "", text = "";
  try {
    const parts = await messenger.messages.listInlineTextParts(messageId);
    for (const p of parts) {
      if (p.contentType === "text/html" && !html) html = p.content;
      if (p.contentType === "text/plain" && !text) text = p.content;
    }
  } catch {
    const walk = (part) => {
      if (!part) return;
      if (part.contentType === "text/html" && part.body && !html) html = part.body;
      if (part.contentType === "text/plain" && part.body && !text) text = part.body;
      (part.parts || []).forEach(walk);
    };
    walk(await messenger.messages.getFull(messageId));
  }
  return { html, text };
}

// ---------- tags ----------
const tagApi = () => messenger.messages.tags || {
  list: () => messenger.messages.listTags(),
  create: (k, t, c) => messenger.messages.createTag(k, t, c),
  update: (k, p) => messenger.messages.updateTag(k, p)
};

export function tagKeyFor(name) {
  return "tl_" + String(name).toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

/**
 * Ensure a tag exists and return the key actually used. Thunderbird refuses two tags with the
 * same name (e.g. the built-in "$label1" is "Importante" in Spanish builds), so an existing tag
 * with the same name is reused instead of creating a duplicate.
 */
export async function ensureTag(key, name, color) {
  const tags = await tagApi().list();
  const existing = tags.find((t) => t.key === key);
  if (existing) {
    if (existing.tag !== name || String(existing.color).toLowerCase() !== String(color).toLowerCase()) {
      try { await tagApi().update(key, { tag: name, color }); } catch { /* name clash or older TB */ }
    }
    return key;
  }
  const sameName = tags.find((t) => String(t.tag).trim().toLowerCase() === String(name).trim().toLowerCase());
  if (sameName) return sameName.key;
  try {
    await tagApi().create(key, name, color);
  } catch (e) {
    const again = (await tagApi().list()).find((t) => t.key === key || String(t.tag).toLowerCase() === String(name).toLowerCase());
    if (again) return again.key;
    throw e;
  }
  return key;
}

export async function addTag(messageId, key) {
  const m = await messenger.messages.get(messageId);
  if (!m.tags.includes(key)) await messenger.messages.update(messageId, { tags: [...m.tags, key] });
}

export async function removeTag(messageId, key) {
  const m = await messenger.messages.get(messageId);
  if (m.tags.includes(key)) await messenger.messages.update(messageId, { tags: m.tags.filter((t) => t !== key) });
}

// ---------- folders ----------
async function accountRoot(accountId) {
  const acc = await messenger.accounts.get(accountId, false);
  return acc.rootFolder;
}

export async function findSpecialFolder(accountId, use) {
  const root = await accountRoot(accountId);
  const subs = await messenger.folders.getSubFolders(root.id, true);
  const stack = [...subs];
  while (stack.length) {
    const f = stack.shift();
    if ((f.specialUse || []).includes(use)) return f;
    if (f.subFolders) stack.push(...f.subFolders);
  }
  return null;
}

export async function ensureFolder(accountId, name) {
  const root = await accountRoot(accountId);
  const subs = await messenger.folders.getSubFolders(root.id, false);
  const found = subs.find((f) => f.name === name);
  if (found) return found;
  return messenger.folders.create(root.id, name);
}

export async function listAccounts() {
  return (await messenger.accounts.list(false)).filter((a) => a.type !== "none" || a.rootFolder);
}

export async function inboxFolders() {
  const out = [];
  for (const a of await listAccounts()) {
    const f = await findSpecialFolder(a.id, "inbox").catch(() => null);
    if (f) out.push(f);
  }
  return out;
}

export async function sentFolders() {
  const out = [];
  for (const a of await listAccounts()) {
    const f = await findSpecialFolder(a.id, "sent").catch(() => null);
    if (f) out.push(f);
  }
  return out;
}

export async function allFolders() {
  const out = [];
  for (const a of await listAccounts()) {
    const root = await accountRoot(a.id);
    const stack = (await messenger.folders.getSubFolders(root.id, true)).map((f) => ({ f, path: a.name + " › " + f.name }));
    while (stack.length) {
      const { f, path } = stack.shift();
      out.push({ id: f.id, name: f.name, path, accountId: a.id, specialUse: f.specialUse || [] });
      for (const s of f.subFolders || []) stack.push({ f: s, path: path + " › " + s.name });
    }
  }
  return out;
}

// ---------- identities ----------
// Every new-mail handler needs the user's own addresses; they change only when accounts change.
let mineCache = null;
if (typeof messenger !== "undefined") {
  for (const ev of [messenger.accounts?.onCreated, messenger.accounts?.onDeleted, messenger.accounts?.onUpdated, messenger.identities?.onCreated, messenger.identities?.onDeleted, messenger.identities?.onUpdated]) {
    ev?.addListener?.(() => { mineCache = null; });
  }
}

export async function myAddresses() {
  if (mineCache && Date.now() - mineCache.at < 60_000) return new Set(mineCache.set);
  const set = await readMyAddresses();
  mineCache = { set, at: Date.now() };
  return new Set(set);
}

async function readMyAddresses() {
  const set = new Set();
  for (const a of await messenger.accounts.list(false)) {
    for (const i of a.identities || []) if (i.email) set.add(i.email.toLowerCase());
  }
  return set;
}

export async function identityInfo(identityId) {
  try {
    const i = await messenger.identities.get(identityId);
    return { name: i.name || "", email: (i.email || "").toLowerCase() };
  } catch {
    const accs = await messenger.accounts.list(false);
    for (const a of accs) for (const i of a.identities || []) if (i.id === identityId) return { name: i.name, email: i.email };
    return { name: "", email: "" };
  }
}

export function recipientsOf(details) {
  const list = [...(details.to || []), ...(details.cc || []), ...(details.bcc || [])];
  return list.map((r) => (typeof r === "string" ? parseAddress(r) : { name: "", email: "" })).filter((r) => r.email);
}

export async function selectedMessages(tab) {
  try {
    const tabId = tab?.id ?? tab?.tabId;
    const list = await collect(messenger.mailTabs.getSelectedMessages(tabId));
    if (list.length) return list;
  } catch { /* not a mail tab */ }
  try {
    const tabId = tab?.id ?? tab?.tabId;
    const d = await messenger.messageDisplay.getDisplayedMessages(tabId);
    return d.messages || d || [];
  } catch { return []; }
}

export async function activeMailTab() {
  const tabs = await messenger.mailTabs.query({ active: true, currentWindow: true });
  if (tabs.length) return tabs[0];
  const any = await messenger.mailTabs.query({});
  return any[0] || null;
}
