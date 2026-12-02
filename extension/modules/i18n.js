// Tiny gettext-style i18n. Source strings are written in English in the code; other languages
// are dictionaries keyed by the exact English string (see ./i18n/). Missing keys fall back to English.
import ES from "./i18n/es.js";

const DICTS = { es: ES };
export const LANGUAGES = ["en", "es"];
let lang = detect();

function uiLanguage() {
  try { return globalThis.messenger?.i18n?.getUILanguage?.() || globalThis.navigator?.language || "en"; }
  catch { return "en"; }
}

function detect(pref = "auto") {
  const code = (pref && pref !== "auto" ? pref : uiLanguage()).toLowerCase().split(/[-_]/)[0];
  return LANGUAGES.includes(code) ? code : "en";
}

/** pref: "auto" | "en" | "es" */
export function setLanguage(pref) { lang = detect(pref); return lang; }
export function getLanguage() { return lang; }
/** BCP-47 locale for Intl date/number formatting. */
export function locale() { return lang === "es" ? "es-ES" : "en-US"; }

/** Translate an English source string; {name} placeholders are filled from vars. */
export function t(en, vars) {
  let s = (lang !== "en" && DICTS[lang]?.[en]) || en;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));
  return s;
}

/** Read the language preference straight from storage (works in background and UI pages). */
export async function initI18n() {
  try {
    const stored = (await messenger.storage.local.get("settings")).settings || {};
    return setLanguage(stored["general.language"] || "auto");
  } catch { return setLanguage("auto"); }
}

const ATTRS = ["placeholder", "title", "aria-label", "label", "alt"];

/** Translate static text nodes and common attributes of a DOM subtree in place. */
export function translateDom(root = globalThis.document) {
  if (lang === "en" || !root) return;
  const doc = root.ownerDocument || root;
  if (root === doc && doc.title) doc.title = t(doc.title.trim());
  if (doc.documentElement && root === doc) doc.documentElement.lang = lang;
  const walker = doc.createTreeWalker(root.body || root, 4 /* NodeFilter.SHOW_TEXT */);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const raw = n.nodeValue, trimmed = raw.trim();
    if (!trimmed || n.parentNode?.closest?.("script,style,[data-no-i18n]")) continue;
    const tr = t(trimmed);
    if (tr !== trimmed) n.nodeValue = raw.replace(trimmed, tr);
  }
  for (const el of (root.body || root).querySelectorAll("*")) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && v.trim()) { const tr = t(v.trim()); if (tr !== v.trim()) el.setAttribute(a, tr); }
    }
  }
}
