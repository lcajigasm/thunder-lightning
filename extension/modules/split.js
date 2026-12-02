import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress } from "./util.js";
import { allCategories, classify, signals } from "./classifier.js";
import { log, getHeaders, ensureTag, collect, inboxFolders, myAddresses, activeMailTab } from "./tb.js";

export async function ensureCategoryTags() {
  const s = await getSettings();
  const cats = allCategories(s);
  for (const c of cats) {
    try { c.key = await ensureTag(c.key, c.name, c.color); } catch (e) { console.warn("tag", c, e); }
  }
  return cats;
}

export async function describe(message, mine) {
  const h = await getHeaders(message.id).catch(() => ({}));
  const flat = Object.fromEntries(Object.entries(h).map(([k, v]) => [k, Array.isArray(v) ? v.join(" ") : String(v)]));
  const from = parseAddress(message.author);
  const recips = [...(message.recipients || []), ...(message.ccList || [])].map((r) => parseAddress(r).email);
  return {
    fromName: from.name, fromEmail: from.email, to: recips, subject: message.subject, headers: flat,
    toMe: recips.some((e) => mine.has(e)),
    hasCalendar: /text\/calendar|method=/i.test(flat["content-type"] || "")
  };
}

export async function classifyMessage(message, s, mine, cats) {
  const desc = await describe(message, mine);
  const catId = classify(desc, s);
  const allKeys = cats.map((c) => c.key);
  const cat = cats.find((c) => c.id === catId);
  // Re-read tags: other modules (screener, tracking) may have tagged the message after the event fired.
  const fresh = await messenger.messages.get(message.id).catch(() => null);
  if (!fresh) return { catId, desc, signals: signals(desc, s) }; // moved/deleted meanwhile
  const current = fresh.tags || [];
  const kept = current.filter((t) => !allKeys.includes(t));
  const next = cat ? [...kept, cat.key] : kept;
  if (next.length !== current.length || next.some((t, i) => t !== current[i])) {
    await messenger.messages.update(message.id, { tags: next });
  }
  return { catId, desc, signals: signals(desc, s) };
}

export async function onNewMail(folder, messages) {
  const s = await getSettings();
  if (!s["split.enabled"] || !s["split.autoClassify"]) return;
  if (s["split.inboxOnly"] && !(folder.specialUse || []).includes("inbox")) return;
  const cats = await ensureCategoryTags();
  const mine = await myAddresses();
  for (const m of messages) {
    if (s["split.skipJunk"] && m.junk) continue;
    try { await classifyMessage(m, s, mine, cats); } catch (e) { console.warn("classify failed", e); }
  }
}

export async function reclassifyInbox(progress = () => {}) {
  const s = await getSettings();
  if (!s["split.enabled"]) throw new Error(t("Split inbox is turned off."));
  const cats = await ensureCategoryTags();
  const mine = await myAddresses();
  const inboxes = await inboxFolders();
  const since = new Date(Date.now() - s["split.reclassifyDays"] * 86_400_000);
  const msgs = await collect(messenger.messages.query({ folderId: inboxes.map((f) => f.id), fromDate: since }), s["split.reclassifyMax"]);
  const counts = {};
  let i = 0;
  for (const m of msgs) {
    if (s["split.skipJunk"] && m.junk) continue;
    const { catId } = await classifyMessage(m, s, mine, cats).catch(() => ({ catId: null }));
    counts[catId || "none"] = (counts[catId || "none"] || 0) + 1;
    if (++i % 25 === 0) progress(i, msgs.length);
  }
  log("reclassified", counts);
  return { total: msgs.length, counts };
}

export async function moveToCategory(messages, catId) {
  const cats = await ensureCategoryTags();
  const allKeys = cats.map((c) => c.key);
  const cat = cats.find((c) => c.id === catId);
  for (const m of messages) {
    const kept = (m.tags || []).filter((t) => !allKeys.includes(t));
    await messenger.messages.update(m.id, { tags: cat ? [...kept, cat.key] : kept });
  }
  return { count: messages.length, category: cat?.name || t("none") };
}

export async function unreadCounts() {
  const cats = await ensureCategoryTags();
  const inboxes = await inboxFolders();
  const out = {};
  for (const c of cats) {
    try {
      const page = await messenger.messages.query({ folderId: inboxes.map((f) => f.id), read: false, tags: { mode: "any", tags: { [c.key]: true } }, messagesPerPage: 500 });
      if (page.id) await messenger.messages.abortList?.(page.id)?.catch?.(() => {});
      out[c.id] = page.id ? `${page.messages.length}+` : page.messages.length;
    } catch { out[c.id] = "?"; }
  }
  return out;
}

export async function showCategory(catId) {
  const s = await getSettings();
  const tab = await activeMailTab();
  if (!tab) throw new Error(t("No mail tab is open"));
  const tabId = tab.tabId ?? tab.id;
  if (!catId || catId === "all") {
    await messenger.mailTabs.setQuickFilter(tabId, { tags: false });
    return;
  }
  const cat = (await ensureCategoryTags()).find((c) => c.id === catId);
  if (!cat) throw new Error(t("Unknown category"));
  const inboxes = await inboxFolders();
  if (inboxes.length) {
    try {
      const unified = await messenger.folders.getUnifiedFolder?.("inbox").catch(() => null);
      const target = unified || inboxes[0];
      const current = await messenger.mailTabs.get(tabId);
      if (!(current.displayedFolder?.specialUse || []).includes("inbox")) await messenger.mailTabs.update(tabId, { displayedFolderId: target.id });
    } catch { /* keep current folder */ }
  }
  await messenger.mailTabs.setQuickFilter(tabId, { tags: { mode: "any", tags: { [cat.key]: true } } });
}
