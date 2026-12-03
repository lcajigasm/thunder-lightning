// Pure checks run on an outgoing message (no Thunderbird APIs, so they are unit-testable).
import { domainOf, matchesAddressList } from "./util.js";

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole-word, case-insensitive search that also works for CJK words (no word boundaries there). */
export function findWords(text, words) {
  const hay = String(text || "").toLowerCase();
  const out = [];
  for (const w of words || []) {
    const word = String(w).trim().toLowerCase();
    if (!word) continue;
    const re = /^[\p{L}\p{N}]/u.test(word) && !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word)
      ? new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(word)}($|[^\\p{L}\\p{N}])`, "u")
      : new RegExp(escapeRe(word), "u");
    if (re.test(hay)) out.push(w);
  }
  return out;
}

const PLACEHOLDER_RE = /\[(?:name|nombre|nom|first ?name|company|empresa|date|fecha|x+)\]|\{\{[^}]*\}\}|\bXXX+\b|\bTODO\b|\bTBD\b|<insert[^>]*>/i;

/**
 * input: { subject, text (the user's own text, without quote/signature), recipients: [{email}],
 *          toCc: number of To+Cc recipients, attachments: number, myDomains: [] }
 * Returns a list of { id, text } issues, translated with the given t().
 */
const fill = (en, vars) => (vars ? en.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m)) : en);

export function runChecks(input, s, t = fill) {
  const issues = [];
  const add = (id, text) => issues.push({ id, text });
  const text = String(input.text || "");
  if (s["sendChecks.emptySubject"] && !String(input.subject || "").trim()) add("subject", t("The subject is empty."));
  if (s["sendChecks.emptyBody"] && !text.trim() && !input.attachments) add("body", t("The message has no text of its own."));
  if (s["sendChecks.attachment"] && !input.attachments) {
    const hits = findWords(`${input.subject || ""}\n${text}`, s["sendChecks.attachmentWords"]);
    if (hits.length) add("attachment", t("You mention an attachment (\"{word}\") but nothing is attached.", { word: hits[0] }));
  }
  if (s["sendChecks.external"]) {
    const internal = (s["sendChecks.internalDomains"] || []).length ? s["sendChecks.internalDomains"] : input.myDomains || [];
    const isInternal = (email) => internal.some((d) => {
      const dom = String(d).replace(/^\*?@/, "").toLowerCase();
      return domainOf(email) === dom || domainOf(email).endsWith("." + dom) || matchesAddressList(email, [d]);
    });
    const external = (input.recipients || []).map((r) => r.email).filter((e) => e && !isInternal(e));
    if (internal.length && external.length) {
      const shown = external.slice(0, 5).join(", ") + (external.length > 5 ? ` (+${external.length - 5})` : "");
      add("external", t("{n} recipient(s) are outside your organization: {list}", { n: external.length, list: shown }));
    }
  }
  const max = s["sendChecks.maxRecipients"];
  const total = (input.recipients || []).length;
  if (max > 0 && total > max) {
    add("many", t("This message goes to {n} people.", { n: total }));
    if (s["sendChecks.bccHint"] && (input.toCc || 0) > max) add("bcc", t("Consider putting them in Bcc so they don't see each other's addresses."));
  }
  const words = findWords(`${input.subject || ""}\n${text}`, s["sendChecks.words"]);
  if (words.length) add("words", t("The message contains words you asked to be warned about: {list}", { list: words.join(", ") }));
  if (s["sendChecks.placeholders"]) {
    const m = PLACEHOLDER_RE.exec(`${input.subject || ""}\n${text}`);
    if (m) add("placeholder", t("It looks like a placeholder was left in: {text}", { text: m[0] }));
  }
  return issues;
}
