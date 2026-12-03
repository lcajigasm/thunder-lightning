#!/usr/bin/env node
// Collects every user-visible English source string of the add-on: t("…") literals, settings
// schema labels/help/options/sections, and static HTML text. Used by tests/i18n-coverage.test.js;
// run it directly to list the strings a dictionary is missing:
//   node scripts/i18n-keys.mjs              -> all keys as JSON
//   node scripts/i18n-keys.mjs --missing=fr -> keys extension/modules/i18n/fr.js lacks
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { pathToFileURL } from "node:url";
import { SCHEMA } from "../extension/modules/settings-schema.js";

const ROOT = new URL("../extension/", import.meta.url).pathname;
const SKIP = new Set(["vendor", "i18n", "_locales", "icons"]);
/** Strings that stay the same in every language (names, native language names). */
export const UNTRANSLATED = new Set([
  "English", "Español", "Français", "Deutsch", "Italiano", "Português", "Nederlands", "Polski", "Русский", "日本語", "简体中文",
  "Thunder Lightning", "OK"
]);

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!SKIP.has(name)) files(p, out); }
    else if ([".js", ".html"].includes(extname(p))) out.push(p);
  }
  return out;
}

export function codeKeys() {
  const keys = [];
  const re = /\bt\(\s*(["'])((?:\\.|(?!\1).)*)\1/g;
  for (const f of files(ROOT).filter((f) => f.endsWith(".js"))) {
    for (const m of readFileSync(f, "utf8").matchAll(re)) keys.push(new Function(`return ${m[1]}${m[2]}${m[1]}`)()); // our own source; just unescapes the literal
  }
  return keys;
}

export function schemaKeys() {
  const keys = [];
  for (const sec of SCHEMA) {
    keys.push(sec.title, sec.description);
    for (const f of sec.fields) {
      keys.push(String(f.label || "").replace(/^\s*·\s*/, "").trim(), f.help);
      for (const [, label] of f.options || []) keys.push(label);
    }
  }
  return keys;
}

export function htmlKeys() {
  const keys = [];
  for (const f of files(join(ROOT, "ui")).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<kbd[^>]*>[\s\S]*?<\/kbd>|<code[^>]*>[\s\S]*?<\/code>/g, "");
    for (const m of html.matchAll(/>([^<>]+)</g)) {
      const s = m[1].trim();
      if (/[A-Za-z]{2}/.test(s) && !/^[\s\W\d]*$/.test(s)) keys.push(s);
    }
    for (const m of html.matchAll(/\s(?:placeholder|title|aria-label)="([^"]+)"/g)) keys.push(m[1].trim());
  }
  return keys.filter((k) => !/^[^\p{L}]*$/u.test(k));
}

export function allKeys() {
  return [...new Set([...codeKeys(), ...schemaKeys(), ...htmlKeys()])].filter((k) => k && !UNTRANSLATED.has(k)).sort();
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const lang = (process.argv.find((a) => a.startsWith("--missing=")) || "").split("=")[1];
  let keys = allKeys();
  if (lang) {
    const dict = (await import(`../extension/modules/i18n/${lang}.js`).catch(() => ({ default: {} }))).default;
    keys = keys.filter((k) => !(k in dict));
  }
  console.log(JSON.stringify(keys, null, 1));
}
