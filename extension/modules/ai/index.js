import { getSettings } from "../settings.js";
import { fillTemplate, htmlToText, normalizeSubject, parseAddress, splitComposeHtml, splitComposePlain, textToHtml } from "../util.js";
import { getBodies, collect, identityInfo } from "../tb.js";
import * as anthropic from "./anthropic.js";
import * as apple from "./apple.js";
import * as ollama from "./ollama.js";

const PROVIDERS = { anthropic, apple, ollama };
const LANG = { auto: "el mismo idioma del correo", es: "español", en: "inglés", fr: "francés", de: "alemán", it: "italiano", pt: "portugués", ca: "catalán", eu: "euskera", gl: "gallego", nl: "neerlandés", ja: "japonés", zh: "chino" };
const TONE = { neutral: "neutral", formal: "formal", friendly: "cercano y amable", concise: "conciso y directo", persuasive: "persuasivo", empathetic: "empático" };
const LENGTH = { short: "1-2 frases", medium: "3-5 viñetas breves", long: "un resumen detallado con viñetas" };

const MESSAGE_ACTIONS = ["summarize", "threadSummary", "smartReplies", "draftReply", "extractActions", "followUpNudge"];
const TEXT_ACTIONS = ["improve", "proofread", "shorten", "tone", "translate"];
const FEATURE_OF = { followUpNudge: null };

export class ConfirmNeeded extends Error { constructor(provider) { super("CONFIRM_CLOUD"); this.code = "CONFIRM_CLOUD"; this.provider = provider; } }

export async function isCloud(s) {
  return s["ai.provider"] === "anthropic" || (s["ai.provider"] === "apple" && s["ai.apple.model"] === "privateCloud");
}

export async function confirmCloudForSession() { await messenger.storage.session.set({ aiCloudConfirmed: true }); }

async function messageText(messageId) {
  const m = await messenger.messages.get(messageId);
  const { html, text } = await getBodies(messageId);
  const body = (text || htmlToText(html)).split("\n").filter((l) => !/^>/.test(l)).join("\n").trim();
  return { header: m, text: `De: ${m.author}\nPara: ${(m.recipients || []).join(", ")}\nFecha: ${new Date(m.date).toLocaleString()}\nAsunto: ${m.subject}\n\n${body}` };
}

async function threadText(messageId, s) {
  const m = await messenger.messages.get(messageId);
  const norm = normalizeSubject(m.subject);
  const since = new Date(Date.now() - s["ai.threadDays"] * 86_400_000);
  let msgs = norm ? await collect(messenger.messages.query({ subject: norm.slice(0, 60), fromDate: since }), 400) : [m];
  msgs = msgs.filter((x) => normalizeSubject(x.subject) === norm);
  const seen = new Set();
  msgs = msgs.filter((x) => (seen.has(x.headerMessageId) ? false : seen.add(x.headerMessageId)));
  msgs.sort((a, b) => new Date(a.date) - new Date(b.date));
  msgs = msgs.slice(-s["ai.threadMaxMessages"]);
  const parts = [];
  for (const x of msgs) parts.push((await messageText(x.id)).text);
  return { count: msgs.length, text: parts.map((p, i) => `<email index="${i + 1}">\n${p}\n</email>`).join("\n\n") };
}

function enforceLimit(text, s) {
  const max = s["ai.maxInputChars"];
  if (text.length <= max) return { text, note: "" };
  if (s["ai.overLimit"] === "truncate") return { text: text.slice(0, max), note: `\n\n[Aviso: la entrada se recortó de ${text.length} a ${max} caracteres]` };
  throw new Error(`El contenido tiene ${text.length} caracteres y supera el máximo configurado (${max}). Súbelo en Opciones › Asistente IA o elige «Recortar».`);
}

/**
 * opts: { messageId, text, instruction, tone, targetLanguage, confirmed }
 * Returns string (or array of strings for smartReplies).
 */
export async function runAction(action, opts = {}) {
  const s = await getSettings();
  if (!s["ai.enabled"]) throw new Error("El asistente IA está desactivado en las opciones.");
  const feature = FEATURE_OF[action] === null ? null : `ai.feature.${action}`;
  if (feature && s[feature] === false) throw new Error("Esta función de IA está desactivada en las opciones.");
  if (!MESSAGE_ACTIONS.includes(action) && !TEXT_ACTIONS.includes(action)) throw new Error(`Acción desconocida: ${action}`);

  if (s["ai.confirmCloud"] && (await isCloud(s)) && !opts.confirmed) {
    const ok = (await messenger.storage.session.get("aiCloudConfirmed")).aiCloudConfirmed;
    if (!ok) throw new ConfirmNeeded(s["ai.provider"]);
  }

  let myName = "";
  try { const a = (await messenger.accounts.list(false))[0]; myName = a?.identities?.[0]?.name || ""; } catch { /* */ }
  if (opts.identityId) myName = (await identityInfo(opts.identityId)).name || myName;

  const vars = {
    language: LANG[s["ai.language"]], tone: TONE[opts.tone || s["ai.tone"]] || opts.tone || TONE.neutral,
    length: LENGTH[s["ai.summaryLength"]], count: s["ai.smartReplyCount"], myName: myName || "el usuario",
    instruction: opts.instruction || "Responde de forma adecuada.",
    targetLanguage: LANG[opts.targetLanguage || s["ai.translateTarget"]] || opts.targetLanguage
  };
  const task = fillTemplate(s[`ai.prompt.${action}`], vars);

  let content;
  if (action === "threadSummary") {
    const t = await threadText(opts.messageId, s);
    content = `${task}\n\nConversación (${t.count} mensajes):\n${t.text}`;
  } else if (MESSAGE_ACTIONS.includes(action)) {
    content = `${task}\n\n<email>\n${(await messageText(opts.messageId)).text}\n</email>`;
  } else {
    content = `${task}\n\n<texto>\n${opts.text || ""}\n</texto>`;
  }
  const { text: limited, note } = enforceLimit(content, s);
  const provider = PROVIDERS[s["ai.provider"]];
  const out = (await provider.generate({ system: s["ai.prompt.system"], prompt: limited, settings: s })) + note;

  if (action === "smartReplies") {
    const m = /\[[\s\S]*\]/.exec(out);
    try { const arr = JSON.parse(m ? m[0] : out); if (Array.isArray(arr)) return arr.map(String).slice(0, s["ai.smartReplyCount"]); } catch { /* fallthrough */ }
    return out.split("\n").map((l) => l.replace(/^[-*\d.)\s"]+|"$/g, "").trim()).filter(Boolean).slice(0, s["ai.smartReplyCount"]);
  }
  return out.replace(/^<texto>\s*|\s*<\/texto>$/g, "");
}

/** Read the user-written part of a compose body. */
export async function composeEditableText(tabId) {
  const d = await messenger.compose.getComposeDetails(tabId);
  if (d.isPlainText) return splitComposePlain(d.plainTextBody || "").editable.trim();
  return htmlToText(splitComposeHtml(d.body || "").editable);
}

/** Replace the user-written part of a compose body, keeping quote and signature. */
export async function replaceComposeEditable(tabId, newText) {
  const d = await messenger.compose.getComposeDetails(tabId);
  if (d.isPlainText) {
    const { tail } = splitComposePlain(d.plainTextBody || "");
    await messenger.compose.setComposeDetails(tabId, { plainTextBody: newText + (tail ? "\n\n" + tail : "") });
  } else {
    const { head, tail } = splitComposeHtml(d.body || "");
    await messenger.compose.setComposeDetails(tabId, { body: head + textToHtml(newText) + tail });
  }
}

export async function replyWith(messageId, text, replyType = "replyToSender") {
  const tab = await messenger.compose.beginReply(messageId, replyType);
  const { insertIntoCompose } = await import("../snippets.js");
  await insertIntoCompose(tab.id, text, "top");
  return tab.id;
}

export async function testProvider() {
  const s = await getSettings();
  if (s["ai.provider"] === "apple") {
    const st = await apple.status(s);
    if (!st.ok) throw new Error(st.error || "Helper no disponible");
  }
  const provider = PROVIDERS[s["ai.provider"]];
  return provider.generate({ system: "Responde solo con la palabra OK.", prompt: "Di OK.", settings: { ...s, "ai.anthropic.maxTokens": 2000, "ai.apple.maxTokens": 50 } });
}

export { parseAddress };
