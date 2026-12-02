import { send, $, $$, h, fmt, toast } from "../common.js";

let s;
const content = () => $("#content");
const disabledNote = (label, key) => h("div", { class: "empty" }, `${label} está desactivado. `, h("a", { href: "#", onclick: (e) => { e.preventDefault(); send("ctx:options"); } }, "Activar en opciones"), s[key] ? "" : "");

function table(headers, rows, emptyText) {
  if (!rows.length) return h("div", { class: "empty" }, emptyText);
  return h("table", {}, h("thead", {}, h("tr", {}, ...headers.map((x) => h("th", {}, x)))), h("tbody", {}, ...rows));
}

function whenInput(onSet) {
  const input = h("input", { type: "datetime-local", style: { width: "auto" } });
  return h("span", { class: "row" }, input, h("button", { onclick: () => input.value && onSet(new Date(input.value).getTime()) }, "Cambiar"));
}

async function snoozed() {
  if (!s["snooze.enabled"]) return disabledNote("El snooze", "snooze.enabled");
  const list = await send("snooze:list");
  return table(["Asunto", "De", "Vuelve", ""], list.map((i) => h("tr", {},
    h("td", {}, i.subject || "(sin asunto)"), h("td", { class: "muted" }, i.author), h("td", {}, fmt(i.wakeAt)),
    h("td", { class: "actions" }, whenInput(async (t) => { await send("snooze:reschedule", { id: i.id, when: t }); show(); }),
      " ", h("button", { class: "primary", onclick: async () => { await send("snooze:wake", { id: i.id }); show(); } }, "Devolver ya")))),
  "No hay mensajes pospuestos.");
}

async function scheduled() {
  if (!s["sendLater.enabled"]) return disabledNote("Programar envío", "sendLater.enabled");
  const list = await send("send:list");
  return table(["Asunto", "Para", "Envío", "Estado", ""], list.map((i) => h("tr", {},
    h("td", {}, i.subject), h("td", { class: "muted" }, i.to), h("td", {}, fmt(i.sendAt)),
    h("td", {}, { scheduled: "Programado", missed: "⚠️ Perdido", failed: "❌ Fallido", confirmed: "Enviando" }[i.status] || i.status, i.lastError ? h("div", { class: "error" }, i.lastError) : null),
    h("td", { class: "actions" },
      whenInput(async (t) => { await send("send:reschedule", { id: i.id, when: t }); show(); }), " ",
      h("button", { onclick: async () => { await send("send:edit", { id: i.id }); show(); } }, "Editar"), " ",
      h("button", { class: "primary", onclick: async () => { await send("send:now", { id: i.id }); toast("Enviando…"); setTimeout(show, 1500); } }, "Enviar ya"), " ",
      h("button", { class: "danger", onclick: async () => { await send("send:cancel", { id: i.id }); toast("Cancelado: el mensaje sigue en Borradores"); show(); } }, "Cancelar")))),
  "No hay envíos programados.");
}

async function followups() {
  if (!s["followUp.enabled"]) return disabledNote("El seguimiento", "followUp.enabled");
  const list = await send("followup:list");
  return table(["Asunto", "Para", "Enviado", "Aviso", ""], list.map((i) => h("tr", {},
    h("td", {}, i.subject || "(sin asunto)"), h("td", { class: "muted" }, i.to), h("td", {}, fmt(i.sentAt)), h("td", {}, fmt(i.dueAt)),
    h("td", { class: "actions" },
      h("button", { onclick: async () => { await send("followup:checkNow", { id: i.id }); toast("Comprobado"); show(); } }, "Comprobar ya"), " ",
      h("button", { class: "danger", onclick: async () => { await send("followup:cancel", { id: i.id }); show(); } }, "Cancelar")))),
  "No hay seguimientos activos.");
}

async function doUnsub(entry, row) {
  if (s["unsubscribe.confirm"] && !confirm(`¿Darse de baja de ${entry.email}?${s["unsubscribe.after"] !== "none" ? `\nDespués: ${{ read: "marcar como leídos", archive: "archivar", trash: "enviar a la papelera" }[s["unsubscribe.after"]]} ${entry.messageIds.length} mensaje(s).` : ""}`)) return;
  try {
    // Ask for host permission from this user gesture if one-click is possible.
    if (entry.unsub.oneClick && s["unsubscribe.preferOneClick"]) {
      const origin = new URL(entry.unsub.https).origin + "/*";
      const has = await messenger.permissions.contains({ origins: [origin] });
      if (!has) await messenger.permissions.request({ origins: [origin] }).catch(() => false);
    }
    const method = await send("unsub:do", { email: entry.email, unsub: entry.unsub, messageIds: entry.messageIds });
    row?.classList.add("muted");
    toast({ "one-click": "Baja completada", "mailto-sent": "Correo de baja enviado", "mailto-compose": "Revisa y envía el correo de baja", browser: "Completa la baja en el navegador" }[method] || "Hecho");
  } catch (e) { toast(e.message || String(e), "error"); }
}

async function subs(focusMessageId) {
  if (!s["unsubscribe.enabled"]) return disabledNote("El gestor de suscripciones", "unsubscribe.enabled");
  const wrap = h("div", { class: "stack" });
  if (focusMessageId) {
    const info = await send("unsub:forMessage", { messageId: Number(focusMessageId) });
    if (info.unsub?.any) {
      const row = h("div", { class: "card row highlight" }, h("div", { style: { flex: 1 } }, h("strong", {}, info.name || info.email), h("div", { class: "muted" }, `${info.email} · ${info.messageIds.length} mensaje(s) en la bandeja`)),
        h("button", { class: "primary", onclick: () => doUnsub(info, row) }, "Darse de baja"));
      wrap.append(row);
    } else wrap.append(h("div", { class: "card" }, "Este remitente no publica un método de baja (cabecera List-Unsubscribe)."));
  }
  const results = h("div");
  const scanBtn = h("button", { class: "primary", onclick: async () => {
    scanBtn.disabled = true;
    results.replaceChildren(h("div", { class: "empty" }, h("span", { class: "spinner" }), ` Analizando los últimos ${s["unsubscribe.scanDays"]} días…`));
    try {
      const r = await send("unsub:scan");
      results.replaceChildren(h("p", { class: "muted" }, `${r.scanned} mensajes analizados · ${r.senders.length} remitentes con baja disponible`),
        table(["Remitente", "Mensajes", "No leídos", "Método", ""], r.senders.map((e) => {
          const row = h("tr", {},
            h("td", {}, h("strong", {}, e.name || e.email), h("div", { class: "muted" }, e.email)),
            h("td", {}, e.count), h("td", {}, e.unread),
            h("td", { class: "muted" }, e.unsub.oneClick ? "Un clic" : e.unsub.mailto ? "Correo" : "Web"));
          row.append(h("td", { class: "actions" }, h("button", { onclick: () => doUnsub(e, row) }, "Darse de baja")));
          return row;
        }), "No se han encontrado suscripciones."));
    } catch (e) { results.replaceChildren(h("div", { class: "error" }, e.message)); }
    scanBtn.disabled = false;
  } }, "Analizar suscripciones");
  wrap.append(h("div", { class: "row" }, scanBtn, h("span", { class: "muted" }, "Se analizan las cabeceras List-Unsubscribe de tu bandeja de entrada; nada sale del equipo hasta que pulses «Darse de baja».")), results);
  return wrap;
}

async function screener() {
  if (!s["screener.enabled"]) return disabledNote("El screener", "screener.enabled");
  const data = await send("screener:get");
  const pending = Object.entries(data.pending).sort((a, b) => b[1].lastAt - a[1].lastAt);
  const decide = (email, kind) => async () => { await send("screener:decide", { email, kind }); show(); };
  const list = (title, arr, kind) => h("details", {}, h("summary", {}, `${title} (${arr.length})`),
    table(["Dirección", ""], arr.slice().sort().map((e) => h("tr", {}, h("td", {}, e), h("td", { class: "actions" },
      h("button", { onclick: decide(e, kind === "allow" ? "block" : "allow") }, kind === "allow" ? "Bloquear" : "Aprobar"), " ",
      h("button", { onclick: decide(e, "forget") }, "Olvidar")))), "Vacío"));
  return h("div", { class: "stack" },
    h("h2", {}, "Por aprobar"),
    table(["Remitente", "Mensajes", "Último asunto", ""], pending.map(([email, p]) => h("tr", {},
      h("td", {}, h("strong", {}, p.name || email), h("div", { class: "muted" }, email)), h("td", {}, p.count), h("td", { class: "muted" }, p.lastSubject || ""),
      h("td", { class: "actions" }, h("button", { class: "primary", onclick: decide(email, "allow") }, "👍 Aprobar"), " ", h("button", { class: "danger", onclick: decide(email, "block") }, "👎 Bloquear")))),
    "No hay remitentes pendientes. 🎉"),
    h("div", { class: "row" }, h("button", { onclick: async () => { const n = await send("screener:seed"); toast(`${n} direcciones aprobadas`); show(); } }, "Precargar aprobados desde Enviados")),
    list("Aprobados", data.allow, "allow"),
    list("Bloqueados", data.block, "block"));
}

const VIEWS = { snoozed, scheduled, followups, subs, screener };

async function show() {
  const [tab, arg] = (location.hash.slice(1) || "snoozed").split(":");
  for (const a of $$("#tabs a")) a.classList.toggle("active", a.dataset.tab === tab);
  content().replaceChildren(h("div", { class: "empty" }, h("span", { class: "spinner" })));
  try { content().replaceChildren(await (VIEWS[tab] || snoozed)(arg)); }
  catch (e) { content().replaceChildren(h("div", { class: "error" }, e.message || String(e))); }
}

async function main() {
  s = await send("settings:get");
  $("#opts").onclick = () => send("ctx:options");
  window.addEventListener("hashchange", show);
  show();
}

main();
