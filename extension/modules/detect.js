// Pure detectors (unit-tested): List-Unsubscribe parsing and tracker detection.
import { domainOf } from "./util.js";
import { t } from "./i18n.js";

export function parseListUnsubscribe(value = "", post = "") {
  const urls = (String(value).match(/<([^>]+)>/g) || []).map((x) => x.slice(1, -1).trim());
  const https = urls.find((u) => /^https:\/\//i.test(u)) || null;
  const http = https || urls.find((u) => /^http:\/\//i.test(u)) || null;
  const mailto = urls.find((u) => /^mailto:/i.test(u)) || null;
  const oneClick = Boolean(https) && /List-Unsubscribe=One-Click/i.test(String(post));
  return { https, http, mailto, oneClick, any: Boolean(http || mailto) };
}

export function parseMailto(uri) {
  const u = String(uri).replace(/^mailto:/i, "");
  const [addr, query = ""] = u.split("?");
  const params = new URLSearchParams(query);
  return { to: decodeURIComponent(addr), subject: params.get("subject") || "unsubscribe", body: params.get("body") || "unsubscribe" };
}

function hostOf(url) { try { return new URL(url).hostname.toLowerCase(); } catch { return ""; } }

function hostMatches(host, domains) {
  return domains.find((d) => { const x = String(d).toLowerCase().trim(); return x && (host === x || host.endsWith("." + x)); }) || null;
}

function attr(tag, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return m ? (m[2] ?? m[3] ?? m[4] ?? "") : null;
}

function styleDim(tag, prop) {
  const style = attr(tag, "style") || "";
  const m = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*(\\d+(?:\\.\\d+)?)px`, "i").exec(style);
  return m ? Number(m[1]) : null;
}

/**
 * Detect tracking pixels and tracked links in an HTML body.
 * opts: { pixelMaxSize, domains[], params[], detectPixels, detectLinks }
 */
export function detectTrackers(html = "", opts = {}) {
  const o = { pixelMaxSize: 3, domains: [], params: [], detectPixels: true, detectLinks: true, ...opts };
  const pixels = [];
  const links = [];
  if (o.detectPixels) {
    for (const tag of String(html).match(/<img\b[^>]*>/gi) || []) {
      const src = attr(tag, "src") || "";
      if (!/^https?:/i.test(src)) continue;
      const w = Number(attr(tag, "width")) || styleDim(tag, "width");
      const h = Number(attr(tag, "height")) || styleDim(tag, "height");
      const hidden = /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)/i.test(attr(tag, "style") || "");
      const tiny = (w && w <= o.pixelMaxSize) || (h && h <= o.pixelMaxSize);
      const host = hostOf(src);
      const known = hostMatches(host, o.domains);
      const pathy = /\/(open|track|pixel|beacon|o\.gif|wf\/open|e\/o|trk|t\.gif|imp)\b/i.test(src);
      if (tiny || hidden || (known && (pathy || !w))) {
        pixels.push({ src, host, reason: tiny ? t("tiny size") : hidden ? t("hidden image") : t("tracking domain ({domain})", { domain: known }) });
      }
    }
  }
  if (o.detectLinks) {
    const seen = new Set();
    for (const tag of String(html).match(/<a\b[^>]*>/gi) || []) {
      const href = attr(tag, "href") || "";
      if (!/^https?:/i.test(href) || seen.has(href)) continue;
      seen.add(href);
      const host = hostOf(href);
      const known = hostMatches(host, o.domains);
      let params = [];
      try { params = [...new URL(href).searchParams.keys()].filter((k) => o.params.includes(k)); } catch { /* ignore */ }
      if (known || params.length) links.push({ href, host, reason: known ? t("redirect via {domain}", { domain: known }) : t("parameters: {params}", { params: params.join(", ") }) });
    }
  }
  const services = [...new Set([...pixels, ...links].map((x) => (hostMatches(x.host, o.domains) || x.host)).filter(Boolean))];
  return { pixels, links, services, count: pixels.length + links.length };
}

export function senderKey(email) { return String(email).toLowerCase(); }
export { domainOf };
