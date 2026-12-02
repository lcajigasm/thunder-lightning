// Dev-only: render an extension page in a normal browser against the in-memory Thunderbird fake.
import { createMessenger } from "../mock-messenger.js";
const m = createMessenger();
globalThis.messenger = m;
m.runtime.getURL = (p) => new URL(`../../extension/${p}`, import.meta.url).href;
const SHOT = new URLSearchParams(location.search).has("shot");
// Canned on-device AI output so the AI panels can be previewed and screenshotted.
m.runtime.sendNativeMessage = async (_host, msg) => {
  const p = `${msg?.instructions || ""}\n${msg?.prompt || ""}`;
  if (/JSON array/i.test(p)) return { ok: true, text: JSON.stringify(["Thanks, I'll take a look this week.", "Not interested right now, thanks.", "Could you send me the full catalogue?"]) };
  if (/summar/i.test(p)) return { ok: true, text: "- Winter sale: 30% off outerwear until Sunday.\n- Free shipping on orders over $50.\n- No action needed unless you want to buy." };
  return { ok: true, text: "Sample reply from Apple Intelligence." };
};
await import("../../extension/background.js");
await m._fire("runtime.onInstalled", { reason: "update" });
// sample data
const inbox = m._inbox;
const a = m._addMessage({ author: "Anna Perez <anna@client.com>", subject: "Thursday meeting", html: "<p>Shall we meet on Thursday?</p>" });
const n = m._addMessage({ author: "Shop <news@shop.com>", subject: "Deals", headers: { "List-Unsubscribe": "<https://shop.com/u>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, html: '<img src="https://t.sendgrid.net/wf/open?x" width="1" height="1"><a href="https://shop.com/?utm_source=x">x</a>' });
m._addMessage({ author: "GitHub <noreply@github.com>", subject: "[repo] issue" });
await m._fire("messages.onNewMailReceived", inbox, { messages: [a, n] });
const b = m._addMessage({ author: "Marco Rossi <marco@studio.it>", subject: "Q1 budget review", html: "<p>Draft attached.</p>" });
const c = m._addMessage({ author: "Lena Fischer <lena@acme.com>", subject: "Contract renewal", html: "<p>Can we talk next week?</p>" });
await m._fire("messages.onNewMailReceived", inbox, { messages: [b, c] });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [a.id], when: "tomorrow" });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [b.id], when: "nextweek" });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [c.id], when: "weekend" });
await m.storage.local.set({ screener: { allow: ["bob@acme.com"], block: [], pending: { "promo@x.biz": { name: "Promo", count: 2, lastSubject: "You win!", lastAt: Date.now() } } } });
await m.runtime.sendMessage({ type: "settings:set", values: { "ai.enabled": true, "screener.enabled": true, ...(SHOT ? { "ai.provider": "apple" } : {}) } });
// ?lang=es|en: write the UI language straight into stored settings (read by initI18n on each page).
const query = new URLSearchParams(location.search);
const lang = query.get("lang");
if (lang) {
  await m.runtime.sendMessage({ type: "settings:set", values: { "general.language": lang } }).catch(() => {});
  const stored = (await m.storage.local.get("settings")).settings || {};
  await m.storage.local.set({ settings: { ...stored, "general.language": lang } });
}
m.tabs.query = async () => [{ id: 500 }];
await m.compose.beginNew(undefined, { to: ["Anna <anna@client.com>"], subject: "Hello" });
m._tabs.set(500, { id: 500, details: { to: ["Anna <anna@client.com>"], subject: "Proposal", body: "<html><body><p>Hi Anna</p></body></html>", isPlainText: false, identityId: "id1", customHeaders: [] } });
m.messageDisplay.getDisplayedMessages = async () => ({ messages: [m._messageHeader(n.id)] });

const page = query.get("page") || "options";
const extra = { picker: "?ids=1", undo: `?token=x&deadline=${Date.now() + 9000}&sendNow=1&subject=Proposal`, message: "" }[page] || "";
const dir = new URL(`../../extension/ui/${page}/`, import.meta.url);
const html = await (await fetch(new URL(`${page}.html`, dir))).text();
const doc = new DOMParser().parseFromString(html, "text/html");
for (const l of doc.querySelectorAll("link[rel=stylesheet]")) { const x = document.createElement("link"); x.rel = "stylesheet"; x.href = new URL(l.getAttribute("href"), dir).href; document.head.append(x); }
for (const st of doc.querySelectorAll("style")) document.head.append(st.cloneNode(true));
for (const img of doc.querySelectorAll("img")) img.src = new URL(img.getAttribute("src"), dir).href;
document.body.className = doc.body.className;
const holder = document.createElement("div");
holder.innerHTML = doc.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, "");
document.body.append(...holder.childNodes);
if (extra) history.replaceState(null, "", `?page=${page}${lang ? `&lang=${lang}` : ""}${SHOT ? "&shot=1" : ""}&${extra.slice(1)}`);
if (SHOT) document.getElementById("bar")?.remove();
const scripts = [...doc.querySelectorAll("script[src]")].map((s) => new URL(s.getAttribute("src"), dir).href);
for (const s of scripts) await import(s);
