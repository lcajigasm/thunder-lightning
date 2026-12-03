// Dev-only: render an extension page in a normal browser against the in-memory Thunderbird fake.
import { createMessenger } from "../mock-messenger.js";
const m = createMessenger();
globalThis.messenger = m;
m.runtime.getURL = (p) => new URL(`../../extension/${p}`, import.meta.url).href;
const query = new URLSearchParams(location.search);
const SHOT = query.has("shot");
const lang = query.get("lang");
const ES = lang === "es";
// Sample content in the preview language.
const L = (en, es) => (ES ? es : en);
// Canned on-device AI output so the AI panels can be previewed and screenshotted.
m.runtime.sendNativeMessage = async (_host, msg) => {
  const p = `${msg?.instructions || ""}\n${msg?.prompt || ""}`;
  if (/Answer with only the label id/.test(p)) return { ok: true, text: /shop|sale|offer/i.test(p) ? "marketing" : /meet|reuni/i.test(p) ? "meeting" : "respond" };
  if (/JSON array/i.test(p)) return { ok: true, text: JSON.stringify(L(["Thanks, I'll take a look this week.", "Not interested right now, thanks.", "Could you send me the full catalogue?"], ["Gracias, le echo un vistazo esta semana.", "Ahora mismo no me interesa, gracias.", "¿Me podéis enviar el catálogo completo?"])) };
  if (/summar/i.test(p)) return { ok: true, text: L("- Winter sale: 30% off outerwear until Sunday.\n- Free shipping on orders over $50.\n- No action needed unless you want to buy.", "- Rebajas de invierno: 30 % en abrigos hasta el domingo.\n- Envío gratis en pedidos de más de 50 €.\n- No hace falta hacer nada salvo que quieras comprar.") };
  return { ok: true, text: "Sample reply from Apple Intelligence." };
};
await import("../../extension/background.js");
await m._fire("runtime.onInstalled", { reason: "update" });
if (lang && lang !== "en") {
  // Localized folder/tag/category names, as a fresh install in that language would get.
  const { applyLocaleDefaults } = await import("../../extension/modules/settings.js");
  await applyLocaleDefaults(lang);
}
// sample data
const inbox = m._inbox;
const a = m._addMessage({ author: L("Anna Perez <anna@client.com>", "Ana Pérez <ana@cliente.com>"), subject: L("Thursday meeting", "Reunión del jueves"), html: L("<p>Shall we meet on Thursday?</p>", "<p>¿Nos vemos el jueves?</p>") });
const n = m._addMessage({ author: L("Shop <news@shop.com>", "Tienda <news@shop.com>"), subject: L("Deals", "Ofertas"), headers: { "List-Unsubscribe": "<https://shop.com/u>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, html: '<img src="https://t.sendgrid.net/wf/open?x" width="1" height="1"><a href="https://shop.com/?utm_source=x">x</a>' });
m._addMessage({ author: "GitHub <noreply@github.com>", subject: L("[repo] issue", "[repo] nueva issue") });
await m._fire("messages.onNewMailReceived", inbox, { messages: [a, n] });
const b = m._addMessage({ author: "Marco Rossi <marco@studio.it>", subject: L("Q1 budget review", "Revisión del presupuesto T1"), html: L("<p>Draft attached.</p>", "<p>Te adjunto el borrador.</p>") });
const c = m._addMessage({ author: "Lena Fischer <lena@acme.com>", subject: L("Contract renewal", "Renovación del contrato"), html: L("<p>Can we talk next week?</p>", "<p>¿Hablamos la semana que viene?</p>") });
await m._fire("messages.onNewMailReceived", inbox, { messages: [b, c] });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [a.id], when: "tomorrow" });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [b.id], when: "nextweek" });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [c.id], when: "weekend" });
await m.storage.local.set({ screener: { allow: ["bob@acme.com"], block: [], pending: { "promo@x.biz": { name: "Promo", count: 2, lastSubject: L("You win!", "¡Has ganado!"), lastAt: Date.now() } } } });
await m.runtime.sendMessage({ type: "settings:set", values: { "ai.enabled": true, "screener.enabled": true, ...(SHOT ? { "ai.provider": "apple" } : {}) } });
// AI labels on, with Marketing set to mark as read and archive, to show what a label can do.
{
  const cur = (await m.runtime.sendMessage({ type: "settings:get" }))["aiLabels.labels"];
  await m.runtime.sendMessage({ type: "settings:set", values: { "aiLabels.enabled": true, "aiLabels.labels": cur.map((l) => (l.id === "marketing" ? { ...l, markRead: true, archive: true } : l)) } });
}
// A month of history so the insights tab has something to show (deterministic, no Math.random).
if ((query.get("page") || "") === "dashboard") {
  const people = ["Anna Perez <anna@client.com>", "Marco Rossi <marco@studio.it>", "Lena Fischer <lena@acme.com>", "Bob Stone <bob@acme.com>", "Yuki Sato <yuki@kumo.jp>"];
  const robots = ["GitHub <noreply@github.com>", "Shop <news@shop.com>", "Bank <alerts@bank.com>", "Weekly <digest@weekly.dev>"];
  for (let d = 0; d < 30; d++) {
    const n = 6 + ((d * 7) % 9) - (d % 7 >= 5 ? 4 : 0);
    for (let i = 0; i < n; i++) {
      const from = i % 3 === 0 ? people[(d + i) % people.length] : robots[(d + i) % robots.length];
      const date = new Date(Date.now() - d * 86400000); date.setHours(8 + ((i * 5 + d) % 11), (i * 13) % 60);
      const msg = m._addMessage({ author: from, subject: `#${d}-${i}`, date, read: d > 0 || i % 2 === 0 });
      m._messages.get(msg.id).header.tags = [from.includes("github") || from.includes("bank") ? "tl_notifications" : from.includes("news") || from.includes("digest") ? "tl_newsletters" : "tl_important"];
      if (i % 3 === 0) {
        const r = m._addMessage({ folder: m._sent, author: "Luis <luis@me.com>", subject: `Re: #${d}-${i}`, recipients: [from], date: new Date(date.getTime() + (20 + i * 25) * 60000), read: true });
        m._messages.get(r.id).headers["in-reply-to"] = [`<${msg.headerMessageId}>`];
      }
    }
  }
}
// ?lang=es|en: write the UI language straight into stored settings (read by initI18n on each page).
if (lang) {
  await m.runtime.sendMessage({ type: "settings:set", values: { "general.language": lang } }).catch(() => {});
  const stored = (await m.storage.local.get("settings")).settings || {};
  await m.storage.local.set({ settings: { ...stored, "general.language": lang } });
}
m.tabs.query = async () => [{ id: 500 }];
await m.compose.beginNew(undefined, { to: [L("Anna <anna@client.com>", "Ana <ana@cliente.com>")], subject: L("Hello", "Hola") });
m._tabs.set(500, { id: 500, details: { to: [L("Anna <anna@client.com>", "Ana <ana@cliente.com>")], subject: L("Proposal", "Propuesta"), body: L("<html><body><p>Hi Anna</p></body></html>", "<html><body><p>Hola Ana</p></body></html>"), isPlainText: false, identityId: "id1", customHeaders: [] } });
m.messageDisplay.getDisplayedMessages = async () => ({ messages: [m._messageHeader(n.id)] });

const page = query.get("page") || "options";
const extra = { picker: "?ids=1", undo: `?token=x&deadline=${Date.now() + 9000}&sendNow=1&subject=${encodeURIComponent(L("Proposal", "Propuesta"))}`, message: "" }[page] || "";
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
