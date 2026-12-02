import { send, $ } from "../common.js";
import { t, initI18n, translateDom } from "../../modules/i18n.js";

await initI18n();
translateDom();

$("#opts").onclick = () => send("ctx:options");
$("#reclass").onclick = async () => {
  $("#msg").textContent = t("Sorting…");
  try { const r = await send("split:reclassify"); $("#msg").textContent = `${t("Messages sorted: {n}", { n: r.total })} ✓`; }
  catch (e) { $("#msg").textContent = e.message; }
};
