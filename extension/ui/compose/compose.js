import { send, $, h, presetLabel, runAI, confirmBar, toast } from "../common.js";
import { resolveWhen, formatWhen, fuzzyScore } from "../../modules/util.js";
import { t, initI18n, translateDom, locale } from "../../modules/i18n.js";

await initI18n();
translateDom();

let s, tabId;

function timeCfg() {
  return {
    morningTime: s["general.morningTime"], workdayStart: s["general.workdayStart"], eveningTime: s["general.eveningTime"],
    weekendDay: Number(s["general.weekendDay"]), weekStartDay: Number(s["general.weekStartDay"]), skipWeekends: s["general.skipWeekends"],
    laterHours: s["snooze.laterHours"]
  };
}

function error(e) { $("#msg").replaceChildren(h("div", { class: "error" }, e.message || String(e))); }

async function schedule(when) {
  try {
    const followUpDays = $("#fuOn")?.checked ? Number($("#fuDays").value) : 0;
    const r = await send("send:schedule", { tabId, when, followUpDays });
    if (followUpDays) await send("followup:setForTab", { tabId, days: 0 });
    toast(t("Scheduled for {when}", { when: r.label }));
    setTimeout(() => window.close(), 900);
  } catch (e) { error(e); }
}

function initSchedule() {
  $("#sched").classList.remove("hidden");
  $("#schedPresets").replaceChildren(...s["sendLater.presets"].map((p) => {
    const d = resolveWhen(p, timeCfg());
    return h("button", { class: "chip", title: d ? formatWhen(d, locale()) : "", onclick: () => schedule(d ? d.getTime() : p) }, presetLabel(p));
  }));
  const preview = () => {
    const txt = $("#schedText").value.trim();
    const d = txt ? resolveWhen(txt, timeCfg()) : ($("#schedDate").value ? new Date($("#schedDate").value) : null);
    $("#schedPreview").textContent = d ? `→ ${formatWhen(d, locale())}` : txt ? t("Can't understand that date") : "";
    return d;
  };
  $("#schedText").addEventListener("input", preview);
  $("#schedDate").addEventListener("input", () => { $("#schedText").value = ""; preview(); });
  $("#schedText").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#schedGo").click(); });
  $("#schedGo").onclick = () => { const d = preview(); if (d) schedule(d.getTime()); else error(new Error(t("Enter a date"))); };
}

async function initFollowUp() {
  $("#fu").classList.remove("hidden");
  const [before, after = ""] = t("Remind me if there's no reply in {days} days").split("{days}");
  $("#fuBefore").textContent = ` ${before.trim()} `;
  $("#fuAfter").textContent = ` ${after.trim()}`;
  const days = await send("followup:getForTab", { tabId });
  $("#fuOn").checked = days > 0;
  $("#fuDays").value = days > 0 ? days : s["followUp.defaultDays"];
  const save = () => send("followup:setForTab", { tabId, days: $("#fuOn").checked ? Number($("#fuDays").value) : 0 });
  $("#fuOn").onchange = save;
  $("#fuDays").onchange = () => { $("#fuOn").checked = true; save(); };
}

async function initSnippets() {
  const items = await send("snippets:list");
  $("#snip").classList.remove("hidden");
  const insert = async (index) => {
    const asks = await send("snippets:ask", { index });
    if (!asks.length) { await send("snippets:insert", { tabId, index }); return window.close(); }
    const box = $("#snipAsk");
    const inputs = asks.map((a) => h("input", { type: "text", placeholder: a.label, value: a.def, "data-label": a.label }));
    box.replaceChildren(...asks.map((a, i) => h("label", {}, a.label, inputs[i])),
      h("button", { class: "primary", onclick: async () => {
        const answers = Object.fromEntries(inputs.map((i) => [i.dataset.label, i.value]));
        await send("snippets:insert", { tabId, index, answers }); window.close();
      } }, t("Insert")));
    box.classList.remove("hidden");
    inputs[0]?.focus();
  };
  const render = () => {
    const q = $("#snipQ").value.trim();
    const list = items.map((it, i) => ({ it, i, score: q ? fuzzyScore(q, `${it.trigger || ""} ${it.name}`) : 1 })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
    $("#snipList").replaceChildren(...list.map(({ it, i }) => h("button", { onclick: () => insert(i) }, h("span", {}, it.name), h("span", { class: "muted" }, it.trigger || ""))));
    if (!items.length) $("#snipList").replaceChildren(h("div", { class: "muted" }, t("No snippets yet. Add them in Options › Snippets.")));
  };
  $("#snipQ").addEventListener("input", render);
  $("#snipQ").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#snipList button")?.click(); });
  render();
}

function initAI() {
  $("#ai").classList.remove("hidden");
  const acts = [["improve", t("Improve")], ["proofread", t("Proofread")], ["shorten", t("Shorten")], ["tone", t("Change tone")], ["translate", t("Translate")]].filter(([a]) => s[`ai.feature.${a}`]);
  const opts = $("#aiOpts");
  const tone = h("select", {}, ...[["formal", t("Formal")], ["friendly", t("Friendly")], ["concise", t("Concise")], ["neutral", t("Neutral")], ["persuasive", t("Persuasive")], ["empathetic", t("Empathetic")]].map(([v, l]) => h("option", { value: v, selected: v === s["ai.tone"] }, l)));
  const lang = h("select", {}, ...[["en", t("English")], ["es", t("Spanish")], ["fr", t("French")], ["de", t("German")], ["it", t("Italian")], ["pt", t("Portuguese")], ["ca", t("Catalan")], ["eu", t("Basque")], ["gl", t("Galician")], ["nl", t("Dutch")], ["ja", t("Japanese")], ["zh", t("Chinese")]].map(([v, l]) => h("option", { value: v, selected: v === s["ai.translateTarget"] }, l)));
  const out = $("#aiOut");
  const go = async (action) => {
    opts.replaceChildren();
    opts.classList.add("hidden");
    const text = await send("ai:composeText", { tabId });
    if (!text.trim()) return error(new Error(t("Write something in the message first (the quote and signature are ignored).")));
    const payload = { action, text, tone: tone.value, targetLanguage: lang.value };
    await runAI(payload, (st) => {
      if (st.loading) out.replaceChildren(h("div", {}, h("span", { class: "spinner" }), " ", t("Thinking…")));
      if (st.error) out.replaceChildren(h("div", { class: "error" }, st.error));
      if (st.confirm) out.replaceChildren(confirmBar(st.confirm, () => out.replaceChildren()));
      if (st.result !== undefined) {
        const apply = async () => { await send("ai:composeReplace", { tabId, text: ta.value }); toast(t("Text replaced")); };
        const ta = h("textarea", { rows: 10, style: { fontFamily: "var(--font)", fontSize: "13px" } }, st.result);
        if (!s["ai.previewBeforeApply"]) { ta.value = st.result; apply(); }
        out.replaceChildren(ta, h("div", { class: "row" },
          h("button", { class: "primary", onclick: apply }, t("Replace in message")),
          h("button", { onclick: () => navigator.clipboard.writeText(ta.value).then(() => toast(t("Copied"))) }, t("Copy")),
          h("button", { onclick: () => go(action) }, t("Try another version"))));
      }
    });
  };
  $("#aiActions").replaceChildren(...acts.map(([a, label]) => h("button", { class: "chip", onclick: () => {
    if (a === "tone" || a === "translate") {
      opts.replaceChildren(a === "tone" ? tone : lang, h("button", { class: "primary", onclick: () => go(a) }, t("Apply")));
      opts.classList.remove("hidden");
    } else go(a);
  } }, label)));
}

async function main() {
  s = await send("settings:get");
  const [tab] = await messenger.tabs.query({ active: true, currentWindow: true });
  tabId = tab.id;
  let any = false;
  if (s["sendLater.enabled"]) { initSchedule(); any = true; }
  if (s["followUp.enabled"]) { await initFollowUp(); any = true; }
  if (s["snippets.enabled"]) { await initSnippets(); any = true; }
  if (s["ai.enabled"]) { initAI(); any = true; }
  if (!any) {
    $("#none").classList.remove("hidden");
    $("#opts").onclick = (e) => { e.preventDefault(); send("ctx:options"); window.close(); };
  }
}

main().catch(error);
