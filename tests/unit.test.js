import { test } from "node:test";
import assert from "node:assert/strict";
import {
  resolveWhen, parseAddress, firstName, matchesAddressList, normalizeSubject, splitComposeHtml, splitComposePlain,
  htmlToText, fuzzyScore, addBusinessDays, presetLabel
} from "../extension/modules/util.js";
import { classify } from "../extension/modules/classifier.js";
import { parseListUnsubscribe, parseMailto, detectTrackers } from "../extension/modules/detect.js";
import { expandSnippet, askFields, splitSubject } from "../extension/modules/snippets-core.js";
import { SCHEMA, DEFAULTS, flattenSchema } from "../extension/modules/settings-schema.js";
import { t, setLanguage, getLanguage, locale, loadLanguage } from "../extension/modules/i18n.js";
import ES_DEFAULTS from "../extension/modules/i18n/es-defaults.js";
import { createMessenger } from "./mock-messenger.js";

await loadLanguage("es"); // dictionaries load on demand; preload the one these tests switch to
setLanguage("en"); // deterministic regardless of the machine's locale

// Wednesday 2 Dec 2026, 15:00 local
const NOW = new Date(2026, 11, 2, 15, 0, 0);
const cfg = { morningTime: "08:00", workdayStart: "09:00", eveningTime: "18:00", weekendDay: 6, weekStartDay: 1, laterHours: 3 };
const ymdh = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()];

test("resolveWhen presets", () => {
  assert.deepEqual(ymdh(resolveWhen("later", cfg, NOW)), [2026, 12, 2, 18, 0]);
  assert.deepEqual(ymdh(resolveWhen("tonight", cfg, NOW)), [2026, 12, 2, 18, 0]);
  assert.deepEqual(ymdh(resolveWhen("tomorrow", cfg, NOW)), [2026, 12, 3, 8, 0]);
  assert.deepEqual(ymdh(resolveWhen("weekend", cfg, NOW)), [2026, 12, 5, 8, 0]);
  assert.deepEqual(ymdh(resolveWhen("nextweek", cfg, NOW)), [2026, 12, 7, 9, 0]);
  assert.deepEqual(ymdh(resolveWhen("workday", cfg, NOW)), [2026, 12, 3, 9, 0]);
  assert.deepEqual(ymdh(resolveWhen("+2h", cfg, NOW)), [2026, 12, 2, 17, 0]);
  assert.deepEqual(ymdh(resolveWhen("+30m", cfg, NOW)), [2026, 12, 2, 15, 30]);
  assert.deepEqual(ymdh(resolveWhen("+3d", cfg, NOW)), [2026, 12, 5, 8, 0]);
  assert.deepEqual(ymdh(resolveWhen("+1w", cfg, NOW)), [2026, 12, 9, 8, 0]);
  assert.deepEqual(ymdh(resolveWhen("+1M", cfg, NOW)), [2027, 1, 2, 8, 0]);
});

test("resolveWhen natural language", () => {
  assert.deepEqual(ymdh(resolveWhen("mañana 9:30", cfg, NOW)), [2026, 12, 3, 9, 30]);
  assert.deepEqual(ymdh(resolveWhen("lunes", cfg, NOW)), [2026, 12, 7, 8, 0]);
  assert.deepEqual(ymdh(resolveWhen("viernes a las 17", cfg, NOW)), [2026, 12, 4, 17, 0]);
  assert.deepEqual(ymdh(resolveWhen("en 2 horas", cfg, NOW)), [2026, 12, 2, 17, 0]);
  assert.deepEqual(ymdh(resolveWhen("in 3 days", cfg, NOW)), [2026, 12, 5, 8, 0]);
  assert.deepEqual(ymdh(resolveWhen("10:00", cfg, NOW)), [2026, 12, 3, 10, 0]);
  assert.deepEqual(ymdh(resolveWhen("16:45", cfg, NOW)), [2026, 12, 2, 16, 45]);
  assert.deepEqual(ymdh(resolveWhen("miércoles", cfg, NOW)), [2026, 12, 9, 8, 0]);
  assert.equal(resolveWhen("blah blah", cfg, NOW), null);
  assert.equal(resolveWhen("", cfg, NOW), null);
});

test("skipWeekends moves day presets to Monday", () => {
  const fri = new Date(2026, 11, 4, 12, 0);
  assert.deepEqual(ymdh(resolveWhen("tomorrow", { ...cfg, skipWeekends: true }, fri)), [2026, 12, 7, 8, 0]);
  assert.deepEqual(ymdh(addBusinessDays(fri, 1)), [2026, 12, 7, 12, 0]);
});

test("addresses", () => {
  assert.deepEqual(parseAddress('"Ana Pérez" <Ana@Example.com>'), { name: "Ana Pérez", email: "ana@example.com" });
  assert.deepEqual(parseAddress("bob@x.org"), { name: "", email: "bob@x.org" });
  assert.equal(firstName("Ana Pérez"), "Ana");
  assert.equal(firstName("Pérez, Ana"), "Ana");
  assert.equal(firstName("", "carlos.ruiz@x.com"), "Carlos");
  assert.equal(firstName("", "info@x.com"), "");
  assert.ok(matchesAddressList("a@sub.acme.com", ["*@acme.com"]));
  assert.ok(matchesAddressList("a@acme.com", ["acme.com"]));
  assert.ok(matchesAddressList("a@acme.com", ["a@acme.com"]));
  assert.ok(!matchesAddressList("a@notacme.com", ["acme.com"]));
});

test("normalizeSubject strips reply prefixes", () => {
  assert.equal(normalizeSubject("RE: Fwd: RV:  Presupuesto 2027"), "presupuesto 2027");
  assert.equal(normalizeSubject("Re[2]: AW: Hola"), "hola");
});

test("compose body splitting keeps quote and signature", () => {
  const html = '<html><body><p>Hola</p><div class="moz-signature">-- Firma</div><blockquote type="cite">old</blockquote></body></html>';
  const { head, editable, tail } = splitComposeHtml(html);
  assert.equal(editable, "<p>Hola</p>");
  assert.ok(tail.startsWith('<div class="moz-signature">'));
  assert.equal(head + editable + tail, html);
  const plain = splitComposePlain("Hola\nqué tal\n\nEl lun, Ana escribió:\n> algo");
  assert.equal(plain.editable, "Hola\nqué tal\n");
  assert.ok(plain.tail.startsWith("El lun"));
  assert.equal(htmlToText("<p>a&amp;b</p><ul><li>x</li></ul>"), "a&b\n- x");
});

test("fuzzy and labels", () => {
  assert.ok(fuzzyScore("pos", "Posponer: Mañana") > fuzzyScore("pos", "Ir a carpeta"));
  assert.ok(fuzzyScore("psp", "Posponer") > 0);
  assert.equal(fuzzyScore("xyz", "Posponer"), 0);
  assert.equal(presetLabel("tomorrow"), "Tomorrow");
  assert.equal(presetLabel("+2h"), "In 2 h");
  assert.equal(presetLabel("+1w"), "In 1 week");
  assert.equal(presetLabel("+3d"), "In 3 days");
  assert.equal(presetLabel("lunes 10:00"), "lunes 10:00");
  setLanguage("es");
  try {
    assert.equal(presetLabel("tomorrow"), "Mañana");
    assert.equal(presetLabel("+2h"), "En 2 h");
    assert.equal(presetLabel("+1M"), "En 1 mes");
    assert.equal(presetLabel("+3d"), "En 3 días");
  } finally { setLanguage("en"); }
});

// ---------- classifier ----------
const S = { ...DEFAULTS };
const msg = (over = {}) => ({ fromName: "Ana", fromEmail: "ana@cliente.com", to: ["me@x.com"], subject: "Propuesta", headers: {}, toMe: true, ...over });

test("classifier: categories", () => {
  assert.equal(classify(msg(), S), "important");
  assert.equal(classify(msg({ headers: { "list-unsubscribe": "<https://x/u>" } }), S), "newsletters");
  assert.equal(classify(msg({ fromEmail: "noreply@github.com", fromName: "GitHub" }), S), "notifications");
  assert.equal(classify(msg({ fromEmail: "pedidos@tienda.com", subject: "Tu pedido ha sido enviado", headers: { "list-id": "x" } }), S), "receipts");
  assert.equal(classify(msg({ headers: { "content-type": "text/calendar; method=REQUEST" } }), S), "calendar");
  assert.equal(classify(msg({ fromEmail: "x@y.com", headers: { precedence: "bulk" } }), S), "notifications");
});

test("classifier: VIP, disabled categories, custom rules, order", () => {
  const vip = { ...S, "split.vipSenders": ["*@bigboss.com"] };
  assert.equal(classify(msg({ fromEmail: "ceo@bigboss.com", headers: { "list-id": "x" } }), vip), "important");
  const noNews = { ...S, "split.cat.newsletters.enabled": false };
  assert.equal(classify(msg({ headers: { "list-id": "x" } }), noNews), null);
  const custom = { ...S, "split.customCategories": [{ key: "tl_dev", name: "Dev", enabled: true, match: "any", rules: [{ field: "header:x-github-reason", op: "exists" }] }] };
  assert.equal(classify(msg({ fromEmail: "notifications@github.com", headers: { "x-github-reason": "mention" } }), custom), "tl_dev");
  const requireToMe = { ...S, "split.cat.important.requireToMe": true };
  assert.equal(classify(msg({ toMe: false }), requireToMe), null);
  const order = { ...S, "split.order": ["newsletters", "receipts"] };
  assert.equal(classify(msg({ subject: "Factura", headers: { "list-id": "x" } }), order), "newsletters");
});

// ---------- detectors ----------
test("List-Unsubscribe parsing", () => {
  const r = parseListUnsubscribe("<mailto:u@list.com?subject=bye>, <https://list.com/u?id=1>", "List-Unsubscribe=One-Click");
  assert.equal(r.https, "https://list.com/u?id=1");
  assert.equal(r.mailto, "mailto:u@list.com?subject=bye");
  assert.equal(r.oneClick, true);
  assert.equal(parseListUnsubscribe("<http://x.com/u>").oneClick, false);
  assert.equal(parseListUnsubscribe("").any, false);
  assert.deepEqual(parseMailto("mailto:u@list.com?subject=bye"), { to: "u@list.com", subject: "bye", body: "unsubscribe" });
});

test("tracker detection", () => {
  const html = `
    <img src="https://tienda.com/logo.png" width="200" height="50">
    <img src="https://t.sendgrid.net/wf/open?upn=abc" width="1" height="1">
    <img src="https://mailtrack.io/trace/mail/abc.png">
    <img src="https://cdn.x.com/a.gif" style="display:none">
    <a href="https://shop.com/p?utm_source=news&utm_medium=email">x</a>
    <a href="https://click.list-manage.com/track/click?u=1">y</a>
    <a href="https://normal.com/page">z</a>`;
  const r = detectTrackers(html, { domains: DEFAULTS["tracking.domains"], params: DEFAULTS["tracking.params"] });
  assert.equal(r.pixels.length, 3);
  assert.equal(r.links.length, 2);
  assert.ok(r.services.includes("sendgrid.net"));
  assert.equal(detectTrackers(html, { domains: [], params: [], detectLinks: false }).links.length, 0);
});

// ---------- snippets ----------
test("snippet expansion", () => {
  const out = expandSnippet("Hola {{to.firstName}}, te llamo el {{date+1d}} ({{ask:Hora|10:00}}). {{me.firstName}} — {{unknown}}", {
    to: { name: "Ana Pérez", email: "ana@x.com" }, me: { name: "Luis Gómez" }, now: new Date(2026, 11, 2), dateFormat: "iso", answers: {}
  });
  assert.equal(out, "Hola Ana, te llamo el 2026-12-03 (10:00). Luis — {{unknown}}");
  assert.equal(expandSnippet("Hola {{to.firstName}},", { to: { name: "", email: "info@x.com" } }), "Hola,");
  assert.deepEqual(askFields("{{ask:A|1}} {{ask:B}} {{ask:A}}"), [{ label: "A", def: "1" }, { label: "B", def: "" }]);
  assert.deepEqual(splitSubject("Asunto: Hola\n\nCuerpo"), { subject: "Hola", body: "Cuerpo" });
});

// ---------- settings schema ----------
test("schema integrity: unique keys, valid defaults, enabledBy targets exist", () => {
  const fields = flattenSchema(SCHEMA);
  const keys = fields.map((f) => f.key);
  assert.equal(new Set(keys).size, keys.length, "duplicate keys");
  const types = new Set(["bool", "number", "text", "password", "textarea", "select", "time", "list", "json", "color"]);
  for (const f of fields) {
    assert.ok(types.has(f.type), `${f.key} bad type`);
    assert.ok(f.label, `${f.key} missing label`);
    if (f.enabledBy) assert.ok(keys.includes(f.enabledBy), `${f.key} enabledBy ${f.enabledBy} missing`);
    if (f.type === "select") assert.ok(f.options.some(([v]) => v === f.default), `${f.key} default not in options`);
    if (f.type === "number") assert.ok(f.default >= f.min && f.default <= f.max, `${f.key} default out of range`);
    if (f.type === "bool") assert.equal(typeof f.default, "boolean");
    if (f.type === "list") assert.ok(Array.isArray(f.default));
    if (f.type === "time") assert.match(f.default, /^\d{2}:\d{2}$/);
    if (f.type === "color") assert.match(f.default, /^#[0-9a-f]{6}$/i);
  }
  // Every feature section has a master switch.
  for (const id of ["palette", "snooze", "sendLater", "undoSend", "followUp", "split", "screener", "unsubscribe", "tracking", "ai", "snippets"]) {
    assert.ok(keys.includes(`${id}.enabled`), `${id} has no master switch`);
  }
});

// ---------- i18n ----------
test("i18n: t() with and without vars, in English and Spanish", () => {
  setLanguage("en");
  try {
    assert.equal(getLanguage(), "en");
    assert.equal(locale(), "en-US");
    assert.equal(t("Invalid date"), "Invalid date");
    assert.equal(t("In {n} days", { n: 3 }), "In 3 days");
    setLanguage("es");
    assert.equal(getLanguage(), "es");
    assert.equal(locale(), "es-ES");
    assert.equal(t("Invalid date"), "Fecha no válida");
    assert.equal(t("In {n} days", { n: 3 }), "En 3 días");
    assert.equal(t("Model not found: {model}", { model: "x" }), "Modelo no encontrado: x");
    assert.equal(t("In {n} days"), "En {n} días", "placeholders kept when no vars");
    assert.equal(t("In {n} days", {}), "En {n} días", "unknown vars left as-is");
  } finally { setLanguage("en"); }
});

test("i18n: unknown keys fall back to English", () => {
  setLanguage("es");
  try {
    assert.equal(t("This string is not in any dictionary"), "This string is not in any dictionary");
    assert.equal(t("Hello {name}", { name: "Ana" }), "Hello Ana");
  } finally { setLanguage("en"); }
  assert.equal(setLanguage("tlh"), "en", "unsupported languages fall back to English");
});

test("i18n: setLanguage('auto') follows messenger.i18n.getUILanguage()", () => {
  const prev = globalThis.messenger;
  try {
    globalThis.messenger = createMessenger({ uiLanguage: "es-ES" });
    assert.equal(setLanguage("auto"), "es");
    globalThis.messenger.i18n._uiLanguage = "en-GB";
    assert.equal(setLanguage("auto"), "en");
    globalThis.messenger.i18n._uiLanguage = "de-AT";
    assert.equal(setLanguage("auto"), "de");
    globalThis.messenger.i18n._uiLanguage = "tlh";
    assert.equal(setLanguage("auto"), "en");
    globalThis.messenger.i18n._uiLanguage = "es";
    assert.equal(setLanguage("en"), "en", "explicit preference wins over the UI language");
  } finally { globalThis.messenger = prev; setLanguage("en"); }
});

test("i18n: initI18n reads general.language from storage", async () => {
  const prev = globalThis.messenger;
  const { initI18n } = await import("../extension/modules/i18n.js");
  try {
    globalThis.messenger = createMessenger({ uiLanguage: "en" });
    await globalThis.messenger.storage.local.set({ settings: { "general.language": "es" } });
    assert.equal(await initI18n(), "es");
    await globalThis.messenger.storage.local.set({ settings: {} });
    assert.equal(await initI18n(), "en");
  } finally { globalThis.messenger = prev; setLanguage("en"); }
});

test("i18n: Spanish data defaults are applied on install only for a Spanish UI", async () => {
  const prev = globalThis.messenger;
  const { applyLocaleDefaults, getSettings, invalidateSettingsCache } = await import("../extension/modules/settings.js");
  try {
    // Spanish UI: every Spanish default is applied, but values the user already stored are kept.
    globalThis.messenger = createMessenger({ uiLanguage: "es" });
    setLanguage("auto");
    invalidateSettingsCache();
    await messenger.storage.local.set({ settings: { "snooze.folderName": "Mine" } });
    const sample = { "snooze.folderName": "Pospuestos", "snooze.tagName": "Pospuesto", "not.a.setting": "x" };
    const applied = await applyLocaleDefaults(getLanguage(), sample);
    assert.deepEqual(applied, { "snooze.tagName": "Pospuesto" });
    let s = await getSettings();
    assert.equal(s["snooze.folderName"], "Mine");
    assert.equal(s["snooze.tagName"], "Pospuesto");

    // Default dictionary (i18n/es-defaults.js) on a fresh Spanish install.
    globalThis.messenger = createMessenger({ uiLanguage: "es" });
    setLanguage("auto");
    invalidateSettingsCache();
    await applyLocaleDefaults();
    s = await getSettings();
    for (const [k, v] of Object.entries(ES_DEFAULTS)) if (k in DEFAULTS) assert.deepEqual(s[k], v, k);

    // English UI: nothing applied, defaults untouched.
    globalThis.messenger = createMessenger({ uiLanguage: "en" });
    setLanguage("auto");
    invalidateSettingsCache();
    assert.deepEqual(await applyLocaleDefaults(), {});
    assert.equal((await messenger.storage.local.get("settings")).settings, undefined);
    s = await getSettings();
    for (const k of Object.keys(ES_DEFAULTS)) if (k in DEFAULTS) assert.deepEqual(s[k], DEFAULTS[k], k);
  } finally { globalThis.messenger = prev; setLanguage("en"); invalidateSettingsCache(); }
});

test("i18n: snippet dates fall back to the UI locale when snippets.locale is empty", () => {
  const ctx = { now: new Date(2026, 11, 2), dateFormat: "long", locale: "" };
  setLanguage("es");
  try { assert.equal(expandSnippet("{{date}}", ctx), new Date(2026, 11, 2).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })); }
  finally { setLanguage("en"); }
  assert.equal(expandSnippet("{{date}}", ctx), new Date(2026, 11, 2).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }));
});

// ---------------------------------------------------------------- Thunderbird settings and packs
import { readFileSync } from "node:fs";
import { flattenTbPrefs, TB_PREFS, coerceTbPref } from "../extension/modules/tbprefs-catalog.js";
import { PACKS, packProblems } from "../extension/modules/packs.js";
import { TB_PREF_DEFAULTS } from "./mock-messenger.js";

test("tbprefs: catalog and the experiment's allowlist list exactly the same prefs and types", () => {
  const src = readFileSync(new URL("../extension/experiments/tlPrefs/implementation.js", import.meta.url), "utf8");
  const block = /\/\* ALLOWED-BEGIN \*\/\s*const ALLOWED = (\{[\s\S]*?\});\s*\/\* ALLOWED-END \*\//.exec(src);
  assert.ok(block, "ALLOWED block found");
  const allowed = JSON.parse(block[1]);
  const catalog = Object.fromEntries(flattenTbPrefs().map((p) => [p.name, p.type]));
  assert.deepEqual(allowed, catalog);
  assert.deepEqual(Object.keys(TB_PREF_DEFAULTS).sort(), Object.keys(catalog).sort(), "mock defaults cover the catalog");
});

test("tbprefs: catalog entries are well formed", () => {
  const names = flattenTbPrefs().map((p) => p.name);
  assert.equal(new Set(names).size, names.length, "no duplicates");
  for (const p of flattenTbPrefs()) {
    assert.ok(["bool", "int", "string"].includes(p.type), p.name);
    if (p.control === "select") assert.ok(p.options?.length >= 2, p.name);
    if (p.control === "bool") assert.equal(p.type, "bool", p.name);
    if (p.enabledBy) assert.ok(p.enabledBy in TB_PREFS, `${p.name} enabledBy`);
    const def = TB_PREF_DEFAULTS[p.name];
    if (p.options) assert.ok(p.options.some(([v]) => v === def), `${p.name} default is an option`);
  }
});

test("tbprefs: coerceTbPref validates type, options and range", () => {
  assert.equal(coerceTbPref("mail.uidensity", 2), 2);
  assert.equal(coerceTbPref("mail.uidensity", "0"), 0);
  assert.equal(coerceTbPref("mail.uidensity", 7), undefined, "not an option");
  assert.equal(coerceTbPref("mail.biff.play_sound", "false"), false);
  assert.equal(coerceTbPref("mail.biff.play_sound", 1), undefined);
  assert.equal(coerceTbPref("mail.compose.autosaveinterval", 999), 60, "clamped");
  assert.equal(coerceTbPref("browser.startup.homepage", "x"), undefined, "unknown pref");
});

test("packs: every value is valid and every pack changes both sides", () => {
  assert.deepEqual(packProblems(), []);
  assert.equal(new Set(PACKS.map((p) => p.id)).size, PACKS.length);
  for (const p of PACKS) {
    assert.ok(Object.keys(p.tb).length > 0 && Object.keys(p.addon).length > 0, p.id);
    assert.ok(p.name && p.description && p.inspiredBy && p.icon, p.id);
  }
});

test("i18n: Thunderbird settings and packs have Spanish translations", async () => {
  const { TB_PREF_GROUPS } = await import("../extension/modules/tbprefs-catalog.js");
  const ES = (await import("../extension/modules/i18n/es.js")).default;
  const keys = [];
  for (const g of TB_PREF_GROUPS) {
    keys.push(g.title);
    for (const p of g.prefs) {
      keys.push(p.label.replace(/^\s*·\s*/, ""), p.help);
      for (const [, l] of p.options || []) keys.push(l);
    }
  }
  for (const p of PACKS) keys.push(p.name, p.description);
  assert.deepEqual([...new Set(keys)].filter((k) => k && !(k in ES)), []);
});

// ---------------------------------------------------------------- smart notifications
import { KINDS, REASON_LABELS, triage, excerpt, initials, avatarColor, notificationText, groupText } from "../extension/modules/notify-core.js";

test("notify: triage sorts emails into kinds with reasons", () => {
  const s = { ...DEFAULTS, "split.vipSenders": ["boss@acme.com"] };
  const person = { fromEmail: "ana@client.com", subject: "Budget", headers: {}, directToMe: true, signals: {}, catId: "important", text: "Here is the budget." };
  assert.deepEqual(triage(person, s), { kind: "personal", reasons: [] });
  assert.equal(triage({ ...person, text: "Can we meet on Thursday?" }, s).kind, "attention");
  assert.deepEqual(triage({ ...person, text: "Necesito el informe hoy, por favor." }, s).reasons, ["asks you for something"]);
  assert.deepEqual(triage({ ...person, fromEmail: "boss@acme.com" }, s).reasons, ["VIP sender"]);
  assert.deepEqual(triage({ ...person, headers: { "x-priority": "1 (Highest)" } }, s).reasons, ["marked as important"]);
  assert.deepEqual(triage({ ...person, subject: "Re: Budget", headers: { "in-reply-to": "<a@b>" } }, s).reasons, ["reply to your conversation"]);
  assert.equal(triage({ ...person, directToMe: false, text: "Can we meet?" }, s).kind, "personal", "only CC: no request detection");
  assert.equal(triage({ ...person, signals: { isList: true, automated: true } }, s).kind, "newsletter");
  assert.equal(triage({ ...person, catId: "notifications" }, s).kind, "automated");
  assert.equal(triage({ ...person, catId: "receipts" }, s).kind, "receipt");
  assert.equal(triage({ ...person, signals: { calendar: true } }, s).kind, "calendar");
  assert.equal(triage({ ...person, screenerPending: true }, s).kind, "screener");
  assert.equal(triage({ ...person, junk: true }, s).kind, "junk");
});

test("notify: excerpt skips greeting, quotes, signature and boilerplate", () => {
  const text = "View this email in your browser\nHi Luis,\n\nCould we move the meeting to 10:00?\nThe room is booked until 9:30.\n\n-- \nAna\nOn Mon, Ana wrote:\n> old text";
  assert.equal(excerpt(text, 160), "Could we move the meeting to 10:00? The room is booked until 9:30.");
  assert.equal(excerpt("Hola Ana:\nTe paso el informe. Revisa la tabla de costes, por favor, antes de la reunión del lunes con el cliente.", 60), "Te paso el informe. Revisa la tabla de costes, por favor…");
  const long = excerpt("word ".repeat(100), 50);
  assert.ok(long.length <= 51 && long.endsWith("…"), long);
  assert.equal(excerpt("", 100), "");
});

test("notify: avatar initials and color, notification text", () => {
  assert.equal(initials("Ana Pérez", "ana@x.com"), "AP");
  assert.equal(initials("\"Shop\"", "news@shop.com"), "S");
  assert.equal(initials("", "news@shop.com"), "N");
  assert.equal(avatarColor("a@b.com"), avatarColor("A@B.com"));
  const s = { ...DEFAULTS };
  const n = notificationText({ kind: "attention", reasons: ["asks a question"], fromName: "Ana", subject: "Meeting", body: "Can we meet?" }, s, t);
  assert.equal(n.title, "🔴 Ana");
  assert.equal(n.message, "Needs your attention · asks a question\nMeeting\nCan we meet?");
  assert.equal(notificationText({ kind: "personal", fromName: "Ana", subject: "", body: "" }, { ...s, "notify.showKind": false }, t).title, "Ana");
  const g = groupText([{ kind: "attention", fromName: "Ana" }, { kind: "newsletter", fromName: "Shop" }, { kind: "newsletter", fromName: "Shop" }], t);
  assert.equal(g.title, "3 new messages");
  assert.equal(g.message, "🔴 1 Needs your attention · 📰 2 Newsletter or promotion\nNeeds your attention: Ana");
});

test("i18n: notification kinds and reasons have Spanish translations", async () => {
  const ES = (await import("../extension/modules/i18n/es.js")).default;
  const keys = [...Object.values(KINDS).map((k) => k.label), ...REASON_LABELS];
  assert.deepEqual(keys.filter((k) => !(k in ES)), []);
});
