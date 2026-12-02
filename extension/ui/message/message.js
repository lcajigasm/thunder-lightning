import { send, $, h, presetLabel, runAI, confirmBar, toast } from "../common.js";

const params = new URLSearchParams(location.search);
let s, message;

function error(e) { $("#msg").replaceChildren(h("div", { class: "error" }, e.message || String(e))); }

async function currentMessage() {
  if (params.get("messageId")) return messenger.messages.get(Number(params.get("messageId")));
  const [tab] = await messenger.tabs.query({ active: true, currentWindow: true });
  const d = await messenger.messageDisplay.getDisplayedMessages(tab.id);
  const list = d.messages || d;
  return list[0];
}

function aiRender(out, onResult) {
  return (st) => {
    if (st.loading) out.replaceChildren(h("div", {}, h("span", { class: "spinner" }), " Pensando…"));
    if (st.error) out.replaceChildren(h("div", { class: "error" }, st.error));
    if (st.confirm) out.replaceChildren(confirmBar(st.confirm, () => out.replaceChildren()));
    if (st.result !== undefined) onResult(st.result);
  };
}

async function doAI(action, extra = {}) {
  const out = $("#aiOut");
  $("#draftBox").classList.toggle("hidden", action !== "draftReply" || extra.instruction !== undefined);
  if (action === "draftReply" && extra.instruction === undefined) { $("#instr").focus(); return; }
  await runAI({ action, messageId: message.id, ...extra }, aiRender(out, (result) => {
    if (action === "smartReplies") {
      out.replaceChildren(h("div", { class: "stack replies" }, ...result.map((r) =>
        h("button", { onclick: async () => { await send("ai:replyWith", { messageId: message.id, text: r }); window.close(); } }, r))),
        h("div", { class: "muted" }, "Clic para abrir una respuesta con ese texto."));
      return;
    }
    const ta = h("textarea", { rows: action === "draftReply" ? 10 : 8, style: { fontFamily: "var(--font)", fontSize: "13px" } }, result);
    const buttons = [h("button", { onclick: () => navigator.clipboard.writeText(ta.value).then(() => toast("Copiado")) }, "Copiar")];
    if (action === "draftReply") {
      buttons.unshift(h("button", { class: "primary", onclick: async () => { await send("ai:replyWith", { messageId: message.id, text: ta.value }); window.close(); } }, "Abrir respuesta"));
      buttons.push(h("button", { onclick: async () => { await send("ai:replyWith", { messageId: message.id, text: ta.value, replyType: "replyToAll" }); window.close(); } }, "Responder a todos"));
    }
    buttons.push(h("button", { onclick: () => doAI(action, extra) }, "Regenerar"));
    out.replaceChildren(ta, h("div", { class: "row" }, ...buttons));
  }));
}

function initAI() {
  $("#ai").classList.remove("hidden");
  const acts = [["summarize", "Resumir"], ["threadSummary", "Resumir hilo"], ["smartReplies", "Respuestas rápidas"], ["draftReply", "Redactar respuesta…"], ["extractActions", "Tareas y fechas"]]
    .filter(([a]) => s[`ai.feature.${a}`]);
  $("#aiActions").replaceChildren(...acts.map(([a, l]) => h("button", { class: "chip", onclick: () => doAI(a) }, l)));
  $("#draftGo").onclick = () => doAI("draftReply", { instruction: $("#instr").value.trim() || "Responde de forma adecuada." });
  const auto = params.get("action") || (s["ai.autoSummarize"] && s["ai.feature.summarize"] ? "summarize" : null);
  if (auto) doAI(auto);
}

function initSnooze() {
  $("#snooze").classList.remove("hidden");
  $("#snoozePresets").replaceChildren(
    ...s["snooze.presets"].map((p) => h("button", { class: "chip", onclick: async () => {
      try { const r = await send("snooze:apply", { ids: [message.id], when: p }); toast(`Pospuesto hasta ${r.label}`); setTimeout(() => window.close(), 800); } catch (e) { error(e); }
    } }, presetLabel(p))),
    h("button", { class: "chip", onclick: () => send("ctx:picker", { purpose: "snooze", ids: [message.id] }).then(() => window.close()) }, "Elegir fecha…"));
}

async function initReport() {
  const report = await send("tracking:report", { messageId: message.id });
  if (s["tracking.enabled"] && report.trackers) {
    const t = report.trackers;
    $("#tracking").classList.remove("hidden");
    $("#trackBody").replaceChildren(
      t.count
        ? h("div", { class: "stack" },
          h("div", {}, `${t.pixels.length} píxel(es) espía y ${t.links.length} enlace(s) con rastreo.`),
          t.services.length ? h("div", { class: "muted" }, "Servicios: " + t.services.slice(0, 8).join(", ")) : null,
          t.pixels.length ? h("details", {}, h("summary", {}, "Píxeles"), h("ul", { class: "list" }, ...t.pixels.map((p) => h("li", {}, `${p.host} — ${p.reason}`)))) : null,
          t.links.length ? h("details", {}, h("summary", {}, "Enlaces"), h("ul", { class: "list" }, ...t.links.slice(0, 50).map((l) => h("li", {}, `${l.host} — ${l.reason}`)))) : null,
          h("div", { class: "muted" }, "Thunderbird bloquea el contenido remoto por defecto: si no lo cargas, los píxeles no se activan."))
        : h("div", { class: "ok" }, "No se han detectado rastreadores."));
  }
  if (s["unsubscribe.enabled"] && s["unsubscribe.showInMessage"] && report.unsub?.any) {
    $("#unsub").classList.remove("hidden");
    $("#unsubBody").replaceChildren(h("div", { class: "row" },
      h("span", { class: "muted" }, report.unsub.oneClick ? "Admite baja de un clic." : report.unsub.mailto ? "Baja por correo." : "Baja por web."),
      h("button", { class: "primary", onclick: () => send("ctx:open", { path: `ui/dashboard/dashboard.html#subs:${message.id}` }).then(() => window.close()) }, "Darse de baja…")));
  }
}

async function main() {
  s = await send("settings:get");
  if (params.get("standalone")) document.body.classList.add("standalone");
  message = await currentMessage();
  if (!message) return error(new Error("No hay ningún mensaje mostrado."));
  if (params.get("standalone")) { $("#subject").textContent = message.subject; $("#subject").classList.remove("hidden"); }
  if (s["ai.enabled"]) initAI();
  if (s["snooze.enabled"] && !params.get("standalone")) initSnooze();
  await initReport().catch(error);
}

main().catch(error);
