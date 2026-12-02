import { send, $, h, presetLabel } from "../common.js";
import { resolveWhen, formatWhen } from "../../modules/util.js";
import { t, initI18n, translateDom, locale } from "../../modules/i18n.js";

await initI18n();
translateDom();

const params = new URLSearchParams(location.search);
const ids = (params.get("ids") || "").split(",").filter(Boolean).map(Number);
let s;

const cfg = () => ({
  morningTime: s["general.morningTime"], workdayStart: s["general.workdayStart"], eveningTime: s["general.eveningTime"],
  weekendDay: Number(s["general.weekendDay"]), weekStartDay: Number(s["general.weekStartDay"]), skipWeekends: s["general.skipWeekends"], laterHours: s["snooze.laterHours"]
});

async function apply(when) {
  try {
    const r = await send("snooze:apply", { ids, when });
    $("#msg").replaceChildren(h("div", { class: "ok" }, t("Snoozed until {when}", { when: r.label })));
    setTimeout(() => window.close(), 700);
  } catch (e) { $("#msg").replaceChildren(h("div", { class: "error" }, e.message)); }
}

function preview() {
  const txt = $("#text").value.trim();
  const d = txt ? resolveWhen(txt, cfg()) : $("#date").value ? new Date($("#date").value) : null;
  $("#preview").textContent = d ? `→ ${formatWhen(d, locale())}` : txt ? t("Can't understand that date") : "";
  return d;
}

async function main() {
  s = await send("settings:get");
  $("#presets").replaceChildren(...s["snooze.presets"].map((p) => {
    const d = resolveWhen(p, cfg());
    return h("button", { title: d ? formatWhen(d, locale()) : "", onclick: () => apply(d ? d.getTime() : p) }, presetLabel(p), d ? h("div", { class: "muted", style: { fontSize: "11px" } }, formatWhen(d, locale())) : null);
  }));
  $("#text").addEventListener("input", preview);
  $("#date").addEventListener("input", () => { $("#text").value = ""; preview(); });
  $("#text").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#go").click(); if (e.key === "Escape") window.close(); });
  $("#go").onclick = () => { const d = preview(); if (d) apply(d.getTime()); };
  $("#cancel").onclick = () => window.close();
}

main();
