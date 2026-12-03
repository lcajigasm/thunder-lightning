// Auto-cleanup ("Sweep"): rules that archive, mark read, trash or move old inbox mail by
// category, sender or subject. Runs every N hours from the background tick, or on demand.
import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress, matchesAddressList } from "./util.js";
import { allCategories } from "./classifier.js";
import { log, notify, getState, setState, collect, inboxFolders } from "./tb.js";
import { resolveFolder } from "./workflow.js";

const LAST_KEY = "cleanupLastRun";
export const ACTIONS = ["archive", "read", "trash"];

export function validRules(rules) {
  return (Array.isArray(rules) ? rules : []).filter((r) => r && typeof r === "object" && (ACTIONS.includes(r.action) || /^move:.+/.test(String(r.action || ""))));
}

/** Does a message (with its tags) match a rule? Pure, for tests. */
export function ruleMatches(rule, m, { catKey, now = Date.now() } = {}) {
  if (rule.olderThanDays && new Date(m.date).getTime() > now - rule.olderThanDays * 86400000) return false;
  if (rule.onlyRead && !m.read) return false;
  if (rule.skipFlagged !== false && m.flagged) return false;
  if (rule.category) {
    if (!catKey || !(m.tags || []).includes(catKey)) return false;
  }
  if (rule.from) {
    const list = Array.isArray(rule.from) ? rule.from : String(rule.from).split(/[\n,]+/);
    if (!matchesAddressList(parseAddress(m.author).email, list.map((x) => x.trim()).filter(Boolean))) return false;
  }
  if (rule.subject && !String(m.subject || "").toLowerCase().includes(String(rule.subject).toLowerCase())) return false;
  return Boolean(rule.category || rule.from || rule.subject || rule.olderThanDays);
}

async function candidates(rule, s, inboxIds, limit) {
  const query = { folderId: inboxIds };
  if (rule.olderThanDays) query.toDate = new Date(Date.now() - rule.olderThanDays * 86400000);
  if (rule.onlyRead) query.read = true;
  return collect(messenger.messages.query(query), limit);
}

/** Apply (or with dryRun just count) the enabled rules. Returns { total, rules: [{ name, count }] }. */
export async function run({ dryRun = false, onlyRule = null } = {}) {
  const s = await getSettings();
  const cats = allCategories(s);
  const inboxes = await inboxFolders();
  const inboxIds = inboxes.map((f) => f.id);
  const rules = validRules(s["cleanup.rules"]);
  const out = { total: 0, rules: [], dryRun };
  let budget = s["cleanup.maxPerRun"];
  for (const [i, rule] of rules.entries()) {
    if (onlyRule !== null ? i !== onlyRule : rule.enabled === false) continue;
    const catKey = rule.category ? cats.find((c) => c.id === rule.category)?.key : null;
    const list = (await candidates(rule, s, inboxIds, budget * 4)).filter((m) => ruleMatches(rule, m, { catKey })).slice(0, budget);
    out.rules.push({ name: rule.name || `#${i + 1}`, count: list.length });
    out.total += list.length;
    if (dryRun || !list.length) continue;
    budget -= list.length;
    const ids = list.map((m) => m.id);
    const action = String(rule.action);
    if (action === "read") for (const id of ids) await messenger.messages.update(id, { read: true });
    else if (action === "trash") await messenger.messages.delete(ids, { deletePermanently: false });
    else if (action === "archive") await messenger.messages.archive(ids);
    else if (action.startsWith("move:")) {
      const byFolder = new Map();
      for (const m of list) {
        const f = await resolveFolder(action.slice(5), m.folder?.accountId);
        if (f && f.id !== m.folder?.id) byFolder.set(f.id, [...(byFolder.get(f.id) || []), m.id]);
      }
      for (const [fid, l] of byFolder) await messenger.messages.move(l, fid);
    }
    if (budget <= 0) break;
  }
  if (!dryRun) {
    await setState(LAST_KEY, Date.now());
    log("cleanup", out);
    if (out.total && s["cleanup.notify"]) {
      await notify(t("Auto-cleanup"), t("{n} message(s) tidied: {detail}", { n: out.total, detail: out.rules.filter((r) => r.count).map((r) => `${r.name} (${r.count})`).join(", ") }));
    }
  }
  return out;
}

export async function lastRun() { return getState(LAST_KEY, 0); }

/** Called from the background tick: run when enabled and due. */
export async function processDue() {
  const s = await getSettings();
  if (!s["cleanup.enabled"]) return null;
  const last = await lastRun();
  if (Date.now() - last < s["cleanup.everyHours"] * 3600000) return null;
  return run();
}
