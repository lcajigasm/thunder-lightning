// Pure snippet expansion (unit-tested).
import { firstName } from "./util.js";
import { locale as uiLocale } from "./i18n.js";

function formatDate(d, fmt, locale) {
  switch (fmt) {
    case "short": return d.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
    case "iso": return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    case "weekday": return d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
    default: return d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  }
}

/** List {{ask:Label|default}} prompts in a template. */
export function askFields(tpl) {
  const out = [];
  const re = /\{\{\s*ask:([^}|]+)(?:\|([^}]*))?\}\}/g;
  let m;
  while ((m = re.exec(tpl))) if (!out.find((x) => x.label === m[1].trim())) out.push({ label: m[1].trim(), def: (m[2] || "").trim() });
  return out;
}

/**
 * ctx: { to:{name,email}, me:{name,email}, subject, answers:{label:value}, now, dateFormat, locale, fallbackName }
 */
export function expandSnippet(tpl, ctx) {
  const now = ctx.now ? new Date(ctx.now) : new Date();
  const locale = ctx.locale || uiLocale();
  const fmt = ctx.dateFormat || "long";
  const to = ctx.to || { name: "", email: "" };
  const me = ctx.me || { name: "", email: "" };
  const toFirst = firstName(to.name, to.email) || ctx.fallbackName || "";
  const vars = {
    "to.name": to.name || toFirst, "to.firstName": toFirst, "to.email": to.email || "",
    "me.name": me.name || "", "me.firstName": firstName(me.name, me.email), "me.email": me.email || "",
    subject: ctx.subject || "", time: now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
    date: formatDate(now, fmt, locale)
  };
  let out = String(tpl).replace(/\{\{\s*ask:([^}|]+)(?:\|([^}]*))?\}\}/g, (_, label, def) => {
    const v = ctx.answers?.[label.trim()];
    return v !== undefined && v !== "" ? v : (def || "").trim();
  });
  out = out.replace(/\{\{\s*date([+-])(\d+)([dwM])\s*\}\}/g, (_, sign, n, unit) => {
    const d = new Date(now);
    const k = Number(n) * (sign === "-" ? -1 : 1);
    if (unit === "d") d.setDate(d.getDate() + k);
    if (unit === "w") d.setDate(d.getDate() + 7 * k);
    if (unit === "M") d.setMonth(d.getMonth() + k);
    return formatDate(d, fmt, locale);
  });
  out = out.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (all, k) => (k in vars ? vars[k] : all));
  // Clean up "Hola ," when name is unknown.
  out = out.replace(/(^|\n)(Hola|Hi|Hello|Dear|Estimad[oa]) ,/g, "$1$2,");
  return out;
}

/** Extract "Asunto: ..." / "Subject: ..." first line. */
export function splitSubject(text) {
  const m = /^(?:Asunto|Subject):\s*(.+)\n+/i.exec(text);
  return m ? { subject: m[1].trim(), body: text.slice(m[0].length) } : { subject: null, body: text };
}
