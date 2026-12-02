import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { resolveWhen, formatWhen, uid } from "./util.js";
import {
  log, notify, updateState, getState, ensureFolder, ensureTag, tagKeyFor, addTag, removeTag,
  findByHeaderMessageId, findSpecialFolder, getHeaders, header
} from "./tb.js";

const KEY = "snoozes";

export function timeConfig(s) {
  return {
    morningTime: s["general.morningTime"], workdayStart: s["general.workdayStart"], eveningTime: s["general.eveningTime"],
    weekendDay: Number(s["general.weekendDay"]), weekStartDay: Number(s["general.weekStartDay"]),
    skipWeekends: s["general.skipWeekends"], laterHours: s["snooze.laterHours"]
  };
}

export async function listSnoozes() { return Object.values(await getState(KEY, {})).sort((a, b) => a.wakeAt - b.wakeAt); }

export async function snoozeMessages(messages, when) {
  const s = await getSettings();
  if (!s["snooze.enabled"]) throw new Error(t("Snooze is turned off in the options."));
  const wake = resolveWhen(when, timeConfig(s));
  if (!wake || wake <= new Date()) throw new Error(t("Invalid snooze date, or it is in the past."));
  const tagKey = s["snooze.tagName"] ? await ensureTag(tagKeyFor(s["snooze.tagName"]), s["snooze.tagName"], s["snooze.tagColor"]) : null;
  const items = [];
  for (const m of messages) {
    const id = uid();
    const item = {
      id, headerMessageId: m.headerMessageId, subject: m.subject, author: m.author,
      accountId: m.folder.accountId, originalFolderId: m.folder.id, wakeAt: wake.getTime(), createdAt: Date.now(), mode: s["snooze.mode"]
    };
    if (tagKey) await addTag(m.id, tagKey).catch(() => {});
    if (s["snooze.markReadWhileSnoozed"]) await messenger.messages.update(m.id, { read: true }).catch(() => {});
    if (s["snooze.mode"] === "folder") {
      const folder = await ensureFolder(m.folder.accountId, s["snooze.folderName"]);
      item.snoozeFolderId = folder.id;
      if (m.folder.id !== folder.id) await messenger.messages.move([m.id], folder.id, { isUserAction: true });
    }
    items.push(item);
    await messenger.alarms.create(`snooze:${id}`, { when: item.wakeAt });
  }
  await updateState(KEY, {}, (all) => { for (const i of items) all[i.id] = i; return all; });
  log("snoozed", items);
  return { count: items.length, wakeAt: wake.getTime(), label: formatWhen(wake) };
}

export async function wake(id, reason = "time") {
  const s = await getSettings();
  const all = await getState(KEY, {});
  const item = all[id];
  if (!item) return;
  let msg = await findByHeaderMessageId(item.headerMessageId, item.snoozeFolderId || item.originalFolderId);
  if (!msg) msg = await findByHeaderMessageId(item.headerMessageId);
  if (msg) {
    if (item.mode === "folder" && msg.folder.id === item.snoozeFolderId) {
      let target = item.originalFolderId;
      const inbox = await findSpecialFolder(item.accountId, "inbox").catch(() => null);
      try { await messenger.folders.get(target); } catch { target = inbox?.id; }
      if (target) {
        await messenger.messages.move([msg.id], target, { isUserAction: false });
        msg = (await findByHeaderMessageId(item.headerMessageId, target)) || msg;
      }
    }
    const props = {};
    if (s["snooze.markUnreadOnReturn"]) props.read = false;
    if (s["snooze.flagOnReturn"]) props.flagged = true;
    if (Object.keys(props).length) await messenger.messages.update(msg.id, props).catch(() => {});
    if (s["snooze.tagName"]) await removeTag(msg.id, await ensureTag(tagKeyFor(s["snooze.tagName"]), s["snooze.tagName"], s["snooze.tagColor"])).catch(() => {});
    if (s["snooze.returnTagName"]) {
      const k = await ensureTag(tagKeyFor(s["snooze.returnTagName"]), s["snooze.returnTagName"], s["snooze.tagColor"]);
      await addTag(msg.id, k).catch(() => {});
    }
  }
  delete all[id];
  await messenger.storage.local.set({ [KEY]: all });
  await messenger.alarms.clear(`snooze:${id}`);
  if (s["snooze.notifyOnReturn"]) {
    await notify(reason === "reply" ? t("Reply in a snoozed thread") : t("A message is back"), item.subject || t("(no subject)"), `tl-snooze-${id}`);
  }
}

export async function cancel(id) { return wake(id, "cancel"); }

export async function reschedule(id, when) {
  const s = await getSettings();
  const d = resolveWhen(when, timeConfig(s));
  if (!d) throw new Error(t("Invalid date"));
  await updateState(KEY, {}, (all) => { if (all[id]) all[id].wakeAt = d.getTime(); return all; });
  await messenger.alarms.create(`snooze:${id}`, { when: d.getTime() });
}

export async function processDue() {
  const all = await getState(KEY, {});
  const now = Date.now();
  for (const item of Object.values(all)) if (item.wakeAt <= now) await wake(item.id).catch((e) => console.error("wake failed", e));
}

/** Wake snoozed threads early when a reply arrives. */
export async function onNewMail(messages) {
  const s = await getSettings();
  if (!s["snooze.enabled"] || !s["snooze.wakeOnReply"]) return;
  const all = await getState(KEY, {});
  const byHeader = new Map(Object.values(all).map((i) => [i.headerMessageId.replace(/^<|>$/g, ""), i.id]));
  if (!byHeader.size) return;
  for (const m of messages) {
    const h = await getHeaders(m.id).catch(() => ({}));
    const refs = `${header(h, "in-reply-to")} ${header(h, "references")}`.match(/<[^>]+>/g) || [];
    for (const r of refs) {
      const id = byHeader.get(r.replace(/^<|>$/g, ""));
      if (id) { await wake(id, "reply"); break; }
    }
  }
}
