import { send, $, h, presetLabel, runAI, confirmBar, toast } from "../common.js";
import { t, initI18n, translateDom } from "../../modules/i18n.js";

await initI18n();
translateDom();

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
    if (st.loading) out.replaceChildren(h("div", {}, h("span", { class: "spinner" }), " ", t("Thinking…")));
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
        h("div", { class: "muted" }, t("Click to open a reply with that text.")));
      return;
    }
    const ta = h("textarea", { rows: action === "draftReply" ? 10 : 8, style: { fontFamily: "var(--font)", fontSize: "13px" } }, result);
    const buttons = [h("button", { onclick: () => navigator.clipboard.writeText(ta.value).then(() => toast(t("Copied"))) }, t("Copy"))];
    if (action === "draftReply") {
      buttons.unshift(h("button", { class: "primary", onclick: async () => { await send("ai:replyWith", { messageId: message.id, text: ta.value }); window.close(); } }, t("Open reply")));
      buttons.push(h("button", { onclick: async () => { await send("ai:replyWith", { messageId: message.id, text: ta.value, replyType: "replyToAll" }); window.close(); } }, t("Reply all")));
    }
    buttons.push(h("button", { onclick: () => doAI(action, extra) }, t("Regenerate")));
    out.replaceChildren(ta, h("div", { class: "row" }, ...buttons));
  }));
}

function initAI() {
  $("#ai").classList.remove("hidden");
  const acts = [["summarize", t("Summarize")], ["threadSummary", t("Summarize thread")], ["smartReplies", t("Quick replies")], ["draftReply", t("Draft a reply…")], ["extractActions", t("Tasks and dates")]]
    .filter(([a]) => s[`ai.feature.${a}`]);
  $("#aiActions").replaceChildren(...acts.map(([a, l]) => h("button", { class: "chip", onclick: () => doAI(a) }, l)));
  $("#draftGo").onclick = () => doAI("draftReply", { instruction: $("#instr").value.trim() || t("Reply appropriately.") });
  const auto = params.get("action") || (s["ai.autoSummarize"] && s["ai.feature.summarize"] ? "summarize" : null);
  if (auto) doAI(auto);
}

function initSnooze() {
  $("#snooze").classList.remove("hidden");
  $("#snoozePresets").replaceChildren(
    ...s["snooze.presets"].map((p) => h("button", { class: "chip", onclick: async () => {
      try { const r = await send("snooze:apply", { ids: [message.id], when: p }); toast(t("Snoozed until {when}", { when: r.label })); setTimeout(() => window.close(), 800); } catch (e) { error(e); }
    } }, presetLabel(p))),
    h("button", { class: "chip", onclick: () => send("ctx:picker", { purpose: "snooze", ids: [message.id] }).then(() => window.close()) }, t("Pick a date…")));
}

async function initReport() {
  const report = await send("tracking:report", { messageId: message.id });
  if (s["tracking.enabled"] && report.trackers) {
    const tr = report.trackers;
    $("#tracking").classList.remove("hidden");
    $("#trackBody").replaceChildren(
      tr.count
        ? h("div", { class: "stack" },
          h("div", {}, t("Tracking pixels: {pixels} · Tracked links: {links}", { pixels: tr.pixels.length, links: tr.links.length })),
          tr.services.length ? h("div", { class: "muted" }, t("Services: {list}", { list: tr.services.slice(0, 8).join(", ") })) : null,
          tr.pixels.length ? h("details", {}, h("summary", {}, t("Pixels")), h("ul", { class: "list" }, ...tr.pixels.map((p) => h("li", {}, `${p.host} — ${p.reason}`)))) : null,
          tr.links.length ? h("details", {}, h("summary", {}, t("Links")), h("ul", { class: "list" }, ...tr.links.slice(0, 50).map((l) => h("li", {}, `${l.host} — ${l.reason}`)))) : null,
          h("div", { class: "muted" }, t("Thunderbird blocks remote content by default: as long as you don't load it, the pixels never fire.")))
        : h("div", { class: "ok" }, t("No trackers detected.")));
  }
  if (s["unsubscribe.enabled"] && s["unsubscribe.showInMessage"] && report.unsub?.any) {
    $("#unsub").classList.remove("hidden");
    $("#unsubBody").replaceChildren(h("div", { class: "row" },
      h("span", { class: "muted" }, report.unsub.oneClick ? t("Supports one-click unsubscribe.") : report.unsub.mailto ? t("Unsubscribe by email.") : t("Unsubscribe on the web.")),
      h("button", { class: "primary", onclick: () => send("ctx:open", { path: `ui/dashboard/dashboard.html#subs:${message.id}` }).then(() => window.close()) }, t("Unsubscribe…"))));
  }
}

async function main() {
  s = await send("settings:get");
  if (params.get("standalone")) document.body.classList.add("standalone");
  message = await currentMessage();
  if (!message) return error(new Error(t("No message is being displayed.")));
  if (params.get("standalone")) { $("#subject").textContent = message.subject; $("#subject").classList.remove("hidden"); }
  if (s["ai.enabled"]) initAI();
  if (s["snooze.enabled"] && !params.get("standalone")) initSnooze();
  await initReport().catch(error);
}

main().catch(error);
