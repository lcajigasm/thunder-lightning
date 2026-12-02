import { send, $ } from "../common.js";
$("#opts").onclick = () => send("ctx:options");
$("#reclass").onclick = async () => {
  $("#msg").textContent = "Clasificando…";
  try { const r = await send("split:reclassify"); $("#msg").textContent = `${r.total} mensajes clasificados ✓`; }
  catch (e) { $("#msg").textContent = e.message; }
};
