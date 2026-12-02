import { t } from "../i18n.js";

// Local models through Ollama's native /api/chat endpoint.
export async function generate({ system, prompt, settings: s }) {
  const base = String(s["ai.ollama.baseUrl"]).replace(/\/+$/, "");
  let res;
  try {
    res = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: s["ai.ollama.model"],
        stream: false,
        options: { temperature: s["ai.ollama.temperature"] },
        messages: [{ role: "system", content: system }, { role: "user", content: prompt }]
      })
    });
  } catch (e) {
    throw new Error(t("Could not connect to Ollama at {url}. Is it running, and has access permission been granted? ({message})", { url: base, message: e.message }));
  }
  if (!res.ok) throw new Error(t("Ollama responded {status}: {body}", { status: res.status, body: await res.text().catch(() => "") }));
  const data = await res.json();
  return String(data?.message?.content || "").trim();
}
