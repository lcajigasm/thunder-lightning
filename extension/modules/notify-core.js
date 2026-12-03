// Pure logic for smart new-mail notifications (unit-tested): what kind of email it is,
// a short excerpt of its text, and the text of the notification.
import { matchesAddressList } from "./util.js";

// Order matters: it is also the order used in grouped notifications.
export const KINDS = {
  attention: { icon: "🔴", label: "Needs your attention", color: "#e03131" },
  personal: { icon: "👤", label: "Personal", color: "#2f9e44" },
  calendar: { icon: "📅", label: "Invitation", color: "#1971c2" },
  screener: { icon: "🛡", label: "New sender", color: "#7048e8" },
  receipt: { icon: "🧾", label: "Receipt or order", color: "#0c8599" },
  automated: { icon: "🔔", label: "Automatic notice", color: "#868e96" },
  newsletter: { icon: "📰", label: "Newsletter or promotion", color: "#f08c00" },
  junk: { icon: "⚠️", label: "Possible junk", color: "#c92a2a" }
};

const REASONS = {
  vip: "VIP sender",
  priority: "marked as important",
  question: "asks a question",
  request: "asks you for something",
  reply: "reply to your conversation"
};
export const REASON_LABELS = Object.values(REASONS);

const lower = (x) => String(x || "").toLowerCase();

function highPriority(headers = {}) {
  const xp = lower(headers["x-priority"]);
  return /^[12]\b/.test(xp) || lower(headers.importance) === "high" || lower(headers.priority) === "urgent";
}

/**
 * Decide what kind of email this is.
 * msg: { fromEmail, subject, headers, directToMe, junk, catId, signals, screenerPending, text }
 * Returns { kind, reasons: [English labels] }.
 */
export function triage(msg, s) {
  const sig = msg.signals || {};
  if (msg.junk) return { kind: "junk", reasons: [] };
  if (msg.screenerPending) return { kind: "screener", reasons: [] };
  if (sig.calendar || msg.catId === "calendar") return { kind: "calendar", reasons: [] };
  if (msg.catId === "receipts") return { kind: "receipt", reasons: [] };
  if (msg.catId === "newsletters" || sig.isList) return { kind: "newsletter", reasons: [] };
  if (msg.catId === "notifications" || sig.automated) return { kind: "automated", reasons: [] };

  const reasons = [];
  if (matchesAddressList(msg.fromEmail, s["split.vipSenders"] || [])) reasons.push(REASONS.vip);
  if (highPriority(msg.headers)) reasons.push(REASONS.priority);
  if (msg.directToMe) {
    const text = lower(`${msg.subject}\n${String(msg.text || "").slice(0, 800)}`);
    if (/[?¿]/.test(text)) reasons.push(REASONS.question);
    if ((s["notify.attentionKeywords"] || []).some((w) => w && text.includes(lower(w)))) reasons.push(REASONS.request);
    if (/^\s*(re|aw|sv|rv|r)\s*:/i.test(msg.subject || "") && (msg.headers?.["in-reply-to"] || msg.headers?.references)) reasons.push(REASONS.reply);
  }
  return { kind: reasons.length ? "attention" : "personal", reasons };
}

const QUOTE_START = [
  /^on .+wrote:\s*$/i, /^el .+escribi[óo]:\s*$/i, /^-{2,}\s*original message\s*-{2,}/i, /^-{2,}\s*mensaje original\s*-{2,}/i,
  /^(from|de):\s.+/i, /^_{5,}\s*$/, /^--\s*$/
];
const GREETING = /^(hi|hello|hey|dear|good (morning|afternoon|evening)|hola|buenas|buenos d[ií]as|buenas tardes|estimad[oa]s?|querid[oa]s?|ciao|salut|bonjour|hallo|ol[áa]|bon dia|kaixo)\b[^.!?\n]{0,40}[,:!]?\s*$/i;
const BOILERPLATE = /(view (this |it )?(email |message |newsletter )?(online|in (your |a )?(web )?browser)|ver (este |el )?(correo |email |mensaje )?en (el |tu )?navegador|versi[óo]n web|unsubscribe|darse de baja|darte de baja|if you can.t see|si no ves|no puedes ver)/i;

/** First meaningful sentences of the body: no quotes, signature, greeting or "view in browser" lines. */
export function excerpt(text, max = 160) {
  const lines = [];
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.trim();
    if (QUOTE_START.some((re) => re.test(line))) break;
    if (!line || line.startsWith(">") || BOILERPLATE.test(line) || /^\[?(image|imagen)[:\]]/i.test(line)) continue;
    if (!lines.length && GREETING.test(line)) continue;
    lines.push(line);
    if (lines.join(" ").length > max * 2) break;
  }
  const flat = lines.join(" ").replace(/\s+/g, " ").replace(/https?:\/\/\S+/g, "").replace(/\s+([,.;:!?])/g, "$1").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : max).replace(/[,;:\s]+$/, "") + "…";
}

/** Initials for an avatar: "Ana Pérez" → "AP", "news@shop.com" → "N". */
export function initials(name, email) {
  const words = String(name || "").replace(/["'()<>[\]]/g, "").split(/\s+/).filter((w) => /\p{L}/u.test(w));
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  if (words.length === 1) return words[0][0].toUpperCase();
  return (String(email || "?")[0] || "?").toUpperCase();
}

/** Stable color for a sender. */
export function avatarColor(key) {
  let h = 0;
  for (const c of lower(key)) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return `hsl(${h % 360} 55% 45%)`;
}

/**
 * Text of one notification. tr translates English strings (t from i18n).
 * n: { kind, reasons, fromName, fromEmail, subject, body }
 */
export function notificationText(n, s, tr = (x) => x) {
  const k = KINDS[n.kind] || KINDS.personal;
  const who = n.fromName || n.fromEmail || tr("Unknown sender");
  const title = s["notify.showKind"] ? `${k.icon} ${who}` : who;
  const kindLine = s["notify.showKind"] ? [tr(k.label), ...(n.reasons || []).slice(0, 2).map(tr)].join(" · ") : "";
  const lines = [kindLine, n.subject || tr("(no subject)"), n.body].filter(Boolean);
  return { title, message: lines.join("\n").slice(0, 500) };
}

/** Text of a grouped notification for several messages at once. items: [{ kind, fromName, fromEmail }] */
export function groupText(items, tr = (x, v) => x) {
  const counts = {};
  for (const i of items) counts[i.kind] = (counts[i.kind] || 0) + 1;
  const parts = Object.keys(KINDS).filter((k) => counts[k]).map((k) => `${KINDS[k].icon} ${counts[k]} ${tr(KINDS[k].label)}`);
  const attention = items.filter((i) => i.kind === "attention").map((i) => i.fromName || i.fromEmail);
  const lines = [parts.join(" · ")];
  if (attention.length) lines.push(tr("Needs your attention: {names}", { names: [...new Set(attention)].slice(0, 4).join(", ") }));
  return { title: tr("{n} new messages", { n: items.length }), message: lines.join("\n").slice(0, 500) };
}

const minutes = (hhmm) => { const [h, m] = String(hhmm || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };

/** Are we inside the quiet hours? Windows may cross midnight (20:00 → 08:00). */
export function isQuiet(s, now = new Date()) {
  if (!s["notify.quiet.enabled"]) return false;
  const day = now.getDay();
  if (s["notify.quiet.weekends"] && (day === 0 || day === 6)) return true;
  const start = minutes(s["notify.quiet.start"]), end = minutes(s["notify.quiet.end"]), cur = now.getHours() * 60 + now.getMinutes();
  if (start === end) return false;
  return start < end ? cur >= start && cur < end : cur >= start || cur < end;
}

/** Can this item break through the quiet hours? */
export function breaksQuiet(item, s) {
  if (s["notify.quiet.allowVip"] && matchesAddressList(item.fromEmail || "", s["split.vipSenders"] || [])) return true;
  if (s["notify.quiet.allowAttention"] && item.kind === "attention") return true;
  return false;
}
