// Smart new-mail notifications: the sender's avatar, what kind of email it is (needs your
// attention, personal, automatic notice, newsletter…) and an excerpt or AI summary of the text.
import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress, htmlToText } from "./util.js";
import { classify, signals } from "./classifier.js";
import { describe } from "./split.js";
import { getScreener } from "./screener.js";
import { getBodies, myAddresses, selectedMessages, activeMailTab, getState, setState } from "./tb.js";
import { KINDS, triage, excerpt, initials, avatarColor, notificationText, groupText, isQuiet, breaksQuiet } from "./notify-core.js";
import { tbPrefsAvailable, getTbPrefs, setTbPrefs, resetTbPrefs } from "./tbprefs.js";
import { notificationSummary } from "./ai/index.js";

const PREFIX = "tlmail:";
const NATIVE_PREF = "mail.biff.show_alert";
const NATIVE_KEY = "notifyNativeAlert"; // value of Thunderbird's alert pref before we turned it off
const AI_KINDS = new Set(["attention", "personal", "calendar", "screener"]);

const appIcon = () => messenger.runtime.getURL("icons/icon-96.png");

// ------------------------------------------------------------------ avatar
const photoCache = new Map(); // email -> Blob | null

// Access to the address books can be granted or withdrawn at any time from the options.
if (typeof messenger !== "undefined") {
  for (const ev of [messenger.permissions?.onAdded, messenger.permissions?.onRemoved]) ev?.addListener?.(() => photoCache.clear());
}

export async function contactPhoto(email) {
  if (!email) return null;
  let granted = false;
  try { granted = await messenger.permissions.contains({ permissions: ["addressBooks"] }); } catch { /* older TB */ }
  if (!granted) return null;
  email = String(email).toLowerCase();
  if (photoCache.has(email)) return photoCache.get(email);
  let photo = null;
  try {
    const api = messenger.addressBooks?.contacts || messenger.contacts;
    const search = api?.query ? (q) => api.query({ searchString: q, includeRemote: false }) : api?.quickSearch ? (q) => api.quickSearch(q) : null;
    if (search && api.getPhoto) {
      const nodes = await search(email);
      const hit = (nodes || []).find((n) => String(n.vCard || JSON.stringify(n.properties || {})).toLowerCase().includes(email));
      if (hit) photo = await api.getPhoto(hit.id);
    }
  } catch (e) { console.warn("contact photo", e); }
  photoCache.set(email, photo || null);
  return photo || null;
}

function makeCanvas(size) {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(size, size);
  if (typeof document !== "undefined" && document.createElement) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    return c;
  }
  return null;
}

async function toDataUrl(canvas) {
  if (canvas.toDataURL) return canvas.toDataURL("image/png");
  const blob = await canvas.convertToBlob({ type: "image/png" });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:image/png;base64,${btoa(bin)}`;
}

/** A round avatar (contact photo or initials) with a small dot in the color of the email's kind. */
export async function avatarUrl({ kind, fromName, fromEmail }, s) {
  if (s["notify.avatar"] === "app") return appIcon();
  const size = 96, canvas = makeCanvas(size);
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) return appIcon();
  try {
    const photo = s["notify.avatar"] === "contact" ? await contactPhoto(fromEmail) : null;
    ctx.save();
    ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2); ctx.clip();
    let drawn = false;
    if (photo && typeof createImageBitmap === "function") {
      try {
        const bmp = await createImageBitmap(photo);
        const side = Math.min(bmp.width, bmp.height);
        ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
        drawn = true;
      } catch { /* unreadable photo: fall back to initials */ }
    }
    if (!drawn) {
      ctx.fillStyle = avatarColor(fromEmail || fromName);
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 38px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(initials(fromName, fromEmail), size / 2, size / 2 + 2);
    }
    ctx.restore();
    if (s["notify.showKind"]) {
      ctx.beginPath(); ctx.arc(size - 18, size - 18, 15, 0, Math.PI * 2);
      ctx.fillStyle = (KINDS[kind] || KINDS.personal).color; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    }
    return await toDataUrl(canvas);
  } catch (e) {
    console.warn("avatar", e);
    return appIcon();
  }
}

// ------------------------------------------------------------------ analysis
async function bodyText(messageId) {
  try {
    const { html, text } = await getBodies(messageId);
    return text || htmlToText(html);
  } catch { return ""; }
}

/** Everything a notification needs to know about one message. */
export async function analyze(m, s, mine, screener) {
  const from = parseAddress(m.author);
  const desc = await describe(m, mine);
  const text = await bodyText(m.id);
  const directToMe = (m.recipients || []).some((r) => mine.has(parseAddress(r).email));
  const screenerPending = Boolean(s["screener.enabled"] && screener?.pending?.[from.email]);
  const { kind, reasons } = triage({
    fromEmail: from.email, subject: m.subject, headers: desc.headers, directToMe, junk: m.junk,
    catId: classify(desc, s), signals: signals(desc, s), screenerPending, text
  }, s);
  return { id: m.id, kind, reasons, fromName: from.name, fromEmail: from.email, subject: m.subject, text };
}

async function bodyFor(item, s) {
  const mode = s["notify.body"];
  if (mode === "subject") return "";
  if (mode === "ai" && AI_KINDS.has(item.kind)) {
    const summary = await notificationSummary(item.id, { allowCloud: s["notify.aiCloud"] }).catch((e) => { console.warn("notification summary", e); return null; });
    if (summary) return `✨ ${summary}`;
  }
  return excerpt(item.text, s["notify.excerptLength"]);
}

async function show(item, s, body) {
  body ??= await bodyFor(item, s);
  const { title, message } = notificationText({ ...item, body }, s, t);
  await messenger.notifications.create(`${PREFIX}${item.id}`, {
    type: "basic", iconUrl: await avatarUrl(item, s), title, message
  });
}

// ------------------------------------------------------------------ events
export async function onNewMail(folder, messages) {
  const s = await getSettings();
  if (!s["notify.enabled"] || !s["general.notifications"]) return;
  if (s["notify.inboxOnly"] && !(folder?.specialUse || []).includes("inbox")) return;
  const mine = await myAddresses();
  const screener = s["screener.enabled"] ? await getScreener() : null;
  let items = [];
  for (const m of messages) {
    if (m.read || mine.has(parseAddress(m.author).email)) continue;
    try {
      const item = await analyze(m, s, mine, screener);
      if (s[`notify.show.${item.kind}`]) items.push(item);
    } catch (e) { console.warn("notify analyze", e); }
  }
  if (!items.length) return;
  if (isQuiet(s)) {
    const held = items.filter((i) => !breaksQuiet(i, s));
    if (held.length) await holdForDigest(held);
    items = items.filter((i) => breaksQuiet(i, s));
    if (!items.length) return;
  }
  if (items.length > s["notify.groupAbove"]) {
    const { title, message } = groupText(items, t);
    await messenger.notifications.create(`${PREFIX}group:${Date.now()}`, { type: "basic", iconUrl: appIcon(), title, message });
    return;
  }
  // AI summaries can take seconds each: work them out together, then show the alerts in order.
  const bodies = await Promise.all(items.map((item) => bodyFor(item, s).catch(() => excerpt(item.text, s["notify.excerptLength"]))));
  for (const [i, item] of items.entries()) await show(item, s, bodies[i]).catch((e) => console.warn("notification failed", e));
}

// ------------------------------------------------------------------ quiet hours
const QUIET_KEY = "notifyQuietHeld"; // { count, kinds: {kind: n}, senders: [] }

async function holdForDigest(items) {
  const cur = await getState(QUIET_KEY, { count: 0, kinds: {}, senders: [] });
  cur.count += items.length;
  for (const i of items) cur.kinds[i.kind] = (cur.kinds[i.kind] || 0) + 1;
  cur.senders = [...new Set([...cur.senders, ...items.map((i) => i.fromName || i.fromEmail)])].slice(0, 20);
  await setState(QUIET_KEY, cur);
}

/** From the background tick: once the quiet hours are over, show one summary of what was held. */
export async function flushQuietDigest(now = new Date()) {
  const s = await getSettings();
  const held = await getState(QUIET_KEY, null);
  if (!held || !held.count) return false;
  if (s["notify.enabled"] && s["notify.quiet.enabled"] && isQuiet(s, now)) return false;
  await setState(QUIET_KEY, { count: 0, kinds: {}, senders: [] });
  if (!s["notify.enabled"] || !s["notify.quiet.digest"] || !s["general.notifications"]) return false;
  const parts = Object.keys(KINDS).filter((k) => held.kinds[k]).map((k) => `${KINDS[k].icon} ${held.kinds[k]} ${t(KINDS[k].label)}`);
  await messenger.notifications.create(`${PREFIX}group:quiet${Date.now()}`, {
    type: "basic", iconUrl: appIcon(),
    title: t("While you were in quiet hours: {n} new messages", { n: held.count }),
    message: [parts.join(" · "), held.senders.slice(0, 5).join(", ")].filter(Boolean).join("\n").slice(0, 500)
  });
  return true;
}

/** Clicking one of our notifications opens the message (or the mail tab for a group). */
export async function onClicked(id) {
  if (!String(id).startsWith(PREFIX)) return false;
  const rest = String(id).slice(PREFIX.length);
  try {
    if (rest.startsWith("group:")) {
      const tab = await activeMailTab();
      if (tab?.windowId !== undefined) await messenger.windows.update(tab.windowId, { focused: true });
    } else {
      await messenger.messageDisplay.open({ messageId: Number(rest), location: "tab", active: true });
    }
  } catch (e) { console.warn("open from notification", e); }
  await messenger.notifications.clear(id).catch(() => {});
  return true;
}

/** Show the notification for the selected message (or a sample) so the options can be tried out. */
export async function testNotification() {
  const s = { ...(await getSettings()), "notify.enabled": true };
  const tab = await activeMailTab();
  const [m] = tab ? await selectedMessages(tab) : [];
  if (m) {
    const mine = await myAddresses();
    const item = await analyze(m, s, mine, s["screener.enabled"] ? await getScreener() : null);
    await show(item, s);
    return { kind: item.kind, subject: item.subject };
  }
  const sample = {
    id: 0, kind: "attention", reasons: ["asks a question"], fromName: "Ana Pérez", fromEmail: "ana@example.com",
    subject: t("Thursday meeting"), text: t("Could we move Thursday's meeting to 10:00? I need to confirm the room today.")
  };
  await messenger.notifications.create(`${PREFIX}sample`, {
    type: "basic", iconUrl: await avatarUrl(sample, s),
    ...notificationText({ ...sample, body: excerpt(sample.text, s["notify.excerptLength"]) }, s, t)
  });
  return { kind: sample.kind, sample: true };
}

// ------------------------------------------------------------------ Thunderbird's own alert
let syncing = Promise.resolve();

/**
 * While smart notifications replace Thunderbird's alert, keep mail.biff.show_alert off;
 * when they stop, put back the value it had before.
 */
export function syncNativeAlert() {
  syncing = syncing.then(async () => {
    if (!tbPrefsAvailable()) return;
    const s = await getSettings();
    const want = s["notify.enabled"] && s["notify.replaceNative"] && s["general.notifications"];
    const saved = (await messenger.storage.local.get(NATIVE_KEY))[NATIVE_KEY];
    if (want && !saved) {
      const cur = (await getTbPrefs([NATIVE_PREF]))[NATIVE_PREF];
      if (!cur || cur.locked) return;
      await messenger.storage.local.set({ [NATIVE_KEY]: { value: cur.value, hasUserValue: cur.hasUserValue } });
      if (cur.value !== false) await setTbPrefs({ [NATIVE_PREF]: false });
    } else if (!want && saved) {
      if (saved.hasUserValue) await setTbPrefs({ [NATIVE_PREF]: saved.value });
      else await resetTbPrefs([NATIVE_PREF]);
      await messenger.storage.local.remove(NATIVE_KEY);
    }
  }).catch((e) => console.warn("native alert sync", e));
  return syncing;
}
