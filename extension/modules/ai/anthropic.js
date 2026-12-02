import Anthropic from "../../vendor/anthropic.mjs";

// Models that accept the server-side `fallbacks` parameter.
const FALLBACK_MODELS = /^claude-(opus-5-5|opus-5|sonnet-5-5|fable-5(-1|-2)?)$/;
// Models that reject `output_config.effort`.
const NO_EFFORT = /^claude-(haiku-4-5|sonnet-4-5|3)/;

export async function generate({ system, prompt, settings: s }) {
  const apiKey = s["ai.anthropic.apiKey"];
  if (!apiKey) throw new Error("Falta la API key de Claude (Opciones › Asistente IA).");
  const model = s["ai.anthropic.model"] || "claude-opus-5-5";
  const client = new Anthropic({
    apiKey,
    dangerouslyAllowBrowser: true, // runs inside the extension's privileged background page
    timeout: s["ai.anthropic.timeoutSeconds"] * 1000,
    maxRetries: 2
  });
  const params = {
    model,
    max_tokens: s["ai.anthropic.maxTokens"],
    system,
    messages: [{ role: "user", content: prompt }]
  };
  if (!NO_EFFORT.test(model)) params.output_config = { effort: s["ai.anthropic.effort"] };

  let response;
  try {
    if (s["ai.anthropic.fallbacks"] && FALLBACK_MODELS.test(model)) {
      response = await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
    } else {
      response = await client.messages.create(params);
    }
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error("API key de Claude no válida.");
    if (e instanceof Anthropic.PermissionDeniedError) throw new Error("La API key no tiene acceso a este modelo.");
    if (e instanceof Anthropic.NotFoundError) throw new Error(`Modelo no encontrado: ${model}`);
    if (e instanceof Anthropic.RateLimitError) throw new Error("Límite de uso de Claude alcanzado. Inténtalo en un momento.");
    if (e instanceof Anthropic.BadRequestError) throw new Error(`Petición rechazada por la API: ${e.message}`);
    if (e instanceof Anthropic.APIConnectionError) throw new Error("No se pudo conectar con la API de Claude.");
    if (e instanceof Anthropic.APIError) throw new Error(`Error de la API de Claude (${e.status ?? "?"}): ${e.message}`);
    throw e;
  }

  if (response.stop_reason === "refusal") {
    const why = response.stop_details?.explanation || response.stop_details?.category || "";
    throw new Error(`Claude ha declinado la petición${why ? `: ${why}` : ""}.`);
  }
  let text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  if (response.stop_reason === "max_tokens") text += "\n\n[Respuesta cortada: sube «Tokens máximos de salida» en las opciones]";
  return text;
}
