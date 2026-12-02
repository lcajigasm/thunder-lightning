import { getSettings } from "./settings.js";
import { t } from "./i18n.js";
import { parseAddress, textToHtml, splitComposeHtml, splitComposePlain, escapeHtml } from "./util.js";
import { expandSnippet, splitSubject, askFields } from "./snippets-core.js";
import { identityInfo } from "./tb.js";

export async function listSnippets() {
  const s = await getSettings();
  if (!s["snippets.enabled"]) return [];
  return (Array.isArray(s["snippets.items"]) ? s["snippets.items"] : []).filter((x) => x && x.name && x.body);
}

export { askFields };

async function contextFor(details, answers = {}) {
  const s = await getSettings();
  const firstTo = (details.to || [])[0];
  return {
    to: firstTo ? parseAddress(typeof firstTo === "string" ? firstTo : "") : { name: "", email: "" },
    me: details.identityId ? await identityInfo(details.identityId) : { name: "", email: "" },
    subject: details.subject || "", answers,
    dateFormat: s["snippets.dateFormat"], locale: s["snippets.locale"], fallbackName: s["snippets.fallbackName"]
  };
}

/** Insert plain text into a compose tab at the configured position. */
export async function insertIntoCompose(tabId, text, position) {
  const s = await getSettings();
  const pos = position || s["snippets.position"];
  const details = await messenger.compose.getComposeDetails(tabId);
  if (details.isPlainText) {
    const body = details.plainTextBody || "";
    const { editable, tail } = splitComposePlain(body);
    let next;
    if (pos === "bottom") next = body.replace(/\s*$/, "") + "\n\n" + text + "\n";
    else if (pos === "replace") next = text + "\n\n" + tail;
    else if (pos === "beforeSignature") { const i = body.indexOf("\n-- \n"); next = i >= 0 ? body.slice(0, i) + "\n" + text + body.slice(i) : body + "\n" + text; }
    else next = text + "\n" + editable + (tail ? "\n" + tail : "");
    await messenger.compose.setComposeDetails(tabId, { plainTextBody: next });
    return;
  }
  const html = details.body || "<html><body></body></html>";
  const { head, editable, tail } = splitComposeHtml(html);
  const block = `<div class="tl-snippet">${textToHtml(text)}</div>`;
  let next;
  if (pos === "bottom") next = head + editable + tail.replace(/<\/body>/i, block + "</body>");
  else if (pos === "replace") next = head + block + tail;
  else if (pos === "beforeSignature") {
    const sig = tail.search(/<(div|pre)[^>]*class="moz-signature"/i);
    next = sig >= 0 ? head + editable + tail.slice(0, sig) + block + tail.slice(sig) : head + editable + block + tail;
  } else {
    const trimmed = editable.replace(/^(\s*<p>\s*(<br\s*\/?>)?\s*<\/p>|\s*<br\s*\/?>)+/i, "");
    next = head + block + trimmed + tail;
  }
  await messenger.compose.setComposeDetails(tabId, { body: next });
}

export async function insertSnippet(tabId, index, answers = {}) {
  const s = await getSettings();
  const items = await listSnippets();
  const snip = items[index];
  if (!snip) throw new Error(t("Snippet not found"));
  const details = await messenger.compose.getComposeDetails(tabId);
  let text = expandSnippet(snip.body, await contextFor(details, answers));
  const split = splitSubject(text);
  if (split.subject && s["snippets.setSubjectIfEmpty"] && !details.subject) {
    await messenger.compose.setComposeDetails(tabId, { subject: split.subject });
    text = split.body;
  } else if (split.subject) text = split.body;
  await insertIntoCompose(tabId, text);
}

export async function buildNudgeBody(template, item) {
  const s = await getSettings();
  const to = parseAddress(String(item.to || "").split(",")[0] || "");
  let me = { name: "", email: "" };
  try { const accs = await messenger.accounts.list(false); const i = accs[0]?.identities?.[0]; if (i) me = { name: i.name, email: i.email }; } catch { /* */ }
  return expandSnippet(template, { to, me, subject: item.subject, dateFormat: s["snippets.dateFormat"], locale: s["snippets.locale"], fallbackName: s["snippets.fallbackName"] });
}

export { escapeHtml };
