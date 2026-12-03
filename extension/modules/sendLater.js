import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { resolveWhen, formatWhen, uid } from "./util.js";
import { timeConfig } from "./snooze.js";
import { log, notify, getState, updateState, findByHeaderMessageId } from "./tb.js";
import { bypassUndo } from "./undoSend.js";
import { bypassChecks } from "./sendChecks.js";
import { registerFollowUp } from "./followUp.js";

const KEY = "scheduled";
const inFlight = new Set();

export async function listScheduled() { return Object.values(await getState(KEY, {})).sort((a, b) => a.sendAt - b.sendAt); }

export async function schedule(tabId, when, { followUpDays = 0 } = {}) {
  const s = await getSettings();
  if (!s["sendLater.enabled"]) throw new Error(t("Send later is turned off in the options."));
  const cfg = timeConfig(s);
  const sendAt = resolveWhen(when, cfg);
  if (!sendAt || sendAt.getTime() <= Date.now() + 30_000) throw new Error(t("Pick a time at least 1 minute in the future."));
  const details = await messenger.compose.getComposeDetails(tabId);
  if (!(details.to || []).length && !(details.cc || []).length && !(details.bcc || []).length) throw new Error(t("Add at least one recipient."));
  if (s["sendLater.markHeader"]) {
    const headers = (details.customHeaders || []).filter((h) => h.name.toLowerCase() !== "x-tl-send-at");
    headers.push({ name: "X-TL-Send-At", value: new Date(sendAt).toISOString() });
    await messenger.compose.setComposeDetails(tabId, { customHeaders: headers });
  }
  const saved = await messenger.compose.saveMessage(tabId, { mode: "draft" });
  const draft = saved.messages[0];
  const id = uid();
  const item = {
    id, sendAt: sendAt.getTime(), createdAt: Date.now(), subject: details.subject || t("(no subject)"),
    to: (details.to || []).join(", "), headerMessageId: draft.headerMessageId, draftFolderId: draft.folder.id,
    identityId: details.identityId, attempts: 0, followUpDays: Number(followUpDays) || 0, status: "scheduled"
  };
  await updateState(KEY, {}, (all) => { all[id] = item; return all; });
  await messenger.alarms.create(`send:${id}`, { when: item.sendAt });
  if (s["sendLater.closeCompose"]) await messenger.tabs.remove(tabId).catch(() => {});
  log("scheduled", item);
  return { id, label: formatWhen(sendAt) };
}

export async function cancelScheduled(id) {
  await updateState(KEY, {}, (all) => { delete all[id]; return all; });
  await messenger.alarms.clear(`send:${id}`);
}

export async function reschedule(id, when) {
  const s = await getSettings();
  const d = resolveWhen(when, timeConfig(s));
  if (!d) throw new Error(t("Invalid date"));
  await updateState(KEY, {}, (all) => { if (all[id]) { all[id].sendAt = d.getTime(); all[id].status = "scheduled"; } return all; });
  await messenger.alarms.create(`send:${id}`, { when: d.getTime() });
}

export async function openDraft(id) {
  const item = (await getState(KEY, {}))[id];
  if (!item) return;
  const draft = await findByHeaderMessageId(item.headerMessageId, item.draftFolderId);
  if (!draft) throw new Error(t("Draft not found"));
  await cancelScheduled(id);
  await messenger.compose.beginNew(draft.id);
}

export async function sendNow(id, { missedCheck = false } = {}) {
  if (inFlight.has(id)) return;
  const s = await getSettings();
  const all = await getState(KEY, {});
  const item = all[id];
  if (!item) return;

  if (missedCheck && Date.now() - item.sendAt > s["sendLater.missedGraceMinutes"] * 60_000) {
    if (s["sendLater.missed"] === "skip") {
      await cancelScheduled(id);
      await notify(t("Scheduled send missed"), t("\"{subject}\" stayed in Drafts because Thunderbird was closed.", { subject: item.subject }));
      return;
    }
    if (s["sendLater.missed"] === "ask" && item.status !== "confirmed") {
      if (item.status !== "missed") {
        await updateState(KEY, {}, (a) => { if (a[id]) a[id].status = "missed"; return a; });
        await notify(t("Scheduled send pending"), t("\"{subject}\" was not sent on time. Open it in the dashboard to send or cancel it.", { subject: item.subject }));
      }
      return;
    }
  }

  inFlight.add(id);
  let tab;
  try {
    const draft = await findByHeaderMessageId(item.headerMessageId, item.draftFolderId);
    if (!draft) throw new Error(t("Draft not found (was it deleted or edited?)"));
    tab = await messenger.compose.beginNew(draft.id);
    const details = await messenger.compose.getComposeDetails(tab.id);
    const headers = (details.customHeaders || []).filter((h) => h.name.toLowerCase() !== "x-tl-send-at");
    await messenger.compose.setComposeDetails(tab.id, { customHeaders: headers });
    if (!s["sendLater.respectUndoSend"]) bypassUndo(tab.id);
    if (s["sendChecks.skipScheduled"]) bypassChecks(tab.id);
    const res = await messenger.compose.sendMessage(tab.id, { mode: "sendNow" });
    // Thunderbird normally removes the draft after sending an edited draft; make sure.
    const leftover = await findByHeaderMessageId(item.headerMessageId, item.draftFolderId).catch(() => null);
    if (leftover) await messenger.messages.delete([leftover.id], { deletePermanently: false }).catch(() => {});
    await cancelScheduled(id);
    if (item.followUpDays > 0 && res?.headerMessageId) {
      await registerFollowUp({ headerMessageId: res.headerMessageId, subject: item.subject, to: item.to, days: item.followUpDays });
    }
    if (s["sendLater.notifyOnSent"]) await notify(t("Message sent"), item.subject);
  } catch (e) {
    console.error("scheduled send failed", e);
    if (tab) await messenger.tabs.remove(tab.id).catch(() => {});
    const attempts = (item.attempts || 0) + 1;
    if (s["sendLater.retry"] && attempts <= s["sendLater.maxRetries"]) {
      const next = Date.now() + s["sendLater.retryMinutes"] * 60_000;
      await updateState(KEY, {}, (a) => { if (a[id]) { a[id].attempts = attempts; a[id].sendAt = next; a[id].lastError = String(e.message || e); } return a; });
      await messenger.alarms.create(`send:${id}`, { when: next });
    } else {
      await updateState(KEY, {}, (a) => { if (a[id]) { a[id].status = "failed"; a[id].lastError = String(e.message || e); } return a; });
      await notify(t("Scheduled message failed to send"), `${item.subject}: ${e.message || e}`);
    }
  } finally {
    inFlight.delete(id);
  }
}

export async function processDue({ startup = false } = {}) {
  const all = await getState(KEY, {});
  const now = Date.now();
  for (const item of Object.values(all)) {
    if (item.status === "failed") continue;
    if (item.sendAt <= now) await sendNow(item.id, { missedCheck: startup || now - item.sendAt > 60_000 });
  }
}

export async function confirmMissed(id) {
  await updateState(KEY, {}, (a) => { if (a[id]) a[id].status = "confirmed"; return a; });
  await sendNow(id);
}
