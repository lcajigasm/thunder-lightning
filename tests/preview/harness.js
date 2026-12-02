// Dev-only: render an extension page in a normal browser against the in-memory Thunderbird fake.
import { createMessenger } from "../mock-messenger.js";
const m = createMessenger();
globalThis.messenger = m;
m.runtime.getURL = (p) => new URL(`../../extension/${p}`, import.meta.url).href;
m.runtime.sendNativeMessage = async () => ({ ok: true, text: "Respuesta de ejemplo de Apple Intelligence." });
await import("../../extension/background.js");
await m._fire("runtime.onInstalled", { reason: "update" });
// sample data
const inbox = m._inbox;
const a = m._addMessage({ author: "Ana Pérez <ana@cliente.com>", subject: "Reunión del jueves", html: "<p>¿Nos vemos el jueves?</p>" });
const n = m._addMessage({ author: "Tienda <news@shop.com>", subject: "Ofertas", headers: { "List-Unsubscribe": "<https://shop.com/u>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, html: '<img src="https://t.sendgrid.net/wf/open?x" width="1" height="1"><a href="https://shop.com/?utm_source=x">x</a>' });
m._addMessage({ author: "GitHub <noreply@github.com>", subject: "[repo] issue" });
await m._fire("messages.onNewMailReceived", inbox, { messages: [a, n] });
await m.runtime.sendMessage({ type: "snooze:apply", ids: [a.id], when: "tomorrow" });
await m.storage.local.set({ screener: { allow: ["bob@acme.com"], block: [], pending: { "promo@x.biz": { name: "Promo", count: 2, lastSubject: "¡Gana!", lastAt: Date.now() } } } });
await m.runtime.sendMessage({ type: "settings:set", values: { "ai.enabled": true, "screener.enabled": true } });
m.tabs.query = async () => [{ id: 500 }];
await m.compose.beginNew(undefined, { to: ["Ana <ana@cliente.com>"], subject: "Hola" });
m._tabs.set(500, { id: 500, details: { to: ["Ana <ana@cliente.com>"], subject: "Propuesta", body: "<html><body><p>Hola Ana</p></body></html>", isPlainText: false, identityId: "id1", customHeaders: [] } });
m.messageDisplay.getDisplayedMessages = async () => ({ messages: [m._messageHeader(n.id)] });

const page = new URLSearchParams(location.search).get("page") || "options";
const extra = { picker: "?ids=1", undo: `?token=x&deadline=${Date.now() + 9000}&sendNow=1&subject=Propuesta`, message: "" }[page] || "";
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
if (extra) history.replaceState(null, "", `?page=${page}&${extra.slice(1)}`);
const scripts = [...doc.querySelectorAll("script[src]")].map((s) => new URL(s.getAttribute("src"), dir).href);
for (const s of scripts) await import(s);
