import { send, $, h, presetLabel, toast } from "../common.js";
import { fuzzyScore } from "../../modules/util.js";
import { t, initI18n, translateDom } from "../../modules/i18n.js";

await initI18n();
translateDom();

let settings, commands = [], filtered = [], active = 0, recent = [];

const done = () => { if (settings["palette.closeAfterAction"]) window.close(); };

async function run(cmd) {
  try {
    await send("ctx:pushRecent", { id: cmd.id });
    const r = await cmd.run();
    if (r === false) return; // command switched the palette into a sub-mode
    done();
  } catch (e) { toast(e.message || String(e), "error"); }
}

function subMode(placeholder, items) {
  commands = items;
  $("#q").value = "";
  $("#q").placeholder = placeholder;
  render();
  return false;
}

async function buildCommands() {
  const s = settings;
  const list = [];
  const add = (id, group, ico, label, run, hint = "") => list.push({ id, group, ico, label, run, hint });

  const MAIL = t("Mail"), SNOOZE = t("Snooze"), VIEWS = t("Views"), GOTO = t("Go to"), AI = t("AI"), TOOLS = t("Tools"), OUTGOING = t("Outgoing"), DASH = t("Dashboard");

  add("compose", MAIL, "✉️", t("Compose new message"), () => send("ctx:compose"));
  add("reply", MAIL, "↩️", t("Reply"), () => send("ctx:reply", { all: false }));
  add("replyAll", MAIL, "↩️", t("Reply all"), () => send("ctx:reply", { all: true }));
  add("forward", MAIL, "➡️", t("Forward"), () => send("ctx:forward"));
  add("archive", MAIL, "🗄", t("Archive selection"), () => send("ctx:archive"), "A");
  add("read", MAIL, "👁", t("Mark as read"), () => send("ctx:markRead", { read: true }));
  add("unread", MAIL, "●", t("Mark as unread"), () => send("ctx:markRead", { read: false }));
  add("flag", MAIL, "⭐", t("Star / unstar"), () => send("ctx:flag"));

  const STEPS = t("Quick steps");
  if (s["quickSteps.enabled"]) {
    for (const q of await send("qs:list")) add(`qs:${q.index}`, STEPS, q.icon, q.name, async () => {
      const r = await send("qs:run", { index: q.index });
      toast(t("{name}: {n} message(s)", { name: r.name, n: r.count }));
    });
  }
  if (s["mute.enabled"]) add("mute", MAIL, "🔇", t("Mute thread"), async () => {
    const r = await send("mute:selected");
    toast(t("New replies will skip the inbox ({n} thread(s)).", { n: r.count }));
  }, "M");
  add("cleanupSender", MAIL, "🧹", t("Clean up sender"), async () => {
    const r = await send("cleanup:sender");
    toast(t("{n} message(s) from {email}", { n: r.count, email: r.email }));
  });

  if (s["snooze.enabled"]) {
    for (const p of s["snooze.presets"]) add(`snooze:${p}`, SNOOZE, "⏰", t("Snooze: {when}", { when: presetLabel(p) }), async () => {
      const r = await send("snooze:apply", { when: p });
      toast(t("Snoozed until {when}", { when: r.label }));
    });
    add("snooze:custom", SNOOZE, "📅", t("Snooze until… (pick a date)"), async () => {
      const sel = await send("ctx:selected");
      if (!sel.length) throw new Error(t("Select one or more messages"));
      await send("ctx:picker", { purpose: "snooze", ids: sel.map((m) => m.id) });
    });
  }

  if (s["split.enabled"]) {
    const cats = await send("split:categories");
    add("split:all", VIEWS, "📥", t("Show whole inbox"), () => send("split:show", { id: "all" }));
    for (const c of cats) add(`split:${c.id}`, VIEWS, "🗂", t("Show: {name}", { name: c.name }), () => send("split:show", { id: c.id }));
    add("split:move", VIEWS, "🏷", t("Move selection to category…"), () => subMode(t("Choose a category…"),
      [...cats.map((c) => ({ id: `mv:${c.id}`, group: t("Category"), ico: "🗂", label: c.name, run: () => send("split:move", { id: c.id }) })),
        { id: "mv:none", group: t("Category"), ico: "∅", label: t("No category"), run: () => send("split:move", { id: "none" }) }]));
    add("split:reclassify", VIEWS, "🔄", t("Re-sort inbox"), async () => {
      const r = await send("split:reclassify"); toast(t("Messages re-sorted: {n}", { n: r.total }));
    });
  }

  if (s["palette.includeFolders"]) {
    add("goto", GOTO, "📁", t("Go to folder…"), async () => {
      const folders = await send("ctx:folders");
      return subMode(t("Folder name…"), folders.map((f) => ({ id: `f:${f.id}`, group: t("Folders"), ico: "📁", label: f.path, run: () => send("ctx:openFolder", { folderId: f.id }) })));
    });
  }

  if (s["ai.enabled"] && s["palette.includeAI"]) {
    const ai = (action, label, ico) => add(`ai:${action}`, AI, ico, label, async () => {
      const sel = await send("ctx:selected");
      if (!sel.length) throw new Error(t("Select a message"));
      await send("ctx:open", { path: `ui/message/message.html?messageId=${sel[0].id}&action=${action}&standalone=1` });
    });
    if (s["ai.feature.summarize"]) ai("summarize", t("AI: summarize message"), "✨");
    if (s["ai.feature.threadSummary"]) ai("threadSummary", t("AI: summarize thread"), "🧵");
    if (s["ai.feature.smartReplies"]) ai("smartReplies", t("AI: quick replies"), "💬");
    if (s["ai.feature.extractActions"]) ai("extractActions", t("AI: extract tasks"), "✅");
    if (s["ai.feature.draftReply"]) ai("draftReply", t("AI: draft a reply…"), "📝");
    if (s["aiLabels.enabled"]) {
      add("ai:label", AI, "🏷", t("AI: label selected messages"), async () => {
        const r = await send("aiLabels:selected");
        toast(t("{n} of {total} message(s) labeled", { n: r.count, total: r.total }));
      });
      add("ai:labelRecent", AI, "🏷", t("AI: label this week's inbox"), async () => {
        const r = await send("aiLabels:recent", { days: 7 });
        toast(t("{n} of {total} message(s) labeled", { n: r.count, total: r.total }));
      });
    }
  }

  if (s["unsubscribe.enabled"]) add("unsub", TOOLS, "🚫", t("Unsubscribe from selected sender"), async () => {
    const sel = await send("ctx:selected");
    if (!sel.length) throw new Error(t("Select a message"));
    await send("ctx:open", { path: `ui/dashboard/dashboard.html#subs:${sel[0].id}` });
  });

  const pending = await send("undo:pending");
  for (const p of pending) add(`undo:${p.token}`, OUTGOING, "⏪", t("Undo send: {subject}", { subject: p.subject }), () => send("undo:decide", { token: p.token, decision: "undo" }));

  add("dash:snoozed", DASH, "⏰", t("Show snoozed"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#snoozed" }));
  add("dash:scheduled", DASH, "🕒", t("Show scheduled sends"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#scheduled" }));
  add("dash:followups", DASH, "🔔", t("Show follow-ups"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#followups" }));
  add("dash:subs", DASH, "📰", t("Manage subscriptions"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#subs" }));
  if (s["mute.enabled"]) add("dash:muted", DASH, "🔇", t("Show muted threads"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#muted" }));
  if (s["cleanup.enabled"]) add("cleanup:run", TOOLS, "🧹", t("Run auto-cleanup now"), async () => {
    const r = await send("cleanup:run", {});
    toast(t("{n} message(s) tidied: {detail}", { n: r.total, detail: r.rules.map((x) => `${x.name} (${x.count})`).join(", ") }));
  });
  add("dash:cleanup", DASH, "🧹", t("Auto-cleanup rules"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#cleanup" }));
  if (s["insights.enabled"]) add("dash:insights", DASH, "📊", t("Show insights"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#insights" }));
  if (s["screener.enabled"]) add("dash:screener", DASH, "🛡", t("Screener: senders awaiting approval"), () => send("ctx:open", { path: "ui/dashboard/dashboard.html#screener" }));
  add("options", DASH, "⚙️", t("Thunder Lightning options"), () => send("ctx:options"));
  return list;
}

function render() {
  const q = $("#q").value.trim();
  const fuzzy = settings["palette.fuzzy"];
  let scored = commands.map((c) => {
    const text = `${c.group} ${c.label}`;
    const score = !q ? 1 : fuzzy ? fuzzyScore(q, text) : (text.toLowerCase().includes(q.toLowerCase()) ? 50 : 0);
    const r = recent.indexOf(c.id);
    return { c, score: score + (score && r >= 0 ? 20 - r : 0) };
  }).filter((x) => x.score > 0);
  if (q) scored.sort((a, b) => b.score - a.score);
  else scored.sort((a, b) => (recent.indexOf(a.c.id) >= 0 ? -1 : 0) - (recent.indexOf(b.c.id) >= 0 ? -1 : 0));
  filtered = scored.slice(0, settings["palette.maxResults"]).map((x) => x.c);
  active = Math.min(active, Math.max(0, filtered.length - 1));
  const ul = $("#results");
  ul.replaceChildren(...filtered.map((c, i) => h("li", {
    class: i === active ? "active" : "", role: "option",
    onclick: () => run(c), onmousemove: () => { if (active !== i) { active = i; render(); } }
  }, h("span", { class: "ico" }, c.ico), h("span", { class: "label" }, c.label), h("span", { class: "hint" }, c.group))));
  if (!filtered.length) ul.replaceChildren(h("li", { class: "muted" }, t("No results")));
  ul.children[active]?.scrollIntoView({ block: "nearest" });
}

async function renderSplitTabs() {
  if (!settings["split.enabled"] || !settings["palette.showSplitTabs"]) return;
  const cats = await send("split:categories");
  const counts = settings["palette.showCounts"] ? await send("split:counts").catch(() => ({})) : {};
  const el = $("#split");
  el.replaceChildren(
    h("button", { onclick: () => send("split:show", { id: "all" }).then(done) }, `📥 ${t("All")}`),
    ...cats.map((c) => h("button", { onclick: () => send("split:show", { id: c.id }).then(done) },
      h("span", { class: "dot", style: { background: c.color } }), c.name,
      counts[c.id] ? h("span", { class: "badge", style: { marginLeft: "4px" } }, counts[c.id]) : null))
  );
  el.classList.remove("hidden");
}

async function main() {
  settings = await send("settings:get");
  $("#opts").onclick = (e) => { e.preventDefault(); send("ctx:options"); window.close(); };
  if (!settings["palette.enabled"]) {
    $("#q").classList.add("hidden");
    $("#disabled").classList.remove("hidden");
    $("#openOpts").onclick = (e) => { e.preventDefault(); send("ctx:options"); window.close(); };
    return;
  }
  recent = await send("ctx:recent");
  commands = await buildCommands();
  render();
  renderSplitTabs();
  $("#q").addEventListener("input", () => { active = 0; render(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { active = Math.min(filtered.length - 1, active + 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(0, active - 1); render(); e.preventDefault(); }
    else if (e.key === "Enter" && filtered[active]) { run(filtered[active]); e.preventDefault(); }
    else if (e.key === "Escape") window.close();
  });
  $("#q").focus();
}

main();
