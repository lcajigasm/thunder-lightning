// Apple Intelligence via a native messaging host (native/apple-intelligence).
export async function generate({ system, prompt, settings: s }) {
  const host = s["ai.apple.hostName"];
  let res;
  try {
    res = await messenger.runtime.sendNativeMessage(host, {
      action: "generate",
      model: s["ai.apple.model"],
      instructions: system,
      prompt,
      temperature: s["ai.apple.temperature"],
      maxTokens: s["ai.apple.maxTokens"]
    });
  } catch (e) {
    throw new Error(
      `No se pudo contactar con el helper de Apple Intelligence ("${host}"). ` +
      `Instálalo con native/apple-intelligence/install.sh. Detalle: ${e.message || e}`
    );
  }
  if (!res?.ok) throw new Error(`Apple Intelligence: ${res?.error || "error desconocido"}`);
  return String(res.text || "").trim();
}

export async function status(settings) {
  try {
    return await messenger.runtime.sendNativeMessage(settings["ai.apple.hostName"], { action: "status" });
  } catch (e) {
    return { ok: false, error: String(e.message || e) };
  }
}
