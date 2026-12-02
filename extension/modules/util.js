// Pure helpers (no Thunderbird APIs) so they can be unit-tested in Node.
import { t, locale } from "./i18n.js";

export function parseHHMM(str, fallback = "09:00") {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || fallback).trim()) || /^(\d{1,2}):(\d{2})$/.exec(fallback);
  return { h: Math.min(23, Number(m[1])), m: Math.min(59, Number(m[2])) };
}

function at(date, hhmm) {
  const d = new Date(date);
  const { h, m } = parseHHMM(hhmm);
  d.setHours(h, m, 0, 0);
  return d;
}

function addDays(date, n) { const d = new Date(date); d.setDate(d.getDate() + n); return d; }

function isWeekend(d) { const w = d.getDay(); return w === 0 || w === 6; }

function skipWeekend(d, enabled) {
  if (!enabled) return d;
  let x = new Date(d);
  while (isWeekend(x)) x = addDays(x, 1);
  return x;
}

export function addBusinessDays(date, n) {
  let d = new Date(date);
  let left = n;
  while (left > 0) { d = addDays(d, 1); if (!isWeekend(d)) left--; }
  return d;
}

const WEEKDAYS = {
  domingo: 0, sunday: 0, lunes: 1, monday: 1, martes: 2, tuesday: 2, miercoles: 3, "miércoles": 3, wednesday: 3,
  jueves: 4, thursday: 4, viernes: 5, friday: 5, sabado: 6, "sábado": 6, saturday: 6
};

function nextWeekday(now, wd, hhmm) {
  let d = at(now, hhmm);
  let diff = (wd - d.getDay() + 7) % 7;
  if (diff === 0 && d <= now) diff = 7;
  return addDays(d, diff);
}

/**
 * Resolve a preset/free-text time expression into a Date (or null).
 * cfg: { morningTime, workdayStart, eveningTime, weekendDay, weekStartDay, skipWeekends, laterHours }
 */
export function resolveWhen(expr, cfg = {}, now = new Date()) {
  const c = {
    morningTime: "08:00", workdayStart: "09:00", eveningTime: "18:00",
    weekendDay: 6, weekStartDay: 1, skipWeekends: false, laterHours: 3, ...cfg
  };
  if (expr instanceof Date) return expr;
  if (typeof expr === "number") return new Date(expr);
  let s = String(expr || "").trim().toLowerCase();
  if (!s) return null;

  const rel = /^\+(\d+)\s*(m|min|h|d|w|mo|M)$/.exec(String(expr).trim());
  if (rel) {
    const n = Number(rel[1]);
    const unit = rel[2];
    const d = new Date(now);
    if (unit === "m" || unit === "min") d.setMinutes(d.getMinutes() + n);
    else if (unit === "h") d.setHours(d.getHours() + n);
    else if (unit === "d") return skipWeekend(at(addDays(now, n), c.morningTime), c.skipWeekends);
    else if (unit === "w") return at(addDays(now, 7 * n), c.morningTime);
    else if (unit === "M" || unit === "mo") { const x = at(now, c.morningTime); x.setMonth(x.getMonth() + n); return x; }
    return d;
  }

  switch (s) {
    case "later": case "más tarde": case "mas tarde": {
      const d = new Date(now); d.setHours(d.getHours() + Number(c.laterHours)); d.setSeconds(0, 0); return d;
    }
    case "tonight": case "evening": case "esta tarde": case "esta noche": {
      const d = at(now, c.eveningTime);
      return d > now ? d : at(addDays(now, 1), c.eveningTime);
    }
    case "tomorrow": case "mañana": case "manana":
      return skipWeekend(at(addDays(now, 1), c.morningTime), c.skipWeekends);
    case "workday": case "jornada": {
      let d = at(now, c.workdayStart);
      if (d <= now) d = addDays(d, 1);
      while (isWeekend(d)) d = addDays(d, 1);
      return d;
    }
    case "weekend": case "fin de semana":
      return nextWeekday(now, Number(c.weekendDay), c.morningTime);
    case "nextweek": case "next week": case "la semana que viene": case "próxima semana": case "proxima semana":
      return nextWeekday(now, Number(c.weekStartDay), c.workdayStart);
  }

  // HH:MM -> today, or tomorrow if past
  const hm = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (hm) { const d = at(now, s); return d > now ? d : addDays(d, 1); }

  // "en 2 horas", "in 3 days", "en 30 minutos"
  const nat = /^(?:en|in)\s+(\d+)\s*(minutos?|mins?|minutes?|horas?|hours?|h|d[ií]as?|days?|semanas?|weeks?|mes(?:es)?|months?)$/.exec(s);
  if (nat) {
    const n = Number(nat[1]); const u = nat[2];
    if (/^min/.test(u)) return resolveWhen(`+${n}m`, c, now);
    if (/^(hora|hour|h$)/.test(u)) return resolveWhen(`+${n}h`, c, now);
    if (/^(d[ií]a|day)/.test(u)) return resolveWhen(`+${n}d`, c, now);
    if (/^(semana|week)/.test(u)) return resolveWhen(`+${n}w`, c, now);
    return resolveWhen(`+${n}M`, c, now);
  }

  // "<weekday|mañana|tomorrow> [a las] HH:MM"
  const wdm = /^(?:el\s+)?([a-záéíóúñ]+)(?:\s+(?:a las|at))?(?:\s+(\d{1,2})(?::(\d{2}))?)?$/.exec(s);
  if (wdm) {
    const word = wdm[1];
    const time = wdm[2] ? `${wdm[2]}:${wdm[3] || "00"}` : null;
    if (word in WEEKDAYS) return nextWeekday(now, WEEKDAYS[word], time || c.morningTime);
    if (word === "mañana" || word === "manana" || word === "tomorrow") return at(addDays(now, 1), time || c.morningTime);
    if (word === "hoy" || word === "today") { if (time) { const d = at(now, time); return d > now ? d : null; } }
  }

  // ISO / datetime-local
  const iso = Date.parse(String(expr).trim());
  if (!Number.isNaN(iso)) return new Date(iso);
  return null;
}

// English source labels; translated with t() when shown.
export const PRESET_LABELS = {
  later: "Later", tonight: "This evening", evening: "This evening", tomorrow: "Tomorrow", workday: "Next workday",
  weekend: "This weekend", nextweek: "Next week"
};

const REL_LABELS = {
  m: "In {n} min", min: "In {n} min", h: "In {n} h", d: "In {n} days", w: "In {n} weeks", mo: "In {n} months", M: "In {n} months"
};
const REL_LABELS_ONE = { d: "In 1 day", w: "In 1 week", mo: "In 1 month", M: "In 1 month" };

export function presetLabel(p) {
  if (PRESET_LABELS[p]) return t(PRESET_LABELS[p]);
  const rel = /^\+(\d+)\s*(m|min|h|d|w|mo|M)$/.exec(p);
  if (rel) {
    const n = Number(rel[1]);
    const unit = rel[2];
    if (n === 1 && REL_LABELS_ONE[unit]) return t(REL_LABELS_ONE[unit]);
    return t(REL_LABELS[unit], { n });
  }
  return p;
}

export function formatWhen(date, loc = locale()) {
  const d = new Date(date);
  return d.toLocaleString(loc, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Parse "Name <a@b.c>" or "a@b.c" */
export function parseAddress(str = "") {
  const s = String(str).trim();
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(s);
  if (m) return { name: m[1].trim(), email: m[2].trim().toLowerCase() };
  const e = /([^\s<>"',;]+@[^\s<>"',;]+)/.exec(s);
  return { name: "", email: e ? e[1].toLowerCase() : s.toLowerCase() };
}

export function domainOf(email = "") { const i = email.lastIndexOf("@"); return i >= 0 ? email.slice(i + 1).toLowerCase() : ""; }

export function firstName(name = "", email = "") {
  const n = String(name || "").trim();
  if (n) {
    if (n.includes(",")) return n.split(",")[1].trim().split(/\s+/)[0] || n;
    return n.split(/\s+/)[0];
  }
  const local = email.split("@")[0] || "";
  if (/^(info|hello|hola|contact|support|admin|team|no-?reply|sales|ventas)$/i.test(local)) return "";
  const part = local.split(/[._-]/)[0];
  return part ? part.charAt(0).toUpperCase() + part.slice(1) : "";
}

/** Match an email against a pattern list ("a@b.c", "*@b.c", "b.c", "@b.c"). */
export function matchesAddressList(email, patterns = []) {
  const e = String(email || "").toLowerCase();
  const d = domainOf(e);
  return patterns.some((raw) => {
    const p = String(raw).trim().toLowerCase();
    if (!p) return false;
    if (p.startsWith("*@")) return d === p.slice(2) || d.endsWith("." + p.slice(2));
    if (p.startsWith("@")) return d === p.slice(1);
    if (!p.includes("@")) return d === p || d.endsWith("." + p);
    return e === p;
  });
}

export function normalizeSubject(s = "") {
  let out = String(s).trim();
  const re = /^(re|fwd?|rv|res|aw|wg|sv|vs|tr|r|i|enc)\s*(\[\d+\])?\s*:\s*/i;
  while (re.test(out)) out = out.replace(re, "");
  return out.replace(/\s+/g, " ").trim().toLowerCase();
}

export function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function textToHtml(text = "") {
  return String(text).split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
}

export function htmlToText(html = "") {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Split a compose HTML body into { head, editable, tail } where `tail` is the
 * signature/quote that should be preserved untouched.
 */
export function splitComposeHtml(html = "") {
  const bodyOpen = /<body[^>]*>/i.exec(html);
  const start = bodyOpen ? bodyOpen.index + bodyOpen[0].length : 0;
  const bodyClose = html.search(/<\/body>/i);
  const end = bodyClose >= 0 ? bodyClose : html.length;
  const inner = html.slice(start, end);
  const markers = [
    /<div[^>]*class="moz-signature"/i, /<pre[^>]*class="moz-signature"/i, /<div[^>]*class="moz-cite-prefix"/i,
    /<blockquote[^>]*type="cite"/i, /<div[^>]*class="moz-forward-container"/i, /<div[^>]*id="?tl-quote/i
  ];
  let cut = inner.length;
  for (const m of markers) { const i = inner.search(m); if (i >= 0 && i < cut) cut = i; }
  return { head: html.slice(0, start), editable: inner.slice(0, cut), tail: inner.slice(cut) + html.slice(end) };
}

export function splitComposePlain(text = "") {
  const lines = String(text).split("\n");
  let cut = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l === "-- " || /^>/.test(l) || /^-{3,}\s*(Original Message|Mensaje original|Forwarded|Reenviado)/i.test(l) || /^(On|El) .+(wrote|escribió):\s*$/.test(l)) { cut = i; break; }
  }
  return { editable: lines.slice(0, cut).join("\n"), tail: lines.slice(cut).join("\n") };
}

export function fuzzyScore(query, text) {
  const q = query.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const t = text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  if (!q) return 1;
  if (t.startsWith(q)) return 100 - t.length * 0.01;
  const idx = t.indexOf(q);
  if (idx >= 0) return 80 - idx;
  let ti = 0, score = 0, streak = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found < 0) return 0;
    streak = found === ti ? streak + 1 : 0;
    score += 1 + streak * 2;
    ti = found + 1;
  }
  return Math.min(60, score);
}

export function fillTemplate(tpl, vars) {
  return String(tpl).replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
}

export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
