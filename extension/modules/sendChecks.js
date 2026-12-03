// Send checks: look over an outgoing message in compose.onBeforeSend and, if something looks
// wrong, hold the send until the user chooses "Send anyway" or "Go back".
import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { htmlToText, splitComposeHtml, splitComposePlain, uid, domainOf } from "./util.js";
import { recipientsOf, myAddresses, log } from "./tb.js";
import { runChecks } from "./sendChecks-core.js";

const bypass = new Set();
const pending = new Map(); // token -> { resolve, windowId, issues, subject }

/** Skip the checks for the next send of this compose tab (scheduled sends, automatic mails). */
export function bypassChecks(tabId) { bypass.add(tabId); }

export function pendingChecks() {
  return [...pending.entries()].map(([token, p]) => ({ token, subject: p.subject, issues: p.issues.map((i) => i.text) }));
}

export function getPending(token) {
  const p = pending.get(token);
  return p ? { subject: p.subject, issues: p.issues.map((i) => i.text) } : null;
}

export function decide(token, decision) {
  const p = pending.get(token);
  if (!p) return false;
  pending.delete(token);
  if (p.windowId) messenger.windows.remove(p.windowId).catch(() => {});
  p.resolve(decision === "send" ? {} : { cancel: true });
  return true;
}

async function ownText(details) {
  if (details.isPlainText) return splitComposePlain(details.plainTextBody || "").editable;
  const { editable } = splitComposeHtml(details.body || "");
  return htmlToText(editable);
}

async function attachmentCount(tabId, details) {
  try { return (await messenger.compose.listAttachments(tabId)).length; }
  catch { return (details.attachments || []).length; }
}

export async function inspect(tab, details, s) {
  const recipients = recipientsOf(details);
  const toCc = [...(details.to || []), ...(details.cc || [])].length;
  const mine = await myAddresses();
  return runChecks({
    subject: details.subject || "",
    text: await ownText(details),
    recipients,
    toCc,
    attachments: await attachmentCount(tab.id, details),
    myDomains: [...new Set([...mine].map(domainOf).filter(Boolean))]
  }, s, t);
}

/** compose.onBeforeSend: returns {} to continue or { cancel: true } to go back to the draft. */
export async function onBeforeSend(tab, details) {
  if (bypass.has(tab.id)) { bypass.delete(tab.id); return {}; }
  const s = await getSettings();
  if (!s["sendChecks.enabled"]) return {};
  const issues = await inspect(tab, details, s).catch((e) => { console.warn("send checks", e); return []; });
  if (!issues.length) return {};
  log("send checks", issues);
  const token = uid();
  const subject = details.subject || t("(no subject)");
  return new Promise(async (resolve) => {
    const entry = { resolve, windowId: null, issues, subject };
    pending.set(token, entry);
    try {
      const w = await messenger.windows.create({
        url: messenger.runtime.getURL(`ui/checks/checks.html?token=${token}`),
        type: "popup", width: 460, height: Math.min(560, 190 + issues.length * 48), allowScriptsToClose: true
      });
      entry.windowId = w.id;
    } catch (e) {
      console.warn("send checks window failed", e);
      decide(token, "send"); // never block sending because the window could not open
    }
  });
}

// Closing the window without choosing means "go back": it is the safe choice.
if (typeof messenger !== "undefined") {
  messenger.windows?.onRemoved?.addListener((windowId) => {
    for (const [token, p] of pending) if (p.windowId === windowId) { p.windowId = null; decide(token, "back"); }
  });
}
