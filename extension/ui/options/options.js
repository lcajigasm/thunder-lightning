import { send, $, $$, h, toast } from "../common.js";
import { initI18n, t, translateDom } from "../../modules/i18n.js";
import { packsSection, thunderbirdSection, tLabel } from "./tb-sections.js";

let schema, defaults, values;
let loadedLanguage; // general.language value the page was rendered with
const inputs = new Map(); // key -> { el, field, row, get, set }
let saveTimer = null;
const pending = {};
const afterSave = {}; // key -> callback run once a change to that setting is saved

function flash() {
  const el = $("#saved");
  el.classList.remove("hidden");
  clearTimeout(flash.t);
  flash.t = setTimeout(() => el.classList.add("hidden"), 1200);
}

function queueSave(key, value) {
  pending[key] = value;
  values[key] = value;
  refreshEnabled();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const batch = { ...pending };
    for (const k of Object.keys(pending)) delete pending[k];
    values = await send("settings:set", { values: batch });
    if (reloadIfLanguageChanged()) return;
    for (const k of Object.keys(batch)) afterSave[k]?.();
    flash();
    renderNav();
  }, 350);
}

/** Re-render the whole page in the new language when general.language changed. */
function reloadIfLanguageChanged() {
  if ((values["general.language"] || "auto") === loadedLanguage) return false;
  location.reload();
  return true;
}

// Native language names are shown untranslated in the interface language picker.
const optionLabel = (field, val, label) => (field.key === "general.language" && val !== "auto" ? label : t(label));

function isEnabled(field) {
  let key = field.enabledBy;
  const seen = new Set();
  while (key && !seen.has(key)) {
    seen.add(key);
    if (!values[key]) return false;
    key = inputs.get(key)?.field.enabledBy;
  }
  return true;
}

function refreshEnabled() {
  for (const { field, row, el } of inputs.values()) {
    const on = isEnabled(field);
    row.classList.toggle("disabled", !on);
    for (const x of row.querySelectorAll("input,select,textarea")) if (x !== el || field.enabledBy) x.disabled = !on;
  }
}

function control(field) {
  const v = values[field.key];
  const onChange = (val) => queueSave(field.key, val);
  switch (field.type) {
    case "bool": {
      const el = h("input", { type: "checkbox", checked: Boolean(v), onchange: () => onChange(el.checked) });
      return { el, wrap: h("label", { class: "switch" }, el, h("span")), set: (x) => (el.checked = Boolean(x)) };
    }
    case "number": {
      const el = h("input", { type: "number", value: v, min: field.min, max: field.max, step: field.step || 1, onchange: () => {
        let n = Number(el.value);
        if (field.min !== undefined) n = Math.max(field.min, n);
        if (field.max !== undefined) n = Math.min(field.max, n);
        el.value = n; onChange(n);
      } });
      return { el, wrap: el, set: (x) => (el.value = x) };
    }
    case "select": {
      const el = h("select", { onchange: () => onChange(el.value) }, ...field.options.map(([val, label]) => h("option", { value: val, selected: String(v) === val }, optionLabel(field, val, label))));
      return { el, wrap: el, set: (x) => (el.value = x) };
    }
    case "time": {
      const el = h("input", { type: "time", value: v, onchange: () => onChange(el.value) });
      return { el, wrap: el, set: (x) => (el.value = x) };
    }
    case "color": {
      const el = h("input", { type: "color", value: v, onchange: () => onChange(el.value) });
      return { el, wrap: el, set: (x) => (el.value = x) };
    }
    case "password": {
      const el = h("input", { type: "password", value: v, autocomplete: "off", onchange: () => onChange(el.value.trim()) });
      const toggle = h("button", { onclick: () => { el.type = el.type === "password" ? "text" : "password"; } }, "👁");
      return { el, wrap: h("div", { class: "row", style: { flexWrap: "nowrap" } }, el, toggle), set: (x) => (el.value = x) };
    }
    case "list": {
      const el = h("textarea", { rows: Math.min(10, Math.max(3, (v || []).length + 1)), onchange: () => onChange(el.value.split("\n").map((x) => x.trim()).filter(Boolean)) });
      el.value = (v || []).join("\n");
      return { el, wrap: el, set: (x) => (el.value = (x || []).join("\n")), wide: true };
    }
    case "json": {
      const err = h("div", { class: "err hidden" });
      const el = h("textarea", { rows: 12, spellcheck: false });
      el.value = JSON.stringify(v, null, 2);
      el.onchange = () => {
        try { const parsed = JSON.parse(el.value); err.classList.add("hidden"); onChange(parsed); }
        catch (e) { err.textContent = t("Invalid JSON: {error}", { error: e.message }); err.classList.remove("hidden"); }
      };
      return { el, wrap: h("div", {}, el, err), set: (x) => (el.value = JSON.stringify(x, null, 2)), wide: true };
    }
    case "textarea": {
      const el = h("textarea", { rows: 4, onchange: () => onChange(el.value) });
      el.value = v;
      return { el, wrap: el, set: (x) => (el.value = x), wide: true };
    }
    default: {
      const el = h("input", { type: "text", value: v, onchange: () => onChange(el.value) });
      return { el, wrap: el, set: (x) => (el.value = x) };
    }
  }
}

function fieldRow(field, sectionId) {
  const c = control(field);
  const isMaster = field.type === "bool" && field.key === `${sectionId}.enabled`;
  const resetBtn = h("button", { title: t("Reset this setting"), style: { padding: "2px 6px", marginLeft: "6px" }, onclick: async () => {
    values = await send("settings:reset", { keys: [field.key] }); if (reloadIfLanguageChanged()) return;
    c.set(values[field.key]); refreshEnabled(); flash(); renderNav();
  } }, "↺");
  const labelText = tLabel(field.label), helpText = field.help ? t(field.help) : "";
  const label = h("label", {}, labelText, JSON.stringify(values[field.key]) !== JSON.stringify(defaults[field.key]) ? resetBtn : null);
  const row = h("div", { class: `field${c.wide ? " wide" : ""}${isMaster ? " master" : ""}`, "data-key": field.key, "data-text": `${labelText} ${helpText} ${field.key}`.toLowerCase() },
    label, c.wrap, helpText ? h("div", { class: "help" }, helpText) : null);
  inputs.set(field.key, { el: c.el, field, row, set: c.set });
  return row;
}

// ---------- section-specific tools ----------
async function aiTools() {
  const out = h("div", { class: "muted" });
  return h("div", {},
    h("div", { class: "tools" },
      h("button", { onclick: async () => {
        out.className = ""; out.replaceChildren(h("span", { class: "spinner" }), " ", t("Testing…"));
        const r = await send("ai:test");
        out.className = r.ok ? "ok" : "error";
        out.textContent = r.ok ? t("Connection OK. Response: {response}", { response: String(r.result).slice(0, 80) }) : r.error;
      } }, t("Test provider")),
      h("button", { onclick: async () => {
        const ok = await messenger.permissions.request({ origins: [new URL(values["ai.ollama.baseUrl"]).origin + "/*"] }).catch((e) => { toast(e.message, "error"); return false; });
        toast(ok ? t("Permission granted for Ollama") : t("Permission denied"), ok ? "ok" : "error");
      } }, t("Grant access to Ollama")),
      h("button", { onclick: async () => {
        for (const k of Object.keys(defaults).filter((k) => k.startsWith("ai.prompt."))) inputs.get(k)?.set(defaults[k]);
        values = await send("settings:reset", { keys: Object.keys(defaults).filter((k) => k.startsWith("ai.prompt.")) }); flash();
      } }, t("Reset instructions"))),
    out,
    h("p", { class: "muted" }, ...withCode(t("Apple Intelligence needs the native helper: run {command} (macOS 26+ with Apple Intelligence turned on)."), "{command}", "native/apple-intelligence/install.sh")));
}

/** Split a translated sentence at a placeholder and put a <code> element in its place. */
function withCode(text, placeholder, code) {
  const i = text.indexOf(placeholder);
  if (i < 0) return [text];
  return [text.slice(0, i), h("code", {}, code), text.slice(i + placeholder.length)];
}

function unsubTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async () => {
      const ok = await messenger.permissions.request({ origins: ["<all_urls>"] }).catch(() => false);
      toast(ok ? t("Permission granted: one-click unsubscribe will work for every sender") : t("Permission denied"), ok ? "ok" : "error");
    } }, t("Grant web access for one-click unsubscribe")),
    h("button", { onclick: async () => { await messenger.permissions.remove({ origins: ["<all_urls>"] }); toast(t("Permission removed")); } }, t("Remove web access")));
}

function splitTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async (e) => {
      e.target.disabled = true; e.target.textContent = t("Reclassifying…");
      try { const r = await send("split:reclassify"); toast(t("Messages reclassified: {n}", { n: r.total })); } catch (err) { toast(err.message, "error"); }
      e.target.disabled = false; e.target.textContent = t("Reclassify inbox now");
    } }, t("Reclassify inbox now")));
}

function screenerTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async () => { const n = await send("screener:seed"); toast(t("Addresses approved from Sent: {n}", { n })); } }, t("Preload approved senders from Sent")),
    h("button", { onclick: () => send("ctx:open", { path: "ui/dashboard/dashboard.html#screener" }) }, t("Open screener")));
}

async function shortcutsSection() {
  const cmds = await send("commands:list");
  const rows = cmds.map((c) => {
    const input = h("input", { type: "text", value: c.shortcut || "", placeholder: t("e.g. Ctrl+Shift+L") });
    const status = h("span", { class: "muted" });
    return h("div", { class: "kbd" },
      h("div", {}, c.description || c.name),
      input,
      h("div", { class: "row" },
        h("button", { onclick: async () => {
          try { await send("commands:update", { name: c.name, shortcut: input.value.trim() }); status.textContent = "✓"; }
          catch (e) { status.textContent = t("Invalid shortcut"); }
        } }, t("Save")),
        h("button", { onclick: async () => { await send("commands:reset", { name: c.name }); const all = await send("commands:list"); input.value = all.find((x) => x.name === c.name)?.shortcut || ""; } }, "↺"),
        status));
  });
  return h("section", { class: "sec", id: "sec-shortcuts" },
    h("header", {}, h("div", {}, h("h2", {}, t("Keyboard shortcuts")), h("p", {}, t("Format: Ctrl/Alt/Shift/MacCtrl + key. On macOS, Ctrl means ⌘.")))),
    ...rows);
}

function notifyTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async () => {
      try {
        const r = await send("notify:test");
        toast(r.sample ? t("Sample notification shown. Select an email first to try it with a real one.") : t("Notification shown for \"{subject}\".", { subject: r.subject }));
      } catch (e) { toast(e.message || String(e), "error"); }
    } }, t("Try it with the selected email")),
    contactPhotosButton());
}

/** Grant or withdraw address book access, and switch the notification picture to match. */
function contactPhotosButton() {
  const PERM = { permissions: ["addressBooks"] };
  const btn = h("button", {}, t("Use contact photos"));
  const status = h("span", { class: "muted" });
  const has = async () => { try { return await messenger.permissions.contains(PERM); } catch (e) { console.warn("permissions.contains", e); return false; } };
  const setAvatar = (v) => { inputs.get("notify.avatar")?.set(v); queueSave("notify.avatar", v); };
  let on = false;
  const refresh = async () => {
    on = await has();
    btn.textContent = on ? t("Stop using contact photos") : t("Use contact photos");
    status.textContent = on ? t("Contact photos: on") : t("Contact photos: off");
  };
  btn.onclick = async () => {
    try {
      if (on) {
        await messenger.permissions.remove(PERM);
        if (values["notify.avatar"] === "contact") setAvatar("initials");
        toast(t("Contact photos turned off: notifications show the sender's initials"));
      } else {
        const ok = await messenger.permissions.request(PERM);
        if (ok) setAvatar("contact");
        toast(ok ? t("Permission granted: notifications will show contact photos") : t("Permission denied"), ok ? "ok" : "error");
      }
    } catch (e) { toast(e.message || String(e), "error"); }
    await refresh();
  };
  refresh();
  return h("span", { class: "row", style: { alignItems: "center", gap: "8px" } }, btn, status);
}

// The built-in descriptions are written for the AI in English; show them in the interface language.
const builtInDescriptions = () => ({
  "A person is asking the user a direct question or for a reply, a decision or an action.": t("A person is asking the user a direct question or for a reply, a decision or an action."),
  "Information from a person or team that the user should know about but does not need to answer.": t("Information from a person or team that the user should know about but does not need to answer."),
  "Scheduling: meeting invitations, time proposals, reschedules, calendar updates.": t("Scheduling: meeting invitations, time proposals, reschedules, calendar updates."),
  "Promotions, sales, newsletters and other bulk marketing.": t("Promotions, sales, newsletters and other bulk marketing."),
  "Unsolicited sales or recruiting outreach from someone the user does not know.": t("Unsolicited sales or recruiting outreach from someone the user does not know.")
});

/** The AI labels as coloured chips (what each one means and does), plus manual labelling. */
async function aiLabelsTools() {
  const list = h("div", { class: "ai-labels" });
  const render = async () => {
    const labels = await send("aiLabels:list");
    const desc = builtInDescriptions();
    list.replaceChildren(...labels.map((l) => h("div", { class: "ai-label" },
      h("span", { class: "chip", style: { background: l.color } }, l.name),
      h("span", { class: "desc" }, desc[l.description] || l.description),
      l.markRead ? h("span", { class: "does" }, t("Marks as read")) : null,
      l.archive ? h("span", { class: "does" }, t("Archives")) : null)));
  };
  afterSave["aiLabels.labels"] = render;
  await render();
  const run = (type, payload) => async (e) => {
    e.target.disabled = true;
    try { const r = await send(type, payload); toast(t("{n} of {total} message(s) labeled", { n: r.count, total: r.total })); }
    catch (err) { toast(err.message || String(err), "error"); }
    e.target.disabled = false;
  };
  return h("div", {},
    h("div", { class: "tools" },
      h("button", { onclick: run("aiLabels:selected") }, t("AI: label selected messages")),
      h("button", { onclick: run("aiLabels:recent", { days: 7 }) }, t("AI: label this week's inbox"))),
    list);
}

const TOOLS = { aiLabels: aiLabelsTools, notify: notifyTools, ai: aiTools, unsubscribe: unsubTools, split: splitTools, screener: screenerTools };

function renderNav() {
  const nav = $("#nav");
  const links = [h("a", { href: "#sec-packs" }, t("Packs"))];
  links.push(...schema.map((sec) => {
    const master = values[`${sec.id}.enabled`];
    return h("a", { href: `#sec-${sec.id}` }, t(sec.title),
      master === undefined ? null : h("span", { class: `state ${master ? "on" : "off"}` }, master ? t("ON") : t("OFF")));
  }));
  links.push(h("a", { href: "#sec-thunderbird" }, t("Thunderbird settings")));
  links.push(h("a", { href: "#sec-shortcuts" }, t("Keyboard shortcuts")));
  nav.replaceChildren(...links);
}

async function render() {
  const main = $("#main");
  inputs.clear();
  const sections = [await packsSection({ onApplied: reloadAfterPack, flash })];
  for (const sec of schema) {
    const resetSec = h("button", { onclick: async () => {
      const keys = sec.fields.map((f) => f.key);
      values = await send("settings:reset", { keys });
      if (reloadIfLanguageChanged()) return;
      for (const k of keys) inputs.get(k)?.set(values[k]);
      refreshEnabled(); flash(); renderNav();
    } }, t("Reset section"));
    const tools = TOOLS[sec.id] ? await TOOLS[sec.id]() : null;
    sections.push(h("section", { class: "sec", id: `sec-${sec.id}` },
      h("header", {}, h("div", {}, h("h2", {}, t(sec.title)), h("p", {}, t(sec.description))), resetSec),
      tools,
      ...sec.fields.map((f) => fieldRow(f, sec.id))));
  }
  sections.push(await thunderbirdSection({ flash }));
  sections.push(await shortcutsSection());
  main.replaceChildren(...sections);
  refreshEnabled();
  renderNav();
}

function initSearch() {
  $("#search").addEventListener("input", () => {
    const q = $("#search").value.trim().toLowerCase();
    for (const row of $$(".field[data-text]")) row.classList.toggle("hidden", Boolean(q) && !row.dataset.text.includes(q));
    for (const sec of $$("section.sec")) {
      const any = [...sec.querySelectorAll(".field")].some((r) => !r.classList.contains("hidden"));
      sec.classList.toggle("hidden", Boolean(q) && !any);
    }
  });
}

/** A pack changed settings behind the page's back: reload the values and redraw everything. */
async function reloadAfterPack() {
  values = await send("settings:get");
  if (reloadIfLanguageChanged()) return;
  const y = window.scrollY;
  await render();
  window.scrollTo(0, y);
}

function initImportExport() {
  $("#export").onclick = () => {
    const safe = { ...values };
    if (safe["ai.anthropic.apiKey"]) safe["ai.anthropic.apiKey"] = "";
    const blob = new Blob([JSON.stringify({ app: "thunder-lightning", version: 1, settings: safe }, null, 2)], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: "thunder-lightning-settings.json" });
    document.body.append(a); a.click(); a.remove();
  };
  $("#import").onclick = () => $("#importFile").click();
  $("#importFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const incoming = data.settings || data;
      if (!incoming["ai.anthropic.apiKey"]) delete incoming["ai.anthropic.apiKey"];
      values = await send("settings:set", { values: incoming });
      if (reloadIfLanguageChanged()) return;
      await render(); toast(t("Settings imported"));
    } catch (err) { toast(t("Invalid file: {error}", { error: err.message }), "error"); }
  };
  $("#resetAll").onclick = async () => {
    if (!confirm(t("Reset ALL settings to their defaults? (The API key will be cleared too.)"))) return;
    values = await send("settings:reset", {});
    if (reloadIfLanguageChanged()) return;
    await render(); toast(t("Settings reset"));
  };
}

async function main() {
  await initI18n();
  translateDom();
  ({ schema, defaults } = await send("settings:schema"));
  values = await send("settings:get");
  loadedLanguage = values["general.language"] || "auto";
  await render();
  initSearch();
  initImportExport();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

main();
