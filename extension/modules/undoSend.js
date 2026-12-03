import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { matchesAddressList, uid } from "./util.js";
import { notify, recipientsOf, log } from "./tb.js";

const bypass = new Set();
const pending = new Map(); // token -> { resolve, timer, windowId, subject, tabId }

export function bypassUndo(tabId) { bypass.add(tabId); }
/** Forget a pending bypass (the send was stopped earlier, by the send checks). */
export function consumeBypass(tabId) { bypass.delete(tabId); }

export function pendingSends() {
  return [...pending.entries()].map(([token, p]) => ({ token, subject: p.subject, deadline: p.deadline }));
}

export function decide(token, decision) {
  const p = pending.get(token);
  if (!p) return false;
  clearTimeout(p.timer);
  pending.delete(token);
  if (p.windowId) messenger.windows.remove(p.windowId).catch(() => {});
  p.resolve(decision === "undo" ? { cancel: true } : {});
  return true;
}

export async function onBeforeSend(tab, details) {
  if (bypass.has(tab.id)) { bypass.delete(tab.id); return {}; }
  const s = await getSettings();
  if (!s["undoSend.enabled"]) return {};
  const excl = s["undoSend.excludeRecipients"];
  const rcpts = recipientsOf(details);
  if (excl.length && rcpts.length && rcpts.every((r) => matchesAddressList(r.email, excl))) return {};

  const seconds = s["undoSend.seconds"];
  const token = uid();
  const deadline = Date.now() + seconds * 1000;
  const subject = details.subject || t("(no subject)");
  log("holding send", subject, seconds);

  return new Promise(async (resolve) => {
    const entry = { resolve, deadline, subject, tabId: tab.id, timer: null, windowId: null };
    entry.timer = setTimeout(() => decide(token, "send"), seconds * 1000);
    pending.set(token, entry);
    if (s["undoSend.showWindow"]) {
      try {
        const url = messenger.runtime.getURL(
          `ui/undo/undo.html?token=${token}&deadline=${deadline}&sendNow=${s["undoSend.showSendNow"] ? 1 : 0}&subject=${encodeURIComponent(subject)}`
        );
        const w = await messenger.windows.create({ url, type: "popup", width: s["undoSend.windowWidth"], height: s["undoSend.windowHeight"], allowScriptsToClose: true });
        entry.windowId = w.id;
      } catch (e) { console.warn("undo window failed", e); }
    }
    if (s["undoSend.notify"]) await notify(t("Send on hold"), t("\"{subject}\" will be sent in {seconds} s. Open the palette to undo.", { subject, seconds }));
  });
}

// If the user closes the countdown window, treat it as "send" only when the deadline passes (the timer handles it).
if (typeof messenger !== "undefined") {
  messenger.windows?.onRemoved?.addListener((windowId) => {
    for (const p of pending.values()) if (p.windowId === windowId) p.windowId = null;
  });
}
