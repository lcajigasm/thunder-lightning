// Pure classification logic (unit-tested). Input: a normalized message description.
import { matchesAddressList, domainOf } from "./util.js";

export const BUILTIN = ["important", "newsletters", "notifications", "receipts", "calendar"];

export function builtinCategories(s) {
  return BUILTIN.filter((k) => s[`split.cat.${k}.enabled`]).map((k) => ({
    id: k, key: `tl_${k}`, name: s[`split.cat.${k}.name`], color: s[`split.cat.${k}.color`], builtin: true
  }));
}

export function customCategories(s) {
  const list = Array.isArray(s["split.customCategories"]) ? s["split.customCategories"] : [];
  return list
    .filter((c) => c && c.enabled !== false && c.key && /^tl_[a-z0-9_]+$/.test(c.key))
    .map((c) => ({ id: c.key, key: c.key, name: c.name || c.key, color: c.color || "#888888", rules: c.rules || [], match: c.match || "any", builtin: false }));
}

export function allCategories(s) { return [...builtinCategories(s), ...customCategories(s)]; }

function field(msg, name) {
  if (name === "from") return `${msg.fromName} <${msg.fromEmail}>`.toLowerCase();
  if (name === "to") return (msg.to || []).join(", ").toLowerCase();
  if (name === "subject") return (msg.subject || "").toLowerCase();
  if (name.startsWith("header:")) return msg.headers?.[name.slice(7).toLowerCase()];
  return "";
}

export function ruleMatches(msg, rule) {
  const raw = field(msg, rule.field || "from");
  const exists = raw !== undefined && raw !== null && raw !== "";
  if (rule.op === "exists") return exists;
  if (!exists) return false;
  const v = String(raw).toLowerCase();
  const target = String(rule.value ?? "").toLowerCase();
  switch (rule.op) {
    case "equals": return v === target;
    case "regex": try { return new RegExp(rule.value, "i").test(String(raw)); } catch { return false; }
    case "domain": return domainOf(msg.fromEmail) === target || domainOf(msg.fromEmail).endsWith("." + target);
    case "contains": default: return v.includes(target);
  }
}

const hasAny = (text, words) => words.some((w) => w && text.includes(String(w).toLowerCase()));

export function signals(msg, s) {
  const h = msg.headers || {};
  const local = (msg.fromEmail || "").split("@")[0];
  const automatedSender = hasAny(local, s["split.cat.notifications.senderPatterns"] || []);
  const isList = s["split.useListHeaders"] && Boolean(h["list-id"] || h["list-unsubscribe"]);
  const prec = String(h["precedence"] || "").toLowerCase();
  const autoSub = String(h["auto-submitted"] || "").toLowerCase();
  const bulk = s["split.usePrecedence"] && (["bulk", "list", "junk"].includes(prec) || (autoSub && autoSub !== "no"));
  const calendar = msg.hasCalendar || /text\/calendar/i.test(String(h["content-type"] || ""));
  return { automatedSender, isList, bulk, calendar, automated: automatedSender || isList || bulk };
}

/**
 * Returns the category id (e.g. "newsletters", "tl_dev") or null.
 * msg: { fromName, fromEmail, to:[], subject, headers:{lowercase:string}, toMe:bool, hasCalendar:bool }
 */
export function classify(msg, s) {
  const sig = signals(msg, s);
  const subj = (msg.subject || "").toLowerCase();
  const from = `${msg.fromName || ""} ${msg.fromEmail || ""}`.toLowerCase();
  const enabled = (k) => s[`split.cat.${k}.enabled`];
  const checks = {
    vip: () => (matchesAddressList(msg.fromEmail, s["split.vipSenders"]) && enabled("important") ? "important" : null),
    custom: () => {
      for (const c of customCategories(s)) {
        if (!c.rules.length) continue;
        const results = c.rules.map((r) => ruleMatches(msg, r));
        if (c.match === "all" ? results.every(Boolean) : results.some(Boolean)) return c.id;
      }
      return null;
    },
    calendar: () => (enabled("calendar") && sig.calendar ? "calendar" : null),
    receipts: () => (enabled("receipts") && hasAny(subj, s["split.cat.receipts.keywords"]) ? "receipts" : null),
    notifications: () => {
      if (!enabled("notifications")) return null;
      if (matchesAddressList(msg.fromEmail, s["split.cat.notifications.domains"]) && (sig.automatedSender || sig.bulk || !sig.isList)) {
        if (sig.automatedSender || sig.bulk) return "notifications";
      }
      if (sig.automatedSender && !sig.isList) return "notifications";
      if (sig.bulk && !sig.isList) return "notifications";
      return null;
    },
    newsletters: () => {
      if (!enabled("newsletters")) return null;
      if (sig.isList) return "newsletters";
      if (hasAny(subj, s["split.cat.newsletters.keywords"]) || hasAny(from, s["split.cat.newsletters.keywords"])) return "newsletters";
      if (sig.automatedSender) return "newsletters";
      return null;
    },
    important: () => {
      if (!enabled("important") || sig.automated) return null;
      if (s["split.cat.important.requireToMe"] && !msg.toMe) return null;
      return "important";
    }
  };
  for (const step of s["split.order"]) {
    const fn = checks[step];
    if (!fn) continue;
    const r = fn();
    if (r) return r;
  }
  return null;
}
