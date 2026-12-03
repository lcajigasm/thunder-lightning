import { send, $, $$, h, fmt, toast } from "../common.js";
import { t, initI18n, translateDom, locale } from "../../modules/i18n.js";

await initI18n();
translateDom();

let s;
const content = () => $("#content");
const disabledNote = (text) => h("div", { class: "empty" }, text, " ", h("a", { href: "#", onclick: (e) => { e.preventDefault(); send("ctx:options"); } }, t("Turn it on in options")));

function table(headers, rows, emptyText) {
  if (!rows.length) return h("div", { class: "empty" }, emptyText);
  return h("table", {}, h("thead", {}, h("tr", {}, ...headers.map((x) => h("th", {}, x)))), h("tbody", {}, ...rows));
}

function whenInput(onSet) {
  const input = h("input", { type: "datetime-local", style: { width: "auto" } });
  return h("span", { class: "row" }, input, h("button", { onclick: () => input.value && onSet(new Date(input.value).getTime()) }, t("Change")));
}

async function snoozed() {
  if (!s["snooze.enabled"]) return disabledNote(t("Snooze is turned off."));
  const list = await send("snooze:list");
  return table([t("Subject"), t("From"), t("Returns"), ""], list.map((i) => h("tr", {},
    h("td", {}, i.subject || t("(no subject)")), h("td", { class: "muted" }, i.author), h("td", {}, fmt(i.wakeAt)),
    h("td", { class: "actions" }, whenInput(async (ts) => { await send("snooze:reschedule", { id: i.id, when: ts }); show(); }),
      " ", h("button", { class: "primary", onclick: async () => { await send("snooze:wake", { id: i.id }); show(); } }, t("Return now"))))),
  t("No snoozed messages."));
}

async function scheduled() {
  if (!s["sendLater.enabled"]) return disabledNote(t("Send later is turned off."));
  const list = await send("send:list");
  return table([t("Subject"), t("To"), t("Send time"), t("Status"), ""], list.map((i) => h("tr", {},
    h("td", {}, i.subject), h("td", { class: "muted" }, i.to), h("td", {}, fmt(i.sendAt)),
    h("td", {}, { scheduled: t("Scheduled"), missed: `⚠️ ${t("Missed")}`, failed: `❌ ${t("Failed")}`, confirmed: t("Sending") }[i.status] || i.status, i.lastError ? h("div", { class: "error" }, i.lastError) : null),
    h("td", { class: "actions" },
      whenInput(async (ts) => { await send("send:reschedule", { id: i.id, when: ts }); show(); }), " ",
      h("button", { onclick: async () => { await send("send:edit", { id: i.id }); show(); } }, t("Edit")), " ",
      h("button", { class: "primary", onclick: async () => { await send("send:now", { id: i.id }); toast(t("Sending…")); setTimeout(show, 1500); } }, t("Send now")), " ",
      h("button", { class: "danger", onclick: async () => { await send("send:cancel", { id: i.id }); toast(t("Canceled: the message is still in Drafts")); show(); } }, t("Cancel"))))),
  t("No scheduled sends."));
}

async function followups() {
  if (!s["followUp.enabled"]) return disabledNote(t("Follow-up reminders are turned off."));
  const list = await send("followup:list");
  return table([t("Subject"), t("To"), t("Sent"), t("Reminder"), ""], list.map((i) => h("tr", {},
    h("td", {}, i.subject || t("(no subject)")), h("td", { class: "muted" }, i.to), h("td", {}, fmt(i.sentAt)), h("td", {}, fmt(i.dueAt)),
    h("td", { class: "actions" },
      h("button", { onclick: async () => { await send("followup:checkNow", { id: i.id }); toast(t("Checked")); show(); } }, t("Check now")), " ",
      h("button", { class: "danger", onclick: async () => { await send("followup:cancel", { id: i.id }); show(); } }, t("Cancel"))))),
  t("No active follow-ups."));
}

async function doUnsub(entry, row) {
  const AFTER = {
    read: "Afterwards: mark {n} message(s) as read.",
    archive: "Afterwards: archive {n} message(s).",
    trash: "Afterwards: move {n} message(s) to the trash."
  };
  if (s["unsubscribe.confirm"]) {
    const after = AFTER[s["unsubscribe.after"]];
    const question = t("Unsubscribe from {email}?", { email: entry.email }) + (after ? "\n" + t(after, { n: entry.messageIds.length }) : "");
    if (!confirm(question)) return;
  }
  try {
    // Ask for host permission from this user gesture if one-click is possible.
    if (entry.unsub.oneClick && s["unsubscribe.preferOneClick"]) {
      const origin = new URL(entry.unsub.https).origin + "/*";
      const has = await messenger.permissions.contains({ origins: [origin] });
      if (!has) await messenger.permissions.request({ origins: [origin] }).catch(() => false);
    }
    const method = await send("unsub:do", { email: entry.email, unsub: entry.unsub, messageIds: entry.messageIds });
    row?.classList.add("muted");
    toast({ "one-click": t("Unsubscribed"), "mailto-sent": t("Unsubscribe email sent"), "mailto-compose": t("Review and send the unsubscribe email"), browser: t("Finish unsubscribing in your browser") }[method] || t("Done"));
  } catch (e) { toast(e.message || String(e), "error"); }
}

async function subs(focusMessageId) {
  if (!s["unsubscribe.enabled"]) return disabledNote(t("The subscription manager is turned off."));
  const wrap = h("div", { class: "stack" });
  if (focusMessageId) {
    const info = await send("unsub:forMessage", { messageId: Number(focusMessageId) });
    if (info.unsub?.any) {
      const row = h("div", { class: "card row highlight" }, h("div", { style: { flex: 1 } }, h("strong", {}, info.name || info.email), h("div", { class: "muted" }, t("{email} · Messages in inbox: {n}", { email: info.email, n: info.messageIds.length }))),
        h("button", { class: "primary", onclick: () => doUnsub(info, row) }, t("Unsubscribe now")));
      wrap.append(row);
    } else wrap.append(h("div", { class: "card" }, t("This sender doesn't publish an unsubscribe method (List-Unsubscribe header).")));
  }
  const results = h("div");
  const scanBtn = h("button", { class: "primary", onclick: async () => {
    scanBtn.disabled = true;
    results.replaceChildren(h("div", { class: "empty" }, h("span", { class: "spinner" }), " ", t("Scanning the last {days} days…", { days: s["unsubscribe.scanDays"] })));
    try {
      const r = await send("unsub:scan");
      results.replaceChildren(h("p", { class: "muted" }, t("Messages scanned: {scanned} · Senders you can unsubscribe from: {senders}", { scanned: r.scanned, senders: r.senders.length })),
        table([t("Sender"), t("Messages"), t("Unread"), t("Method"), ""], r.senders.map((e) => {
          const row = h("tr", {},
            h("td", {}, h("strong", {}, e.name || e.email), h("div", { class: "muted" }, e.email)),
            h("td", {}, e.count), h("td", {}, e.unread),
            h("td", { class: "muted" }, e.unsub.oneClick ? t("One click") : e.unsub.mailto ? t("Email") : t("Web")));
          row.append(h("td", { class: "actions" }, h("button", { onclick: () => doUnsub(e, row) }, t("Unsubscribe now"))));
          return row;
        }), t("No subscriptions found.")));
    } catch (e) { results.replaceChildren(h("div", { class: "error" }, e.message)); }
    scanBtn.disabled = false;
  } }, t("Scan subscriptions"));
  wrap.append(h("div", { class: "row" }, scanBtn, h("span", { class: "muted" }, t("Scans the List-Unsubscribe headers in your inbox; nothing leaves your computer until you click “Unsubscribe now”."))), results);
  return wrap;
}

async function screener() {
  if (!s["screener.enabled"]) return disabledNote(t("The screener is turned off."));
  const data = await send("screener:get");
  const pending = Object.entries(data.pending).sort((a, b) => b[1].lastAt - a[1].lastAt);
  const decide = (email, kind) => async () => { await send("screener:decide", { email, kind }); show(); };
  const list = (title, arr, kind) => h("details", {}, h("summary", {}, t("{title} ({n})", { title, n: arr.length })),
    table([t("Address"), ""], arr.slice().sort().map((e) => h("tr", {}, h("td", {}, e), h("td", { class: "actions" },
      h("button", { onclick: decide(e, kind === "allow" ? "block" : "allow") }, kind === "allow" ? t("Block") : t("Approve")), " ",
      h("button", { onclick: decide(e, "forget") }, t("Forget"))))), t("Empty")));
  return h("div", { class: "stack" },
    h("h2", {}, t("Awaiting approval")),
    table([t("Sender"), t("Messages"), t("Last subject"), ""], pending.map(([email, p]) => h("tr", {},
      h("td", {}, h("strong", {}, p.name || email), h("div", { class: "muted" }, email)), h("td", {}, p.count), h("td", { class: "muted" }, p.lastSubject || ""),
      h("td", { class: "actions" }, h("button", { class: "primary", onclick: decide(email, "allow") }, `👍 ${t("Approve")}`), " ", h("button", { class: "danger", onclick: decide(email, "block") }, `👎 ${t("Block")}`)))),
    `${t("No pending senders.")} 🎉`),
    h("div", { class: "row" }, h("button", { onclick: async () => { const n = await send("screener:seed"); toast(t("Addresses approved: {n}", { n })); show(); } }, t("Preload approved senders from Sent"))),
    list(t("Approved"), data.allow, "allow"),
    list(t("Blocked"), data.block, "block"));
}

async function muted() {
  if (!s["mute.enabled"]) return disabledNote(t("Mute thread is turned off."));
  const list = await send("mute:list");
  return h("div", { class: "stack" },
    h("p", { class: "muted" }, t("New messages in these conversations skip the inbox. Mute a thread from the message list's context menu or the palette.")),
    table([t("Subject"), t("From"), t("Muted"), ""], list.map((i) => h("tr", {},
      h("td", {}, i.subject || t("(no subject)")), h("td", { class: "muted" }, i.author), h("td", {}, fmt(i.at)),
      h("td", { class: "actions" }, h("button", { onclick: async () => { await send("mute:unmute", { key: i.key }); show(); } }, t("Unmute"))))),
    t("No muted threads.")));
}

async function cleanup() {
  const info = await send("cleanup:info");
  const out = h("div");
  const result = (r) => out.replaceChildren(h("div", { class: "card" },
    h("strong", {}, r.dryRun ? t("Preview: {n} message(s) would be tidied", { n: r.total }) : t("{n} message(s) tidied", { n: r.total })),
    h("ul", {}, ...r.rules.map((x) => h("li", {}, `${x.name}: ${x.count}`)))));
  const ACT = { archive: t("Archive"), read: t("Mark as read"), trash: t("Move to trash") };
  const describeRule = (r) => [
    r.category ? t("category: {name}", { name: r.category }) : null,
    r.from ? t("from: {list}", { list: [].concat(r.from).join(", ") }) : null,
    r.subject ? t("subject contains: {text}", { text: r.subject }) : null,
    r.olderThanDays ? t("older than {n} days", { n: r.olderThanDays }) : null,
    r.onlyRead ? t("only read") : null
  ].filter(Boolean).join(" · ");
  return h("div", { class: "stack" },
    s["cleanup.enabled"] ? h("p", { class: "muted" }, info.last ? t("Last run: {when}", { when: fmt(info.last) }) : t("It hasn't run yet.")) : disabledNote(t("Auto-cleanup is turned off; you can still preview the rules or run one by hand.")),
    table([t("Rule"), t("Matches"), t("Action"), t("Enabled"), ""], info.rules.map((r, i) => h("tr", {},
      h("td", {}, h("strong", {}, r.name || `#${i + 1}`)), h("td", { class: "muted" }, describeRule(r)),
      h("td", {}, ACT[r.action] || String(r.action).replace(/^move:/, "→ ")), h("td", {}, r.enabled === false ? "—" : "✓"),
      h("td", { class: "actions" },
        h("button", { onclick: async () => result(await send("cleanup:run", { dryRun: true, rule: i })) }, t("Preview")), " ",
        h("button", { onclick: async () => { if (confirm(t("Run this rule now?"))) { result(await send("cleanup:run", { rule: i })); } } }, t("Run now"))))),
    t("No rules. Add them in the options.")),
    h("div", { class: "row" },
      h("button", { onclick: async () => result(await send("cleanup:run", { dryRun: true })) }, t("Preview enabled rules")),
      h("button", { class: "primary", onclick: async () => { if (confirm(t("Run every enabled rule now?"))) result(await send("cleanup:run", {})); } }, t("Run enabled rules now"))),
    out);
}

function bars(values, { labels = [], color = "var(--accent)", height = 90, title = "" } = {}) {
  const max = Math.max(1, ...values);
  return h("div", { class: "chart", role: "img", "aria-label": title },
    ...values.map((v, i) => h("div", { class: "bar", title: `${labels[i] ?? i}: ${v}` }, h("span", { style: { height: `${Math.round((v / max) * height)}px`, background: color } }))));
}

async function insights() {
  if (!s["insights.enabled"]) return disabledNote(t("Insights are turned off."));
  const r = await send("insights:compute");
  const num = (x) => new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(x);
  const tile = (label, value, sub) => h("div", { class: "card tile" }, h("div", { class: "muted" }, label), h("div", { class: "big" }, value), sub ? h("div", { class: "muted" }, sub) : null);
  const reply = r.medianReplyMinutes == null ? "—" : r.medianReplyMinutes < 60 ? t("{n} min", { n: r.medianReplyMinutes }) : t("{n} h", { n: num(r.medianReplyMinutes / 60) });
  const top = (title, rows, extra) => h("div", { class: "card" }, h("h3", {}, title),
    table([t("Name"), t("Messages"), extra ? t("Unread") : ""], rows.map((x) => h("tr", {}, h("td", {}, h("strong", {}, x.name), x.key !== x.name ? h("div", { class: "muted" }, x.key) : null), h("td", {}, x.count), h("td", {}, extra ? x.unread : ""))), t("No data")));
  const dayFmt = (d) => new Date(d + "T12:00").toLocaleDateString(locale(), { day: "numeric", month: "short" });
  const weekdayNames = [...Array(7)].map((_, i) => new Date(2026, 10, 1 + i).toLocaleDateString(locale(), { weekday: "short" })); // 1 Nov 2026 is a Sunday
  return h("div", { class: "stack" },
    h("p", { class: "muted" }, t("Last {days} days · calculated on this computer", { days: r.days }), r.truncated ? ` · ${t("limited to the configured maximum of messages")}` : ""),
    h("div", { class: "tiles" },
      tile(t("Received"), num(r.received), t("{n} per day", { n: num(r.received / r.days) })),
      tile(t("Sent"), num(r.sent), t("{n} per day", { n: num(r.sent / r.days) })),
      tile(t("Unread in inbox"), num(r.unread)),
      s["insights.replyTimes"] ? tile(t("Median reply time"), reply, r.within1h == null ? t("No replies found") : t("{n}% within an hour", { n: r.within1h })) : null),
    h("div", { class: "card" }, h("h3", {}, t("Received per day")), bars(r.perDay.map((d) => d.received), { labels: r.perDay.map((d) => dayFmt(d.day)), title: t("Received per day") }),
      h("h3", { style: { marginTop: "10px" } }, t("Sent per day")), bars(r.perDay.map((d) => d.sent), { labels: r.perDay.map((d) => dayFmt(d.day)), color: "var(--ok)", title: t("Sent per day") }),
      h("div", { class: "row muted" }, h("span", {}, dayFmt(r.perDay[0].day)), h("span", { style: { flex: 1 } }), h("span", {}, dayFmt(r.perDay.at(-1).day)))),
    h("div", { class: "grid2" },
      h("div", { class: "card" }, h("h3", {}, t("Busiest hours")), bars(r.hours, { labels: r.hours.map((_, i) => `${i}:00`), height: 70, title: t("Busiest hours") }),
        h("div", { class: "row muted" }, h("span", {}, "0:00"), h("span", { style: { flex: 1, textAlign: "center" } }, "12:00"), h("span", {}, "23:00"))),
      h("div", { class: "card" }, h("h3", {}, t("Busiest days")), bars(r.weekdays, { labels: weekdayNames, height: 70, title: t("Busiest days") }),
        h("div", { class: "row muted", style: { justifyContent: "space-between" } }, ...weekdayNames.map((n) => h("span", {}, n))))),
    h("div", { class: "card" }, h("h3", {}, t("By category")),
      h("div", { class: "stack" }, ...r.categories.map((c) => h("div", { class: "row" },
        h("span", { class: "dot", style: { background: c.color } }), h("span", { style: { minWidth: "140px" } }, c.name),
        h("div", { class: "hbar" }, h("span", { style: { width: `${Math.round((c.count / Math.max(1, r.received)) * 100)}%`, background: c.color } })), h("span", { class: "muted" }, c.count))))),
    h("div", { class: "grid2" }, top(t("Top senders"), r.topSenders, true), top(t("You write to most"), r.topRecipients)),
    top(t("Top domains"), r.topDomains));
}

const VIEWS = { snoozed, scheduled, followups, subs, screener, muted, cleanup, insights };

async function show() {
  const [tab, arg] = (location.hash.slice(1) || "snoozed").split(":");
  for (const a of $$("#tabs a")) a.classList.toggle("active", a.dataset.tab === tab);
  content().replaceChildren(h("div", { class: "empty" }, h("span", { class: "spinner" })));
  try { content().replaceChildren(await (VIEWS[tab] || snoozed)(arg)); }
  catch (e) { content().replaceChildren(h("div", { class: "error" }, e.message || String(e))); }
}

async function main() {
  s = await send("settings:get");
  $("#opts").onclick = () => send("ctx:options");
  window.addEventListener("hashchange", show);
  show();
}

main();
