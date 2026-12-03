import { DEFAULTS, flattenSchema } from "./settings-schema.js";
import { getLanguage } from "./i18n.js";

// Localized values for user-visible data defaults (folder/tag names, sample snippets…), one
// file per language. Loaded only on first install. (Static paths: AMO's linter rejects dynamic imports.)
const LOCALE_DEFAULTS = {
  es: () => import("./i18n/es-defaults.js"), fr: () => import("./i18n/fr-defaults.js"),
  de: () => import("./i18n/de-defaults.js"), it: () => import("./i18n/it-defaults.js"),
  pt: () => import("./i18n/pt-defaults.js"), nl: () => import("./i18n/nl-defaults.js"),
  pl: () => import("./i18n/pl-defaults.js"), ru: () => import("./i18n/ru-defaults.js"),
  ja: () => import("./i18n/ja-defaults.js"), zh: () => import("./i18n/zh-defaults.js")
};
async function localeDefaults(lang) {
  try { return LOCALE_DEFAULTS[lang] ? (await LOCALE_DEFAULTS[lang]()).default : null; } catch { return null; }
}

const STORAGE_KEY = "settings";
let cache = null;

function coerce(field, value) {
  if (value === undefined || value === null) return field.default;
  switch (field.type) {
    case "bool": return Boolean(value);
    case "number": {
      const n = Number(value);
      if (!Number.isFinite(n)) return field.default;
      let v = n;
      if (field.min !== undefined) v = Math.max(field.min, v);
      if (field.max !== undefined) v = Math.min(field.max, v);
      return v;
    }
    case "list": {
      if (Array.isArray(value)) return value.map(String).map((s) => s.trim()).filter(Boolean);
      return String(value).split("\n").map((s) => s.trim()).filter(Boolean);
    }
    case "json": {
      if (typeof value === "string") {
        try { return JSON.parse(value); } catch { return field.default; }
      }
      return value;
    }
    case "select": {
      const allowed = (field.options || []).map(([v]) => v);
      return allowed.includes(String(value)) ? String(value) : field.default;
    }
    default: return String(value);
  }
}

const FIELDS = Object.fromEntries(flattenSchema().map((f) => [f.key, f]));

export function normalize(raw = {}) {
  const out = {};
  for (const [key, field] of Object.entries(FIELDS)) out[key] = coerce(field, raw[key]);
  return out;
}

export async function getSettings() {
  if (cache) return cache;
  const stored = (await messenger.storage.local.get(STORAGE_KEY))[STORAGE_KEY] || {};
  cache = normalize({ ...DEFAULTS, ...stored });
  return cache;
}

export async function setSettings(partial) {
  const current = await getSettings();
  const next = normalize({ ...current, ...partial });
  // Store only values that differ from defaults so future default changes propagate.
  const diff = {};
  for (const [k, v] of Object.entries(next)) {
    if (JSON.stringify(v) !== JSON.stringify(DEFAULTS[k])) diff[k] = v;
  }
  await messenger.storage.local.set({ [STORAGE_KEY]: diff });
  cache = next;
  return next;
}

export async function resetSettings(keys = null) {
  const current = await getSettings();
  const next = { ...current };
  for (const k of keys || Object.keys(DEFAULTS)) next[k] = DEFAULTS[k];
  return setSettings(next);
}

/**
 * On first install, store the localized data defaults for the current language, only for keys the
 * user has not stored yet. Returns the values applied.
 */
export async function applyLocaleDefaults(lang = getLanguage(), values) {
  values ??= await localeDefaults(lang);
  if (!values) return {};
  const stored = (await messenger.storage.local.get(STORAGE_KEY))[STORAGE_KEY] || {};
  const patch = {};
  for (const [k, v] of Object.entries(values)) if (k in FIELDS && !(k in stored)) patch[k] = v;
  if (Object.keys(patch).length) await setSettings(patch);
  return patch;
}

export function invalidateSettingsCache() { cache = null; }

if (typeof messenger !== "undefined" && messenger.storage?.onChanged) {
  messenger.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY]) cache = null;
  });
}
