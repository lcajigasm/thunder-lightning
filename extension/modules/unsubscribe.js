import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress } from "./util.js";
import { parseListUnsubscribe, parseMailto } from "./detect.js";
import { log, notify, collect, getHeaders, header, inboxFolders } from "./tb.js";
import { bypassUndo } from "./undoSend.js";
import { bypassChecks } from "./sendChecks.js";

export async function infoForMessage(messageId) {
  const h = await getHeaders(messageId);
  return parseListUnsubscribe(header(h, "list-unsubscribe"), header(h, "list-unsubscribe-post"));
}

export async function scan(progress = () => {}) {
  const s = await getSettings();
  if (!s["unsubscribe.enabled"]) throw new Error(t("The subscription manager is turned off."));
  const inboxes = await inboxFolders();
  const since = new Date(Date.now() - s["unsubscribe.scanDays"] * 86_400_000);
  const msgs = await collect(messenger.messages.query({ folderId: inboxes.map((f) => f.id), fromDate: since }), s["unsubscribe.scanMax"]);
  const senders = {};
  let i = 0;
  for (const m of msgs) {
    if (++i % 50 === 0) progress(i, msgs.length);
    const from = parseAddress(m.author);
    if (!from.email) continue;
    let entry = senders[from.email];
    if (entry && entry.unsub) { entry.count++; entry.unread += m.read ? 0 : 1; entry.messageIds.push(m.id); continue; }
    const info = await infoForMessage(m.id).catch(() => null);
    if (!info?.any && !entry) continue;
    entry = entry || { email: from.email, name: from.name, count: 0, unread: 0, messageIds: [], lastSubject: m.subject, lastDate: m.date };
    entry.count++; entry.unread += m.read ? 0 : 1; entry.messageIds.push(m.id);
    if (info?.any) entry.unsub = info;
    senders[from.email] = entry;
  }
  const list = Object.values(senders).filter((e) => e.unsub && e.count >= s["unsubscribe.minMessages"]).sort((a, b) => b.count - a.count);
  return { scanned: msgs.length, senders: list };
}

async function afterUnsubscribe(email, messageIds, s) {
  if (messageIds?.length) {
    if (s["unsubscribe.after"] === "read") for (const id of messageIds) await messenger.messages.update(id, { read: true }).catch(() => {});
    if (s["unsubscribe.after"] === "archive") await messenger.messages.archive(messageIds).catch(() => {});
    if (s["unsubscribe.after"] === "trash") await messenger.messages.delete(messageIds, { deletePermanently: false }).catch(() => {});
  }
  if (s["unsubscribe.blockAfter"]) {
    const { setDecision } = await import("./screener.js");
    await setDecision(email, "block").catch(() => {});
  }
}

/** Must be called from a page context with a user gesture when host permission is missing. */
export async function unsubscribe({ email, unsub, messageIds = [] }) {
  const s = await getSettings();
  if (!s["unsubscribe.enabled"]) throw new Error(t("Turned off in the options"));
  let method = null;
  if (unsub.oneClick && s["unsubscribe.preferOneClick"]) {
    const origin = new URL(unsub.https).origin + "/*";
    const granted = await messenger.permissions.contains({ origins: [origin] }).catch(() => false)
      || await messenger.permissions.contains({ origins: ["<all_urls>"] }).catch(() => false);
    if (granted) {
      const res = await fetch(unsub.https, {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click", credentials: "omit", redirect: "follow"
      });
      if (res.ok || (res.status >= 300 && res.status < 400)) method = "one-click";
      else log("one-click failed", res.status);
    } else {
      log("no host permission for one-click", origin);
    }
  }
  if (!method && unsub.mailto && s["unsubscribe.allowMailto"]) {
    const mt = parseMailto(unsub.mailto);
    const tab = await messenger.compose.beginNew(undefined, { to: [mt.to], subject: mt.subject, plainTextBody: mt.body, isPlainText: true });
    if (s["unsubscribe.mailtoAutoSend"]) { bypassUndo(tab.id); bypassChecks(tab.id); await messenger.compose.sendMessage(tab.id, { mode: "sendNow" }); method = "mailto-sent"; }
    else method = "mailto-compose";
  }
  if (!method && unsub.http && s["unsubscribe.allowHttp"]) {
    await messenger.windows.openDefaultBrowser(unsub.http);
    method = "browser";
  }
  if (!method) throw new Error(t("Your options allow no unsubscribe method for this sender."));
  await afterUnsubscribe(email, messageIds, s);
  const done = {
    "one-click": () => t("{email}: unsubscribed (one click)", { email }),
    "mailto-sent": () => t("{email}: unsubscribe email sent", { email }),
    "mailto-compose": () => t("{email}: review and send the unsubscribe email", { email }),
    browser: () => t("{email}: finish unsubscribing in the browser", { email })
  }[method];
  await notify(t("Unsubscribe"), done());
  return method;
}

export async function messagesFromSender(email) {
  const inboxes = await inboxFolders();
  const list = await collect(messenger.messages.query({ folderId: inboxes.map((f) => f.id), author: email }), 5000);
  return list.filter((m) => parseAddress(m.author).email === email).map((m) => m.id);
}
