import { send, $, $$, h, toast } from "../common.js";

let schema, defaults, values;
const inputs = new Map(); // key -> { el, field, row, get, set }
let saveTimer = null;
const pending = {};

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
    flash();
    renderNav();
  }, 350);
}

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
      const el = h("select", { onchange: () => onChange(el.value) }, ...field.options.map(([val, label]) => h("option", { value: val, selected: String(v) === val }, label)));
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
        catch (e) { err.textContent = "JSON no válido: " + e.message; err.classList.remove("hidden"); }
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
  const resetBtn = h("button", { title: "Restablecer este ajuste", style: { padding: "2px 6px", marginLeft: "6px" }, onclick: async () => {
    values = await send("settings:reset", { keys: [field.key] }); c.set(values[field.key]); refreshEnabled(); flash(); renderNav();
  } }, "↺");
  const label = h("label", {}, field.label, JSON.stringify(values[field.key]) !== JSON.stringify(defaults[field.key]) ? resetBtn : null);
  const row = h("div", { class: `field${c.wide ? " wide" : ""}${isMaster ? " master" : ""}`, "data-key": field.key, "data-text": `${field.label} ${field.help || ""} ${field.key}`.toLowerCase() },
    label, c.wrap, field.help ? h("div", { class: "help" }, field.help) : null);
  inputs.set(field.key, { el: c.el, field, row, set: c.set });
  return row;
}

// ---------- section-specific tools ----------
async function aiTools() {
  const out = h("div", { class: "muted" });
  return h("div", {},
    h("div", { class: "tools" },
      h("button", { onclick: async () => {
        out.className = ""; out.replaceChildren(h("span", { class: "spinner" }), " Probando…");
        const r = await send("ai:test");
        out.className = r.ok ? "ok" : "error";
        out.textContent = r.ok ? `Conexión correcta. Respuesta: ${String(r.result).slice(0, 80)}` : r.error;
      } }, "Probar proveedor"),
      h("button", { onclick: async () => {
        const ok = await messenger.permissions.request({ origins: [new URL(values["ai.ollama.baseUrl"]).origin + "/*"] }).catch((e) => { toast(e.message, "error"); return false; });
        toast(ok ? "Permiso concedido para Ollama" : "Permiso denegado", ok ? "ok" : "error");
      } }, "Conceder acceso a Ollama"),
      h("button", { onclick: async () => {
        for (const k of Object.keys(defaults).filter((k) => k.startsWith("ai.prompt."))) inputs.get(k)?.set(defaults[k]);
        values = await send("settings:reset", { keys: Object.keys(defaults).filter((k) => k.startsWith("ai.prompt.")) }); flash();
      } }, "Restablecer instrucciones")),
    out,
    h("p", { class: "muted" }, "Apple Intelligence necesita el helper nativo: ejecuta ", h("code", {}, "native/apple-intelligence/install.sh"), " (macOS 26+ con Apple Intelligence activado)."));
}

function unsubTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async () => {
      const ok = await messenger.permissions.request({ origins: ["<all_urls>"] }).catch(() => false);
      toast(ok ? "Permiso concedido: la baja de un clic funcionará en todos los remitentes" : "Permiso denegado", ok ? "ok" : "error");
    } }, "Conceder acceso web para la baja de un clic"),
    h("button", { onclick: async () => { await messenger.permissions.remove({ origins: ["<all_urls>"] }); toast("Permiso retirado"); } }, "Retirar acceso web"));
}

function splitTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async (e) => {
      e.target.disabled = true; e.target.textContent = "Reclasificando…";
      try { const r = await send("split:reclassify"); toast(`Reclasificados ${r.total} mensajes`); } catch (err) { toast(err.message, "error"); }
      e.target.disabled = false; e.target.textContent = "Reclasificar bandeja ahora";
    } }, "Reclasificar bandeja ahora"));
}

function screenerTools() {
  return h("div", { class: "tools" },
    h("button", { onclick: async () => { const n = await send("screener:seed"); toast(`${n} direcciones aprobadas desde Enviados`); } }, "Precargar aprobados desde Enviados"),
    h("button", { onclick: () => send("ctx:open", { path: "ui/dashboard/dashboard.html#screener" }) }, "Abrir screener"));
}

async function shortcutsSection() {
  const cmds = await send("commands:list");
  const rows = cmds.map((c) => {
    const input = h("input", { type: "text", value: c.shortcut || "", placeholder: "p. ej. Ctrl+Shift+L" });
    const status = h("span", { class: "muted" });
    return h("div", { class: "kbd" },
      h("div", {}, c.description || c.name),
      input,
      h("div", { class: "row" },
        h("button", { onclick: async () => {
          try { await send("commands:update", { name: c.name, shortcut: input.value.trim() }); status.textContent = "✓"; }
          catch (e) { status.textContent = "Atajo no válido"; }
        } }, "Guardar"),
        h("button", { onclick: async () => { await send("commands:reset", { name: c.name }); const all = await send("commands:list"); input.value = all.find((x) => x.name === c.name)?.shortcut || ""; } }, "↺"),
        status));
  });
  return h("section", { class: "sec", id: "sec-shortcuts" },
    h("header", {}, h("div", {}, h("h2", {}, "Atajos de teclado"), h("p", {}, "Formato: Ctrl/Alt/Shift/MacCtrl + tecla. En macOS, Ctrl equivale a ⌘."))),
    ...rows);
}

const TOOLS = { ai: aiTools, unsubscribe: unsubTools, split: splitTools, screener: screenerTools };

function renderNav() {
  const nav = $("#nav");
  const links = schema.map((sec) => {
    const master = values[`${sec.id}.enabled`];
    return h("a", { href: `#sec-${sec.id}` }, sec.title,
      master === undefined ? null : h("span", { class: `state ${master ? "on" : "off"}` }, master ? "ON" : "OFF"));
  });
  links.push(h("a", { href: "#sec-shortcuts" }, "Atajos de teclado"));
  nav.replaceChildren(...links);
}

async function render() {
  const main = $("#main");
  const sections = [];
  for (const sec of schema) {
    const resetSec = h("button", { onclick: async () => {
      const keys = sec.fields.map((f) => f.key);
      values = await send("settings:reset", { keys });
      for (const k of keys) inputs.get(k)?.set(values[k]);
      refreshEnabled(); flash(); renderNav();
    } }, "Restablecer sección");
    const tools = TOOLS[sec.id] ? await TOOLS[sec.id]() : null;
    sections.push(h("section", { class: "sec", id: `sec-${sec.id}` },
      h("header", {}, h("div", {}, h("h2", {}, sec.title), h("p", {}, sec.description)), resetSec),
      tools,
      ...sec.fields.map((f) => fieldRow(f, sec.id))));
  }
  sections.push(await shortcutsSection());
  main.replaceChildren(...sections);
  refreshEnabled();
  renderNav();
}

function initSearch() {
  $("#search").addEventListener("input", () => {
    const q = $("#search").value.trim().toLowerCase();
    for (const { row } of inputs.values()) row.classList.toggle("hidden", Boolean(q) && !row.dataset.text.includes(q));
    for (const sec of $$("section.sec")) {
      const any = [...sec.querySelectorAll(".field")].some((r) => !r.classList.contains("hidden"));
      sec.classList.toggle("hidden", Boolean(q) && !any);
    }
  });
}

function initImportExport() {
  $("#export").onclick = () => {
    const safe = { ...values };
    if (safe["ai.anthropic.apiKey"]) safe["ai.anthropic.apiKey"] = "";
    const blob = new Blob([JSON.stringify({ app: "thunder-lightning", version: 1, settings: safe }, null, 2)], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: "thunder-lightning-ajustes.json" });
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
      await render(); toast("Ajustes importados");
    } catch (err) { toast("Archivo no válido: " + err.message, "error"); }
  };
  $("#resetAll").onclick = async () => {
    if (!confirm("¿Restablecer TODOS los ajustes a sus valores por defecto? (la API key también se borrará)")) return;
    values = await send("settings:reset", {});
    await render(); toast("Ajustes restablecidos");
  };
}

async function main() {
  ({ schema, defaults } = await send("settings:schema"));
  values = await send("settings:get");
  await render();
  initSearch();
  initImportExport();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

main();
