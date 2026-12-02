import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { detectTrackers } from "./detect.js";
import { getBodies, ensureTag, tagKeyFor, addTag } from "./tb.js";
import { infoForMessage } from "./unsubscribe.js";

const cache = new Map(); // messageId -> report

export async function analyze(messageId) {
  if (cache.has(messageId)) return cache.get(messageId);
  const s = await getSettings();
  const report = { trackers: null, unsub: null };
  if (s["tracking.enabled"]) {
    const { html } = await getBodies(messageId).catch(() => ({ html: "" }));
    report.trackers = detectTrackers(html, {
      pixelMaxSize: s["tracking.pixelMaxSize"], domains: s["tracking.domains"], params: s["tracking.params"],
      detectPixels: s["tracking.detectPixels"], detectLinks: s["tracking.detectLinks"]
    });
    if (s["tracking.tag"] && report.trackers.count) {
      const k = await ensureTag(tagKeyFor(s["tracking.tagName"]), s["tracking.tagName"], s["tracking.tagColor"]);
      await addTag(messageId, k).catch(() => {});
    }
  }
  if (s["unsubscribe.enabled"] && s["unsubscribe.showInMessage"]) report.unsub = await infoForMessage(messageId).catch(() => null);
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  cache.set(messageId, report);
  return report;
}

export async function onMessagesDisplayed(tab, displayed) {
  const s = await getSettings();
  const messages = displayed?.messages || displayed || [];
  const tabId = tab.id;
  if (messages.length !== 1) { await messenger.messageDisplayAction.setBadgeText({ tabId, text: null }).catch(() => {}); return; }
  const report = await analyze(messages[0].id);
  let text = "";
  if (s["tracking.badge"] && report.trackers?.count) text = String(report.trackers.pixels.length || report.trackers.count);
  await messenger.messageDisplayAction.setBadgeText({ tabId, text: text || null }).catch(() => {});
  if (text) await messenger.messageDisplayAction.setBadgeBackgroundColor({ tabId, color: report.trackers.pixels.length ? "#d35400" : "#7f8c8d" }).catch(() => {});
  const title = report.trackers?.count
    ? t("Thunder Lightning — tracking pixels: {pixels}, tracked links: {links}", { pixels: report.trackers.pixels.length, links: report.trackers.links.length })
    : "Thunder Lightning";
  await messenger.messageDisplayAction.setTitle({ tabId, title }).catch(() => {});
}
