// Every user-visible English string must have a Spanish translation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { SCHEMA } from "../extension/modules/settings-schema.js";
import ES from "../extension/modules/i18n/es.js";
import ES_DEFAULTS from "../extension/modules/i18n/es-defaults.js";

const ROOT = new URL("../extension/", import.meta.url).pathname;
const SKIP = new Set(["vendor", "i18n", "_locales", "icons"]);
const UNTRANSLATED = new Set(["English", "Español", "Thunder Lightning", "OK"]);

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!SKIP.has(name)) files(p, out); }
    else if ([".js", ".html"].includes(extname(p))) out.push(p);
  }
  return out;
}

const missing = (keys) => [...new Set(keys)].filter((k) => k && !UNTRANSLATED.has(k) && !(k in ES));

test("i18n: every t() literal has a Spanish translation", () => {
  const keys = [];
  const re = /\bt\(\s*(["'])((?:\\.|(?!\1).)*)\1/g;
  for (const f of files(ROOT).filter((f) => f.endsWith(".js"))) {
    for (const m of readFileSync(f, "utf8").matchAll(re)) keys.push(new Function(`return ${m[1]}${m[2]}${m[1]}`)()); // our own source; just unescapes the literal
  }
  assert.ok(keys.length > 200, `only ${keys.length} t() calls found`);
  assert.deepEqual(missing(keys), []);
  assert.equal(readFileSync(join(ROOT, "background.js"), "utf8").match(/\bt\(`[^`]*\$\{/), null, "no template literals with ${} in t()");
});

test("i18n: every schema label, help, option and section has a Spanish translation", () => {
  const keys = [];
  for (const sec of SCHEMA) {
    keys.push(sec.title, sec.description);
    for (const f of sec.fields) {
      keys.push(String(f.label || "").replace(/^\s*·\s*/, "").trim(), f.help);
      for (const [, label] of f.options || []) keys.push(label);
    }
  }
  assert.deepEqual(missing(keys), []);
});

test("i18n: static HTML text has a Spanish translation", () => {
  const keys = [];
  for (const f of files(join(ROOT, "ui")).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<kbd[^>]*>[\s\S]*?<\/kbd>|<code[^>]*>[\s\S]*?<\/code>/g, "");
    for (const m of html.matchAll(/>([^<>]+)</g)) {
      const s = m[1].trim();
      if (/[A-Za-z]{2}/.test(s) && !/^[\s\W\d]*$/.test(s)) keys.push(s);
    }
    for (const m of html.matchAll(/\s(?:placeholder|title|aria-label)="([^"]+)"/g)) keys.push(m[1].trim());
  }
  assert.deepEqual(missing(keys.filter((k) => !/^[^\p{L}]*$/u.test(k))), []);
});

test("i18n: Spanish data defaults only use real settings keys", () => {
  const keys = new Set(SCHEMA.flatMap((s) => s.fields.map((f) => f.key)));
  assert.deepEqual(Object.keys(ES_DEFAULTS).filter((k) => !keys.has(k)), []);
});
