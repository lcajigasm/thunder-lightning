import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { addBusinessDays, parseHHMM, normalizeSubject, matchesAddressList, parseAddress, domainOf, uid, formatWhen } from "./util.js";
import {
  log, notify, getState, updateState, collect, getHeaders, header, findByHeaderMessageId, ensureTag, tagKeyFor, addTag, myAddresses
} from "./tb.js";

const KEY = "followups";
const PENDING = "followupPending"; // in storage.session: tabId -> days

export async function listFollowUps() { return Object.values(await getState(KEY, {})).sort((a, b) => a.dueAt - b.dueAt); }

export function computeDue(days, s, from = new Date()) {
  const base = s["followUp.businessDays"] ? addBusinessDays(from, days) : new Date(from.getTime() + days * 86_400_000);
  const { h, m } = parseHHMM(s["followUp.dueTime"]);
  base.setHours(h, m, 0, 0);
  return base;
}

export async function setPendingForTab(tabId, days) {
  const cur = (await messenger.storage.session.get(PENDING))[PENDING] || {};
  if (days > 0) cur[tabId] = days; else delete cur[tabId];
  await messenger.storage.session.set({ [PENDING]: cur });
}

export async function getPendingForTab(tabId) {
  const s = await getSettings();
  const cur = (await messenger.storage.session.get(PENDING))[PENDING] || {};
  if (cur[tabId] !== undefined) return cur[tabId];
  return s["followUp.enabled"] && s["followUp.defaultOn"] ? s["followUp.defaultDays"] : 0;
}

export async function registerFollowUp({ headerMessageId, subject, to, days }) {
  const s = await getSettings();
  if (!s["followUp.enabled"] || !days) return null;
  const recipients = String(to || "").split(",").map((x) => parseAddress(x).email).filter(Boolean);
  const excluded = s["followUp.excludeDomains"];
  if (excluded.length && recipients.length && recipients.every((e) => matchesAddressList(e, excluded))) return null;
  const id = uid();
  const due = computeDue(Number(days), s);
  const item = { id, headerMessageId: headerMessageId.replace(/^<|>$/g, ""), subject, to, recipients, sentAt: Date.now(), dueAt: due.getTime() };
  await updateState(KEY, {}, (all) => { all[id] = item; return all; });
  await messenger.alarms.create(`followup:${id}`, { when: item.dueAt });
  log("follow-up registered", item);
  return { id, label: formatWhen(due) };
}

export async function onAfterSend(tab, sendInfo) {
  const days = await getPendingForTab(tab.id);
  await setPendingForTab(tab.id, 0);
  if (!days || sendInfo.error || !sendInfo.headerMessageId) return;
  const d = sendInfo.details || {};
  await registerFollowUp({ headerMessageId: sendInfo.headerMessageId, subject: d.subject || "", to: (d.to || []).join(", "), days });
}

export async function cancelFollowUp(id) {
  await updateState(KEY, {}, (all) => { delete all[id]; return all; });
  await messenger.alarms.clear(`followup:${id}`);
}

function looksAutoReply(h, subject) {
  const auto = header(h, "auto-submitted");
  if (auto && auto !== "no") return true;
  if (header(h, "x-autoreply") || header(h, "x-autorespond")) return true;
  return /^(auto(matic)?[ -]?reply|respuesta autom[aá]tica|out of (the )?office|fuera de la oficina|abwesenheit)/i.test(subject || "");
}

export async function hasReply(item, s) {
  const mine = await myAddresses();
  const since = new Date(Math.max(item.sentAt - 60_000, Date.now() - s["followUp.searchDaysBack"] * 86_400_000));
  const norm = normalizeSubject(item.subject);
  const query = { fromDate: since, fromMe: false };
  if (s["followUp.matchSubject"] && norm) query.subject = norm.slice(0, 60);
  const candidates = await collect(messenger.messages.query(query), 300);
  for (const m of candidates) {
    const fromEmail = parseAddress(m.author).email;
    if (mine.has(fromEmail)) continue;
    let h = null;
    if (s["followUp.matchHeaders"] || s["followUp.ignoreAutoReplies"]) h = await getHeaders(m.id).catch(() => ({}));
    if (s["followUp.ignoreAutoReplies"] && h && looksAutoReply(h, m.subject)) continue;
    if (s["followUp.matchHeaders"] && h) {
      const refs = `${header(h, "in-reply-to")} ${header(h, "references")}`;
      if (refs.includes(item.headerMessageId)) return true;
    }
    if (s["followUp.matchSubject"] && normalizeSubject(m.subject) === norm) {
      const domains = new Set(item.recipients.map(domainOf));
      if (item.recipients.includes(fromEmail) || domains.has(domainOf(fromEmail))) return true;
    }
  }
  return false;
}

async function act(item, s) {
  const sent = await findByHeaderMessageId(item.headerMessageId);
  const action = s["followUp.action"];
  if (sent && (action === "notify_tag" || action.startsWith("draft"))) {
    const k = await ensureTag(tagKeyFor(s["followUp.tagName"]), s["followUp.tagName"], s["followUp.tagColor"]);
    await addTag(sent.id, k).catch(() => {});
  }
  if (sent && s["followUp.flag"]) await messenger.messages.update(sent.id, { flagged: true }).catch(() => {});
  if (sent && action.startsWith("draft")) {
    const { buildNudgeBody } = await import("./snippets.js");
    let body;
    if (action === "draft_ai") {
      try {
        const { runAction } = await import("./ai/index.js");
        body = await runAction("followUpNudge", { messageId: sent.id });
      } catch (e) {
        console.warn("AI nudge failed, falling back to template", e);
      }
    }
    if (!body) body = await buildNudgeBody(s["followUp.nudgeText"], item);
    const tab = await messenger.compose.beginReply(sent.id, "replyToAll");
    const { insertIntoCompose } = await import("./snippets.js");
    await insertIntoCompose(tab.id, body, "top");
  }
  await notify(t("No reply"), `${item.subject || t("(no subject)")} — ${item.to}`, `tl-followup-${item.id}`);
}

export async function check(id) {
  const s = await getSettings();
  const all = await getState(KEY, {});
  const item = all[id];
  if (!item) return;
  if (!s["followUp.enabled"]) return;
  const replied = await hasReply(item, s).catch((e) => { console.warn(e); return false; });
  if (!replied) await act(item, s);
  await cancelFollowUp(id);
}

export async function processDue() {
  const all = await getState(KEY, {});
  const now = Date.now();
  for (const item of Object.values(all)) if (item.dueAt <= now) await check(item.id).catch((e) => console.error(e));
}

/** Early resolution: when a reply arrives, drop the pending follow-up. */
export async function onNewMail(messages) {
  const s = await getSettings();
  if (!s["followUp.enabled"]) return;
  const all = await getState(KEY, {});
  const items = Object.values(all);
  if (!items.length) return;
  for (const m of messages) {
    const h = await getHeaders(m.id).catch(() => ({}));
    const refs = `${header(h, "in-reply-to")} ${header(h, "references")}`;
    for (const item of items) if (refs.includes(item.headerMessageId)) await cancelFollowUp(item.id);
  }
}
