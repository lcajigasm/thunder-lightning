// Tiny gettext-style i18n. Source strings are written in English in the code; other languages
// are dictionaries keyed by the exact English string (see ./i18n/<lang>.js). Missing keys fall
// back to English. Only the dictionary of the language in use is loaded.

// Dictionaries are loaded on demand so each page parses one language, not all of them.
const LOADERS = {
  es: () => import("./i18n/es.js"),
  fr: () => import("./i18n/fr.js"),
  de: () => import("./i18n/de.js"),
  it: () => import("./i18n/it.js"),
  pt: () => import("./i18n/pt.js"),
  nl: () => import("./i18n/nl.js"),
  pl: () => import("./i18n/pl.js"),
  ru: () => import("./i18n/ru.js"),
  ja: () => import("./i18n/ja.js"),
  zh: () => import("./i18n/zh.js")
};
export const LANGUAGES = ["en", ...Object.keys(LOADERS)];
const LOCALES = {
  en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT", pt: "pt-BR", nl: "nl-NL", pl: "pl-PL",
  ru: "ru-RU", ja: "ja-JP", zh: "zh-CN"
};

const DICTS = {};
let lang = "en";

function uiLanguage() {
  try { return globalThis.messenger?.i18n?.getUILanguage?.() || globalThis.navigator?.language || "en"; }
  catch { return "en"; }
}

function detect(pref = "auto") {
  const code = (pref && pref !== "auto" ? pref : uiLanguage()).toLowerCase().split(/[-_]/)[0];
  return LANGUAGES.includes(code) ? code : "en";
}

/** Load a language's dictionary (no-op for English or when already loaded). */
export async function loadLanguage(code) {
  if (code === "en" || DICTS[code] || !LOADERS[code]) return DICTS[code] || null;
  try { DICTS[code] = (await LOADERS[code]()).default; }
  catch (e) { console.warn("i18n: cannot load", code, e); DICTS[code] = {}; }
  return DICTS[code];
}

/**
 * pref: "auto" or a language code. Switching is immediate for a dictionary that is already
 * loaded; otherwise strings stay in English until setLanguageAsync()/initI18n() finishes.
 */
export function setLanguage(pref) { lang = detect(pref); if (!DICTS[lang]) loadLanguage(lang); return lang; }
export async function setLanguageAsync(pref) { const code = detect(pref); await loadLanguage(code); lang = code; return lang; }
export function getLanguage() { return lang; }
/** BCP-47 locale for Intl date/number formatting. */
export function locale() { return LOCALES[lang] || "en-US"; }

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
    return await setLanguageAsync(stored["general.language"] || "auto");
  } catch { return setLanguageAsync("auto"); }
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
