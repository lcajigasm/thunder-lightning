// Thunderbird's own preferences, through the tlPrefs experiment (extension/experiments/tlPrefs).
// Only the prefs in the catalog can be read or written; values are validated against it first.
import { TB_PREFS, coerceTbPref } from "./tbprefs-catalog.js";

const api = () => globalThis.messenger?.tlPrefs;

/** False when the experiment isn't loaded (e.g. tests or a browser preview without the mock). */
export function tbPrefsAvailable() {
  return Boolean(api()?.get);
}

function requireApi() {
  if (!tbPrefsAvailable()) throw new Error("Thunderbird settings can't be changed from this environment.");
  return api();
}

/** name -> { value, defaultValue, hasUserValue, exists, locked } for the given (or all) catalog prefs. */
export async function getTbPrefs(names = Object.keys(TB_PREFS)) {
  const known = names.filter((n) => n in TB_PREFS);
  if (!known.length) return {};
  const list = await requireApi().get(known);
  return Object.fromEntries(list.map((p) => [p.name, p]));
}

/** Validate a { name: value } map against the catalog. Unknown or invalid entries are dropped. */
export function validateTbValues(values = {}) {
  const out = {};
  for (const [name, raw] of Object.entries(values)) {
    const v = coerceTbPref(name, raw);
    if (v !== undefined) out[name] = v;
  }
  return out;
}

export async function setTbPrefs(values) {
  const clean = validateTbValues(values);
  if (!Object.keys(clean).length) return {};
  const list = await requireApi().set(clean);
  return Object.fromEntries(list.map((p) => [p.name, p]));
}

export async function resetTbPrefs(names = Object.keys(TB_PREFS)) {
  const known = names.filter((n) => n in TB_PREFS);
  if (!known.length) return {};
  const list = await requireApi().reset(known);
  return Object.fromEntries(list.map((p) => [p.name, p]));
}
