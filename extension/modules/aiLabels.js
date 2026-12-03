// AI labels (Superhuman Auto Labels, Gmail's AI inbox, Shortwave): the AI reads each new email and
// tags it with one of the user's labels, which can also mark it as read or archive it.
import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { fillTemplate } from "./util.js";
import { log, notify, ensureTag, inboxFolders, collect } from "./tb.js";
import { generateUnattended, isCloud, messageText } from "./ai/index.js";

export const TAG_PREFIX = "tl_ai_";
const ID = /^[a-z0-9_-]{1,30}$/;

/** Keep well-formed labels with unique ids. */
export function validLabels(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).filter((l) => {
    if (!l || !ID.test(String(l.id || "")) || !String(l.name || "").trim() || seen.has(l.id)) return false;
    seen.add(l.id);
    return true;
  }).map((l) => ({
    id: l.id, name: String(l.name).trim(), color: /^#[0-9a-f]{6}$/i.test(l.color || "") ? l.color : "#8b5cf6",
    description: String(l.description || l.name).trim(), markRead: !!l.markRead, archive: !!l.archive
  }));
}

export function buildPrompt(template, labels, emailText) {
  const lines = labels.map((l) => `${l.id}: ${l.description}`).join("\n");
  return `${fillTemplate(template, { labels: lines })}\n\n<email>\n${emailText}\n</email>`;
}

/** The label the model chose: an exact id, else the first id that appears in the answer; null for none. */
export function parseLabel(out, labels) {
  const text = String(out || "").toLowerCase().trim();
  if (!text) return null;
  const first = text.split(/\s+/)[0].replace(/^[^a-z0-9_-]+|[^a-z0-9_-]+$/g, "");
  if (first === "none") return null;
  const exact = labels.find((l) => l.id === first);
  if (exact) return exact;
  let best = null, at = Infinity;
  for (const l of labels) {
    const m = new RegExp(`(^|[^a-z0-9_-])${l.id.replace(/-/g, "\\-")}($|[^a-z0-9_-])`).exec(text);
    if (m && m.index < at) { best = l; at = m.index; }
  }
  return best;
}

async function classify(messageId, s, labels, allowCloud) {
  const { text } = await messageText(messageId);
  const prompt = buildPrompt(s["aiLabels.prompt"], labels, text.slice(0, s["aiLabels.maxChars"]));
  const out = await generateUnattended(prompt, { allowCloud, timeoutMs: s["aiLabels.timeoutSeconds"] * 1000, maxTokens: 20 });
  if (out === null) return undefined; // AI off or cloud not allowed
  return parseLabel(out, labels);
}

/** Tag a message with one AI label, replacing any other AI label it had. */
async function applyLabel(messageId, label, keys, { actions }) {
  if (!keys.has(label.id)) keys.set(label.id, await ensureTag(TAG_PREFIX + label.id, label.name, label.color));
  const key = keys.get(label.id);
  const m = await messenger.messages.get(messageId);
  const tags = [...(m.tags || []).filter((k) => !k.startsWith(TAG_PREFIX) || k === key)];
  if (!tags.includes(key)) tags.push(key);
  const patch = { tags };
  if (actions && label.markRead) patch.read = true;
  await messenger.messages.update(messageId, patch);
  return actions && label.archive;
}

async function labelAll(messages, s, labels, { allowCloud, actions }) {
  const keys = new Map(), toArchive = [], results = [];
  for (const m of messages) {
    let label;
    try { label = await classify(m.id, s, labels, allowCloud); } catch (e) { console.warn("AI label", m.subject, e); continue; }
    if (label === undefined) break;
    results.push({ id: m.id, subject: m.subject || "", label: label?.id || null, name: label?.name || null });
    if (label && (await applyLabel(m.id, label, keys, { actions }))) toArchive.push(m.id);
  }
  if (toArchive.length) await messenger.messages.archive(toArchive).catch((e) => console.warn("AI label archive", e));
  return results;
}

/** Label new mail. Runs after the other new-mail features so it never delays them. */
export async function onNewMail(folder, messages) {
  const s = await getSettings();
  if (!s["aiLabels.enabled"] || !s["ai.enabled"]) return [];
  if (s["aiLabels.inboxOnly"] && !(folder?.specialUse || []).includes("inbox")) return [];
  const labels = validLabels(s["aiLabels.labels"]);
  if (!labels.length) return [];
  // Earlier features may have moved or deleted some of them (screener, mute).
  const fresh = [];
  for (const m of messages.slice(0, s["aiLabels.maxPerBatch"])) {
    const cur = await messenger.messages.get(m.id).catch(() => null);
    if (!cur || cur.junk) continue;
    if (s["aiLabels.inboxOnly"] && cur.folder && !(cur.folder.specialUse || []).includes("inbox")) continue;
    fresh.push(cur);
  }
  if (!fresh.length) return [];
  const results = await labelAll(fresh, s, labels, { allowCloud: s["aiLabels.allowCloud"], actions: true });
  log("AI labels", results.map((r) => r.label));
  return results;
}

async function manualCloudAllowed(s) {
  if (!(await isCloud(s)) || s["aiLabels.allowCloud"] || !s["ai.confirmCloud"]) return true;
  return !!(await messenger.storage.session.get("aiCloudConfirmed")).aiCloudConfirmed;
}

/** Label messages the user picked. Only tags them: a label's mark-read and archive apply to new mail. */
export async function labelMessages(messages) {
  const s = await getSettings();
  if (!s["ai.enabled"]) throw new Error(t("The AI assistant is turned off in the options."));
  if (!s["aiLabels.enabled"]) throw new Error(t("AI labels are turned off in the options."));
  if (!messages.length) throw new Error(t("Select one or more messages"));
  const labels = validLabels(s["aiLabels.labels"]);
  if (!labels.length) throw new Error(t("There are no valid AI labels. Check them in Options › AI labels."));
  if (!(await manualCloudAllowed(s))) {
    throw new Error(t("Your AI provider is a cloud service. Confirm cloud use once from the AI panel, or allow it in Options › AI labels."));
  }
  const results = await labelAll(messages.slice(0, s["aiLabels.maxPerBatch"]), s, labels, { allowCloud: true, actions: false });
  const labeled = results.filter((r) => r.label).length;
  if (s["aiLabels.notifyManual"]) {
    const one = results.length === 1 ? results[0] : null;
    await notify(t("AI labels"), one ? (one.name ? t("Labeled “{label}”", { label: one.name }) : t("No label fits this email"))
      : t("{n} of {total} message(s) labeled", { n: labeled, total: results.length }));
  }
  return { count: labeled, total: results.length, results };
}

/** Label recent inbox mail that has no AI label yet (to start with a labeled inbox). */
export async function labelRecent({ days = 7 } = {}) {
  const s = await getSettings();
  const inboxes = await inboxFolders();
  const since = new Date(Date.now() - days * 86400000);
  const found = await collect(messenger.messages.query({ folderId: inboxes.map((f) => f.id), fromDate: since }), 2000);
  const todo = found.filter((m) => !m.junk && !(m.tags || []).some((k) => k.startsWith(TAG_PREFIX)))
    .sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, s["aiLabels.maxPerBatch"]);
  if (!todo.length) return { count: 0, total: 0, results: [] };
  return labelMessages(todo);
}

export async function listLabels() {
  return validLabels((await getSettings())["aiLabels.labels"]);
}
