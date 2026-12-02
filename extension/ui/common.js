import { t, locale } from "../modules/i18n.js";

export const send = (type, payload = {}) => messenger.runtime.sendMessage({ type, ...payload });

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in el && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

export function fmt(ts) {
  return new Date(ts).toLocaleString(locale(), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function toast(msg, kind = "ok", root = document.body) {
  const el = h("div", { class: kind, style: { position: "fixed", bottom: "10px", left: "10px", right: "10px", padding: "8px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "6px", zIndex: 99 } }, msg);
  root.append(el);
  setTimeout(() => el.remove(), 3500);
}

/**
 * Run an AI action, handling the "confirm before sending to the cloud" flow.
 * render(state) is called with { loading, error, result, confirm }.
 */
export async function runAI(payload, render) {
  render({ loading: true });
  let res = await send("ai:run", payload);
  if (!res.ok && res.code === "CONFIRM_CLOUD") {
    const provider = { anthropic: "Claude (Anthropic)", apple: "Apple Private Cloud Compute" }[res.provider] || t("a cloud service");
    return render({
      confirm: {
        provider,
        go: async (remember) => {
          if (remember) await send("ai:confirmSession");
          return runAI({ ...payload, confirmed: true }, render);
        }
      }
    });
  }
  if (!res.ok) return render({ error: res.error });
  render({ result: res.result });
  return res.result;
}

export function confirmBar(confirm, onCancel) {
  const remember = h("input", { type: "checkbox", id: "tl-remember" });
  return h("div", { class: "confirm-bar stack" },
    h("div", {}, t("The email content will be sent to {provider}. Continue?", { provider: confirm.provider })),
    h("label", { class: "row" }, remember, t("Don't ask again this session")),
    h("div", { class: "row" },
      h("button", { class: "primary", onclick: () => confirm.go(remember.checked) }, t("Send")),
      h("button", { onclick: onCancel }, t("Cancel")))
  );
}

// English source labels; translate with t() at call time (the language is known only after initI18n).
export const PRESET_LABELS = {
  later: "Later", tonight: "This evening", evening: "This evening", tomorrow: "Tomorrow", workday: "Next workday",
  weekend: "This weekend", nextweek: "Next week"
};

export function presetLabel(p) {
  if (PRESET_LABELS[p]) return t(PRESET_LABELS[p]);
  const rel = /^\+(\d+)\s*(m|min|h|d|w|mo|M)$/.exec(p);
  if (rel) {
    const units = { m: "+{n} min", min: "+{n} min", h: "+{n} h", d: "+{n} d", w: "+{n} wk", mo: "+{n} mo", M: "+{n} mo" };
    return t(units[rel[2]], { n: rel[1] });
  }
  return p;
}
