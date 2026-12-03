// Insights: local statistics about received and sent mail (volume, top senders and recipients,
// busiest hours, categories and reply times). Nothing leaves the computer.
import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress, domainOf } from "./util.js";
import { allCategories } from "./classifier.js";
import { collect, inboxFolders, sentFolders, getHeaders, header, myAddresses } from "./tb.js";

const dayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };

function top(map, n) {
  return [...map.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, n).map(([key, v]) => ({ key, ...v }));
}

export function median(nums) {
  if (!nums.length) return null;
  const a = [...nums].sort((x, y) => x - y), mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}

/** Pure aggregation, for tests: received/sent are lists of message headers. */
export function aggregate({ received, sent, days, topN, mine = new Set(), cats = [], now = Date.now() }) {
  const perDay = new Map();
  for (let i = days - 1; i >= 0; i--) perDay.set(dayKey(now - i * 86400000), { received: 0, sent: 0 });
  const senders = new Map(), recipients = new Map(), domains = new Map(), categories = new Map();
  const hours = new Array(24).fill(0), weekdays = new Array(7).fill(0);
  let unread = 0;
  for (const m of received) {
    const from = parseAddress(m.author);
    if (mine.has(from.email)) continue;
    const d = perDay.get(dayKey(m.date)); if (d) d.received++;
    const dt = new Date(m.date); hours[dt.getHours()]++; weekdays[dt.getDay()]++;
    if (!m.read) unread++;
    const cur = senders.get(from.email) || { name: from.name || from.email, count: 0, unread: 0 };
    cur.count++; if (!m.read) cur.unread++;
    senders.set(from.email, cur);
    const dom = domainOf(from.email);
    if (dom) domains.set(dom, { name: dom, count: (domains.get(dom)?.count || 0) + 1 });
    const cat = cats.find((c) => (m.tags || []).includes(c.key));
    const ck = cat ? cat.name : t("No category");
    categories.set(ck, { name: ck, color: cat?.color || "#999999", count: (categories.get(ck)?.count || 0) + 1 });
  }
  for (const m of sent) {
    const d = perDay.get(dayKey(m.date)); if (d) d.sent++;
    for (const r of [...(m.recipients || []), ...(m.ccList || [])]) {
      const p = parseAddress(r);
      if (!p.email) continue;
      const cur = recipients.get(p.email) || { name: p.name || p.email, count: 0 };
      cur.count++;
      recipients.set(p.email, cur);
    }
  }
  const receivedCount = [...perDay.values()].reduce((a, d) => a + d.received, 0);
  const sentCount = [...perDay.values()].reduce((a, d) => a + d.sent, 0);
  return {
    days, received: receivedCount, sent: sentCount, unread,
    perDay: [...perDay.entries()].map(([day, v]) => ({ day, ...v })),
    hours, weekdays,
    topSenders: top(senders, topN), topRecipients: top(recipients, topN), topDomains: top(domains, topN),
    categories: [...categories.values()].sort((a, b) => b.count - a.count)
  };
}

export async function compute() {
  const s = await getSettings();
  if (!s["insights.enabled"]) throw new Error(t("Insights are turned off in the options."));
  const days = s["insights.days"], max = s["insights.maxMessages"];
  const fromDate = new Date(Date.now() - days * 86400000);
  const [inboxes, sents, mine] = [await inboxFolders(), await sentFolders(), await myAddresses()];
  const received = inboxes.length ? await collect(messenger.messages.query({ folderId: inboxes.map((f) => f.id), fromDate }), max) : [];
  const sent = sents.length ? await collect(messenger.messages.query({ folderId: sents.map((f) => f.id), fromDate }), max) : [];
  const out = aggregate({ received, sent, days, topN: s["insights.topN"], mine, cats: allCategories(s) });
  if (s["insights.replyTimes"]) {
    // How long until I replied: match the In-Reply-To of my sent messages with received mail.
    const byMsgId = new Map(received.map((m) => [String(m.headerMessageId || "").replace(/^<|>$/g, ""), m]));
    const deltas = [];
    for (const m of sent.slice(0, 400)) {
      const h = await getHeaders(m.id).catch(() => ({}));
      const parent = byMsgId.get(header(h, "in-reply-to").trim().replace(/^<|>$/g, ""));
      if (parent) { const d = new Date(m.date) - new Date(parent.date); if (d > 0) deltas.push(d); }
    }
    out.replies = deltas.length;
    out.medianReplyMinutes = deltas.length ? Math.round(median(deltas) / 60000) : null;
    out.within1h = deltas.length ? Math.round((deltas.filter((d) => d <= 3600000).length / deltas.length) * 100) : null;
  }
  out.truncated = received.length >= max || sent.length >= max;
  return out;
}
