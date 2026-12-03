// Every user-visible English string must have a translation in every supported language.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { SCHEMA } from "../extension/modules/settings-schema.js";
import { LANGUAGES } from "../extension/modules/i18n.js";
import { allKeys, codeKeys, UNTRANSLATED } from "../scripts/i18n-keys.mjs";

const ROOT = new URL("../extension/", import.meta.url).pathname;
const OTHER = LANGUAGES.filter((l) => l !== "en");
const load = async (path) => (await import(path)).default;
const ES = await load("../extension/modules/i18n/es.js");
// Strings looked up dynamically (pack names, preference labels, kinds…) are only known from the
// Spanish dictionary, the reference translation, so every language must cover them too.
const REQUIRED = [...new Set([...allKeys(), ...Object.keys(ES)])].filter((k) => !UNTRANSLATED.has(k));
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("i18n: the interface language list matches the dictionaries", () => {
  const ui = SCHEMA.find((s) => s.id === "general").fields.find((f) => f.key === "general.language").options.map(([v]) => v);
  assert.deepEqual(ui.filter((v) => v !== "auto"), LANGUAGES);
  assert.ok(codeKeys().length > 200, "t() calls found");
  assert.equal(readFileSync(`${ROOT}background.js`, "utf8").match(/\bt\(`[^`]*\$\{/), null, "no template literals with ${} in t()");
});

for (const lang of OTHER) {
  test(`i18n [${lang}]: every string is translated and keeps its {placeholders}`, async () => {
    const dict = await load(`../extension/modules/i18n/${lang}.js`);
    assert.deepEqual(REQUIRED.filter((k) => !(k in dict) || !String(dict[k]).trim()), [], `missing in ${lang}`);
    assert.deepEqual(Object.entries(dict).filter(([k, v]) => placeholders(k).join() !== placeholders(v).join()).map(([k]) => k), [], `placeholders changed in ${lang}`);
  });

  test(`i18n [${lang}]: data defaults use real settings keys and keep snippet variables`, async () => {
    const keys = new Set(SCHEMA.flatMap((s) => s.fields.map((f) => f.key)));
    const defaults = await load(`../extension/modules/i18n/${lang}-defaults.js`);
    assert.deepEqual(Object.keys(defaults).filter((k) => !keys.has(k)), []);
    for (const sn of defaults["snippets.items"] || []) assert.ok(sn.name && sn.trigger && /\{\{/.test(sn.body), `snippet ${sn.name}`);
  });

  test(`i18n [${lang}]: manifest strings (_locales) exist`, () => {
    const file = `${ROOT}_locales/${lang}/messages.json`;
    assert.ok(existsSync(file), file);
    const en = JSON.parse(readFileSync(`${ROOT}_locales/en/messages.json`, "utf8"));
    const tr = JSON.parse(readFileSync(file, "utf8"));
    assert.deepEqual(Object.keys(en).filter((k) => !tr[k]?.message), []);
  });
}
