import { send, $, h, presetLabel, toast } from "../common.js";
import { fuzzyScore } from "../../modules/util.js";

let settings, commands = [], filtered = [], active = 0, recent = [];

const done = () => { if (settings["palette.closeAfterAction"]) window.close(); };

async function run(cmd) {
  try {
    await send("ctx:pushRecent", { id: cmd.id });
    const r = await cmd.run();
    if (r === false) return; // command switched the palette into a sub-mode
    done();
  } catch (e) { toast(e.message || String(e), "error"); }
}

function subMode(placeholder, items) {
  commands = items;
  $("#q").value = "";
  $("#q").placeholder = placeholder;
  render();
  return false;
}

async function buildCommands() {
  const s = settings;
  const list = [];
  const add = (id, group, ico, label, run, hint = "") => list.push({ id, group, ico, label, run, hint });

  add("compose", "Correo", "✉️", "Redactar mensaje nuevo", () => send("ctx:compose"));
  add("reply", "Correo", "↩️", "Responder", () => send("ctx:reply", { all: false }));
  add("replyAll", "Correo", "↩️", "Responder a todos", () => send("ctx:reply", { all: true }));
  add("forward", "Correo", "➡️", "Reenviar", () => send("ctx:forward"));
  add("archive", "Correo", "🗄", "Archivar selección", () => send("ctx:archive"), "A");
  add("read", "Correo", "👁", "Marcar como leído", () => send("ctx:markRead", { read: true }));
  add("unread", "Correo", "●", "Marcar como no leído", () => send("ctx:markRead", { read: false }));
  add("flag", "Correo", "⭐", "Destacar / quitar destacado", () => send("ctx:flag"));

  if (s["snooze.enabled"]) {
    for (const p of s["snooze.presets"]) add(`snooze:${p}`, "Posponer", "⏰", `Posponer: ${presetLabel(p)}`, async () => {
      const r = await send("snooze:apply", { when: p });
      toast(`Pospuesto hasta ${r.label}`);
    });
    add("snooze:custom", "Posponer", "📅", "Posponer hasta… (elegir fecha)", async () => {
      const sel = await send("ctx:selected");
      if (!sel.length) throw new Error("Selecciona algún mensaje");
      await send("ctx:picker", { purpose: "snooze", ids: sel.map((m) => m.id) });
    });
  }

  if (s["split.enabled"]) {
    const cats = await send("split:categories");
    add("split:all", "Vistas", "📥", "Ver toda la bandeja", () => send("split:show", { id: "all" }));
    for (const c of cats) add(`split:${c.id}`, "Vistas", "🗂", `Ver: ${c.name}`, () => send("split:show", { id: c.id }));
    add("split:move", "Vistas", "🏷", "Mover selección a categoría…", () => subMode("Elige categoría…",
      [...cats.map((c) => ({ id: `mv:${c.id}`, group: "Categoría", ico: "🗂", label: c.name, run: () => send("split:move", { id: c.id }) })),
        { id: "mv:none", group: "Categoría", ico: "∅", label: "Sin categoría", run: () => send("split:move", { id: "none" }) }]));
    add("split:reclassify", "Vistas", "🔄", "Reclasificar bandeja de entrada", async () => {
      const r = await send("split:reclassify"); toast(`Reclasificados ${r.total} mensajes`);
    });
  }

  if (s["palette.includeFolders"]) {
    add("goto", "Ir a", "📁", "Ir a carpeta…", async () => {
      const folders = await send("ctx:folders");
      return subMode("Nombre de carpeta…", folders.map((f) => ({ id: `f:${f.id}`, group: "Carpetas", ico: "📁", label: f.path, run: () => send("ctx:openFolder", { folderId: f.id }) })));
    });
  }

  if (s["ai.enabled"] && s["palette.includeAI"]) {
    const ai = (action, label, ico) => add(`ai:${action}`, "IA", ico, label, async () => {
      const sel = await send("ctx:selected");
      if (!sel.length) throw new Error("Selecciona un mensaje");
      await send("ctx:open", { path: `ui/message/message.html?messageId=${sel[0].id}&action=${action}&standalone=1` });
    });
    if (s["ai.feature.summarize"]) ai("summarize", "IA: resumir mensaje", "✨");
    if (s["ai.feature.threadSummary"]) ai("threadSummary", "IA: resumir hilo", "🧵");
    if (s["ai.feature.smartReplies"]) ai("smartReplies", "IA: respuestas rápidas", "💬");
    if (s["ai.feature.extractActions"]) ai("extractActions", "IA: extraer tareas", "✅");
    if (s["ai.feature.draftReply"]) ai("draftReply", "IA: redactar respuesta…", "📝");
  }

  if (s["unsubscribe.enabled"]) add("unsub", "Herramientas", "🚫", "Darse de baja del remitente seleccionado", async () => {
    const sel = await send("ctx:selected");
    if (!sel.length) throw new Error("Selecciona un mensaje");
    await send("ctx:open", { path: `ui/dashboard/dashboard.html#subs:${sel[0].id}` });
  });

  const pending = await send("undo:pending");
  for (const p of pending) add(`undo:${p.token}`, "Envíos", "⏪", `Deshacer envío: ${p.subject}`, () => send("undo:decide", { token: p.token, decision: "undo" }));

  add("dash:snoozed", "Panel", "⏰", "Ver pospuestos", () => send("ctx:open", { path: "ui/dashboard/dashboard.html#snoozed" }));
  add("dash:scheduled", "Panel", "🕒", "Ver envíos programados", () => send("ctx:open", { path: "ui/dashboard/dashboard.html#scheduled" }));
  add("dash:followups", "Panel", "🔔", "Ver seguimientos", () => send("ctx:open", { path: "ui/dashboard/dashboard.html#followups" }));
  add("dash:subs", "Panel", "📰", "Gestionar suscripciones", () => send("ctx:open", { path: "ui/dashboard/dashboard.html#subs" }));
  if (s["screener.enabled"]) add("dash:screener", "Panel", "🛡", "Screener: remitentes por aprobar", () => send("ctx:open", { path: "ui/dashboard/dashboard.html#screener" }));
  add("options", "Panel", "⚙️", "Opciones de Thunder Lightning", () => send("ctx:options"));
  return list;
}

function render() {
  const q = $("#q").value.trim();
  const fuzzy = settings["palette.fuzzy"];
  let scored = commands.map((c) => {
    const text = `${c.group} ${c.label}`;
    const score = !q ? 1 : fuzzy ? fuzzyScore(q, text) : (text.toLowerCase().includes(q.toLowerCase()) ? 50 : 0);
    const r = recent.indexOf(c.id);
    return { c, score: score + (score && r >= 0 ? 20 - r : 0) };
  }).filter((x) => x.score > 0);
  if (q) scored.sort((a, b) => b.score - a.score);
  else scored.sort((a, b) => (recent.indexOf(a.c.id) >= 0 ? -1 : 0) - (recent.indexOf(b.c.id) >= 0 ? -1 : 0));
  filtered = scored.slice(0, settings["palette.maxResults"]).map((x) => x.c);
  active = Math.min(active, Math.max(0, filtered.length - 1));
  const ul = $("#results");
  ul.replaceChildren(...filtered.map((c, i) => h("li", {
    class: i === active ? "active" : "", role: "option",
    onclick: () => run(c), onmousemove: () => { if (active !== i) { active = i; render(); } }
  }, h("span", { class: "ico" }, c.ico), h("span", { class: "label" }, c.label), h("span", { class: "hint" }, c.group))));
  if (!filtered.length) ul.replaceChildren(h("li", { class: "muted" }, "Sin resultados"));
  ul.children[active]?.scrollIntoView({ block: "nearest" });
}

async function renderSplitTabs() {
  if (!settings["split.enabled"] || !settings["palette.showSplitTabs"]) return;
  const cats = await send("split:categories");
  const counts = settings["palette.showCounts"] ? await send("split:counts").catch(() => ({})) : {};
  const el = $("#split");
  el.replaceChildren(
    h("button", { onclick: () => send("split:show", { id: "all" }).then(done) }, "📥 Todo"),
    ...cats.map((c) => h("button", { onclick: () => send("split:show", { id: c.id }).then(done) },
      h("span", { class: "dot", style: { background: c.color } }), c.name,
      counts[c.id] ? h("span", { class: "badge", style: { marginLeft: "4px" } }, counts[c.id]) : null))
  );
  el.classList.remove("hidden");
}

async function main() {
  settings = await send("settings:get");
  $("#opts").onclick = (e) => { e.preventDefault(); send("ctx:options"); window.close(); };
  if (!settings["palette.enabled"]) {
    $("#q").classList.add("hidden");
    $("#disabled").classList.remove("hidden");
    $("#openOpts").onclick = (e) => { e.preventDefault(); send("ctx:options"); window.close(); };
    return;
  }
  recent = await send("ctx:recent");
  commands = await buildCommands();
  render();
  renderSplitTabs();
  $("#q").addEventListener("input", () => { active = 0; render(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { active = Math.min(filtered.length - 1, active + 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(0, active - 1); render(); e.preventDefault(); }
    else if (e.key === "Enter" && filtered[active]) { run(filtered[active]); e.preventDefault(); }
    else if (e.key === "Escape") window.close();
  });
  $("#q").focus();
}

main();
