import { send, $ } from "../common.js";
import { t, initI18n, translateDom } from "../../modules/i18n.js";

await initI18n();
translateDom();

const p = new URLSearchParams(location.search);
const token = p.get("token");
const deadline = Number(p.get("deadline"));
const total = Math.max(1, deadline - Date.now());
$("#subject").textContent = p.get("subject") || "";
if (p.get("sendNow") !== "1") $("#now").classList.add("hidden");

const decide = async (decision) => { await send("undo:decide", { token, decision }); window.close(); };
$("#undo").onclick = () => decide("undo");
$("#now").onclick = () => decide("send");
document.addEventListener("keydown", (e) => { if (e.key === "Escape" || (e.key === "z" && (e.metaKey || e.ctrlKey))) decide("undo"); });

function tick() {
  const left = deadline - Date.now();
  $("#countdown").textContent = `✉️ ${t("Sending in {s} s", { s: Math.max(0, Math.ceil(left / 1000)) })}`;
  $("#fill").style.width = `${Math.max(0, (left / total) * 100)}%`;
  if (left <= 0) return window.close();
  requestAnimationFrame(tick);
}
tick();
$("#undo").focus();
