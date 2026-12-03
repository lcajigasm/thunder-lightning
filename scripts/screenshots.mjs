#!/usr/bin/env node
// Regenerates docs/screenshots/*.png from the dev preview (tests/preview) with headless Chrome,
// driven over the DevTools protocol (no extra dependencies; needs Node 22+ and Google Chrome).
//   node scripts/screenshots.mjs [--lang=en|es] [--theme=light|dark] [--only=name,name] [--chrome=/path/to/chrome]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const arg = (name, def) => (process.argv.find((a) => a.startsWith(`--${name}=`)) || "").split("=")[1] || def;
const LANG = arg("lang", "en");
const LOCALES = { en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT", pt: "pt-BR", nl: "nl-NL", pl: "pl-PL", ru: "ru-RU", ja: "ja-JP", zh: "zh-CN" };
const LOCALE = LOCALES[LANG] || "en-US";
// The palette screenshot filters by the word for "Snooze" in the screenshot's language.
const DICT = LANG === "en" ? {} : (await import(`../extension/modules/i18n/${LANG}.js`)).default;
const SEARCH = String(DICT.Snooze || "snooze").toLowerCase().split(/\s+/)[0];
const CHROME = arg("chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "docs", "screenshots");
const PORT = 8766, DEBUG = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  { name: "command-palette", page: "popup", w: 560, h: 445, run: `const q=document.getElementById("q"); q.value=${JSON.stringify(SEARCH)}; q.dispatchEvent(new Event("input",{bubbles:true}));` },
  { name: "options", page: "options", w: 1280, h: 860, run: `document.getElementById("sec-general").scrollIntoView();` },
  { name: "packs", page: "options", w: 1280, h: 860 },
  { name: "ai-labels", page: "options", w: 1280, h: 860, run: `document.getElementById("sec-aiLabels").scrollIntoView();` },
  { name: "thunderbird-settings", page: "options", w: 1280, h: 860, run: `document.getElementById("sec-thunderbird").scrollIntoView();` },
  { name: "compose", page: "compose", w: 560, h: 540 },
  { name: "message-ai-summary", page: "message", w: 600, h: 700, query: "&action=summarize" },
  { name: "dashboard", page: "dashboard", w: 1200, h: 400 },
  { name: "insights", page: "dashboard", w: 1200, h: 900, hash: "#insights" },
  { name: "undo-send", page: "undo", w: 480, h: 125 },
];

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
    else listeners.forEach((l) => l(msg));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = (method) => new Promise((res) => { const l = (m) => { if (m.method === method) { listeners.splice(listeners.indexOf(l), 1); res(m.params); } }; listeners.push(l); });
  return { send, once, close: () => ws.close() };
}

const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
const profile = mkdtempSync(join(tmpdir(), "tl-shots-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--force-color-profile=srgb", "--no-first-run", `--lang=${LOCALE}`, "about:blank"], { stdio: "ignore", env: { ...process.env, LANG: `${LOCALE.replace("-", "_")}.UTF-8` } });

try {
  let version;
  for (let i = 0; i < 50 && !version; i++) { await sleep(200); version = await fetch(`http://127.0.0.1:${DEBUG}/json/version`).then((r) => r.json()).catch(() => null); }
  if (!version) throw new Error("Chrome did not start");
  const target = await fetch(`http://127.0.0.1:${DEBUG}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
  const c = await cdp(target.webSocketDebuggerUrl);
  await c.send("Page.enable");
  await c.send("Runtime.enable");
  await c.send("Emulation.setLocaleOverride", { locale: LOCALE });
  await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: arg("theme", "light") }] });
  // English goes to docs/screenshots/, other languages to docs/screenshots/<lang>/
  const DIR = LANG === "en" ? OUT : join(OUT, LANG);
  mkdirSync(DIR, { recursive: true });
  const only = arg("only", "").split(",").filter(Boolean);
  for (const s of SHOTS.filter((x) => !only.length || only.includes(x.name))) {
    await c.send("Emulation.setDeviceMetricsOverride", { width: s.w, height: s.h, deviceScaleFactor: 2, mobile: false });
    const loaded = c.once("Page.loadEventFired");
    await c.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/tests/preview/index.html?page=${s.page}${LANG === "en" ? "" : `&lang=${LANG}`}&shot=1&n=${s.name}${s.query || ""}${s.hash || ""}` });
    await Promise.race([loaded, sleep(15000)]); // never hang on a missing load event
    await sleep(1500);
    // Native date pickers follow the OS locale, not --lang; show a value instead of the placeholder.
    await c.send("Runtime.evaluate", { expression: `document.querySelectorAll('input[type=datetime-local]').forEach((i) => { i.value = "2026-12-15T09:00"; })` });
    if (s.run) { await c.send("Runtime.evaluate", { expression: s.run, awaitPromise: true }); await sleep(600); }
    const { data } = await c.send("Page.captureScreenshot", { format: "png" });
    const file = join(DIR, `${s.name}.png`);
    writeFileSync(file, Buffer.from(data, "base64"));
    console.log(file);
  }
  c.close();
} finally {
  chrome.kill();
  server.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
