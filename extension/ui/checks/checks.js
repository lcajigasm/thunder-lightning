import { send, $, h } from "../common.js";
import { initI18n, translateDom } from "../../modules/i18n.js";

await initI18n();
translateDom();

const token = new URLSearchParams(location.search).get("token");
const info = await send("checks:get", { token });
if (!info) window.close();
else {
  $("#subject").textContent = info.subject;
  $("#issues").replaceChildren(...info.issues.map((text) => h("li", {}, text)));
}

const decide = async (decision) => { await send("checks:decide", { token, decision }); window.close(); };
$("#back").onclick = () => decide("back");
$("#send").onclick = () => decide("send");
document.addEventListener("keydown", (e) => { if (e.key === "Escape") decide("back"); });
$("#back").focus();
