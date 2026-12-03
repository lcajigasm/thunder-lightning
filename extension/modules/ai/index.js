import { getSettings } from "../settings.js";
import { t } from "../i18n.js";
import { fillTemplate, htmlToText, normalizeSubject, parseAddress, splitComposeHtml, splitComposePlain, textToHtml } from "../util.js";
import { getBodies, collect, identityInfo } from "../tb.js";
import * as anthropic from "./anthropic.js";
import * as apple from "./apple.js";
import * as ollama from "./ollama.js";

const PROVIDERS = { anthropic, apple, ollama };
// Values interpolated into prompts. They are for the model, so they stay in English (never t()).
const LANG = {
  auto: "the same language as the email", es: "Spanish", en: "English", fr: "French", de: "German", it: "Italian",
  pt: "Portuguese", ca: "Catalan", eu: "Basque", gl: "Galician", nl: "Dutch", ja: "Japanese", zh: "Chinese"
};
const TONE = { neutral: "neutral", formal: "formal", friendly: "warm and friendly", concise: "concise and direct", persuasive: "persuasive", empathetic: "empathetic" };
const LENGTH = { short: "1-2 sentences", medium: "3-5 short bullet points", long: "a detailed summary with bullet points" };

const MESSAGE_ACTIONS = ["summarize", "threadSummary", "smartReplies", "draftReply", "extractActions", "followUpNudge"];
const TEXT_ACTIONS = ["improve", "proofread", "shorten", "tone", "translate"];
const FEATURE_OF = { followUpNudge: null };

export class ConfirmNeeded extends Error { constructor(provider) { super("CONFIRM_CLOUD"); this.code = "CONFIRM_CLOUD"; this.provider = provider; } }

export async function isCloud(s) {
  return s["ai.provider"] === "anthropic" || (s["ai.provider"] === "apple" && s["ai.apple.model"] === "privateCloud");
}

export async function confirmCloudForSession() { await messenger.storage.session.set({ aiCloudConfirmed: true }); }

export async function messageText(messageId) {
  const m = await messenger.messages.get(messageId);
  const { html, text } = await getBodies(messageId);
  const body = (text || htmlToText(html)).split("\n").filter((l) => !/^>/.test(l)).join("\n").trim();
  return { header: m, text: `From: ${m.author}\nTo: ${(m.recipients || []).join(", ")}\nDate: ${new Date(m.date).toString()}\nSubject: ${m.subject}\n\n${body}` };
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
  if (s["ai.overLimit"] === "truncate") return { text: text.slice(0, max), note: "\n\n" + t("[Note: the input was truncated from {from} to {to} characters]", { from: text.length, to: max }) };
  throw new Error(t("The content has {length} characters and exceeds the configured maximum ({max}). Raise it in Options › AI assistant or choose “Truncate and note it in the result”.", { length: text.length, max }));
}

/**
 * opts: { messageId, text, instruction, tone, targetLanguage, confirmed }
 * Returns string (or array of strings for smartReplies).
 */
export async function runAction(action, opts = {}) {
  const s = await getSettings();
  if (!s["ai.enabled"]) throw new Error(t("The AI assistant is turned off in the options."));
  const feature = FEATURE_OF[action] === null ? null : `ai.feature.${action}`;
  if (feature && s[feature] === false) throw new Error(t("This AI feature is turned off in the options."));
  if (!MESSAGE_ACTIONS.includes(action) && !TEXT_ACTIONS.includes(action)) throw new Error(t("Unknown action: {action}", { action }));

  if (s["ai.confirmCloud"] && (await isCloud(s)) && !opts.confirmed) {
    const ok = (await messenger.storage.session.get("aiCloudConfirmed")).aiCloudConfirmed;
    if (!ok) throw new ConfirmNeeded(s["ai.provider"]);
  }

  let myName = "";
  try { const a = (await messenger.accounts.list(false))[0]; myName = a?.identities?.[0]?.name || ""; } catch { /* */ }
  if (opts.identityId) myName = (await identityInfo(opts.identityId)).name || myName;

  const vars = {
    language: LANG[s["ai.language"]], tone: TONE[opts.tone || s["ai.tone"]] || opts.tone || TONE.neutral,
    length: LENGTH[s["ai.summaryLength"]], count: s["ai.smartReplyCount"], myName: myName || "the user",
    instruction: opts.instruction || "Reply appropriately.",
    targetLanguage: LANG[opts.targetLanguage || s["ai.translateTarget"]] || opts.targetLanguage
  };
  const task = fillTemplate(s[`ai.prompt.${action}`], vars);

  let content;
  if (action === "threadSummary") {
    const th = await threadText(opts.messageId, s);
    content = `${task}\n\nConversation (${th.count} messages):\n${th.text}`;
  } else if (MESSAGE_ACTIONS.includes(action)) {
    content = `${task}\n\n<email>\n${(await messageText(opts.messageId)).text}\n</email>`;
  } else {
    content = `${task}\n\n<text>\n${opts.text || ""}\n</text>`;
  }
  const { text: limited, note } = enforceLimit(content, s);
  const provider = PROVIDERS[s["ai.provider"]];
  const out = (await provider.generate({ system: s["ai.prompt.system"], prompt: limited, settings: s })) + note;

  if (action === "smartReplies") {
    const m = /\[[\s\S]*\]/.exec(out);
    try { const arr = JSON.parse(m ? m[0] : out); if (Array.isArray(arr)) return arr.map(String).slice(0, s["ai.smartReplyCount"]); } catch { /* fallthrough */ }
    return out.split("\n").map((l) => l.replace(/^[-*\d.)\s"]+|"$/g, "").trim()).filter(Boolean).slice(0, s["ai.smartReplyCount"]);
  }
  return out.replace(/^<text(?:o)?>\s*|\s*<\/text(?:o)?>$/g, "");
}

/**
 * Run a prompt with nobody there to confirm it (new mail, background jobs). Returns null when AI is
 * off, or when the provider is a cloud service and allowCloud is false. Rejects on timeout.
 */
export async function generateUnattended(prompt, { allowCloud = false, timeoutMs = 15000, maxTokens = 120 } = {}) {
  const s = await getSettings();
  if (!s["ai.enabled"] || ((await isCloud(s)) && !allowCloud)) return null;
  const provider = PROVIDERS[s["ai.provider"]];
  const settings = { ...s, "ai.anthropic.maxTokens": Math.max(2000, maxTokens), "ai.apple.maxTokens": maxTokens };
  let timer;
  return Promise.race([
    provider.generate({ system: s["ai.prompt.system"], prompt, settings }),
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), timeoutMs); })
  ]).finally(() => clearTimeout(timer));
}

/**
 * One-sentence summary for a new-mail notification. Returns null when AI is off, or when the
 * provider is a cloud service and allowCloud is false (nobody is there to confirm a notification).
 */
export async function notificationSummary(messageId, { allowCloud = false, timeoutMs = 15000 } = {}) {
  const s = await getSettings();
  if (!s["ai.enabled"] || ((await isCloud(s)) && !allowCloud)) return null;
  const { text } = await messageText(messageId);
  const prompt = "In one sentence of at most 25 words, say what this email is about and what, if anything, it asks of the reader. " +
    `Language: ${LANG[s["ai.language"]]}. Return only the sentence.\n\n<email>\n${text.slice(0, 8000)}\n</email>`;
  const out = await generateUnattended(prompt, { allowCloud, timeoutMs, maxTokens: 120 });
  return String(out || "").trim().split("\n").find(Boolean)?.replace(/^["“]|["”]$/g, "") || null;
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
    if (!st.ok) throw new Error(st.error || t("Helper not available"));
  }
  const provider = PROVIDERS[s["ai.provider"]];
  return provider.generate({ system: "Reply with the single word OK.", prompt: "Say OK.", settings: { ...s, "ai.anthropic.maxTokens": 2000, "ai.apple.maxTokens": 50 } });
}

export { parseAddress };
