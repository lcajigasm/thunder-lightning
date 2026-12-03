// Self-updates for the .xpi attached to GitHub releases.
//
// Thunderbird checks the manifest's browser_specific_settings.gecko.update_url about once a day and
// installs any newer version listed there. The GitHub build points it at the updates.json attached to
// the latest release; the build for addons.thunderbird.net must not have an update_url, so the source
// manifest never carries one and it is only added to the packaged copy.
//
//   node scripts/self-update.mjs manifest <manifest.json> [updateUrl]   adds update_url to that file
//   node scripts/self-update.mjs updates <xpi> <out.json>               writes the update manifest
//
// Environment: GITHUB_REPOSITORY (owner/name) and TAG (release tag, v<version> by default).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const DEFAULT_REPO = "lcajigasm/thunder-lightning";

export const updateUrl = (repo = DEFAULT_REPO) =>
  `https://github.com/${repo}/releases/latest/download/updates.json`;

/** The manifest with update_url set (a copy; the input is not changed). */
export function withUpdateUrl(manifest, url) {
  const m = structuredClone(manifest);
  const gecko = m.browser_specific_settings?.gecko;
  if (!gecko?.id) throw new Error("manifest has no browser_specific_settings.gecko.id");
  if (!/^https:\/\//.test(url)) throw new Error(`update_url must be https: ${url}`);
  gecko.update_url = url;
  return m;
}

/** The updates.json Thunderbird reads: this release's version, where to download it and its hash. */
export function updatesJson(manifest, xpiBytes, { repo = DEFAULT_REPO, tag } = {}) {
  const gecko = manifest.browser_specific_settings?.gecko || {};
  if (!gecko.id) throw new Error("manifest has no browser_specific_settings.gecko.id");
  const { version } = manifest;
  tag ||= `v${version}`;
  const base = `https://github.com/${repo}/releases`;
  const update = {
    version,
    update_link: `${base}/download/${tag}/thunder-lightning-${version}.xpi`,
    update_hash: `sha256:${createHash("sha256").update(xpiBytes).digest("hex")}`,
    update_info_url: `${base}/tag/${tag}`,
    applications: { gecko: { strict_min_version: gecko.strict_min_version || "128.0" } }
  };
  return { addons: { [gecko.id]: { updates: [update] } } };
}

function main([cmd, ...args]) {
  const repo = process.env.GITHUB_REPOSITORY || DEFAULT_REPO;
  if (cmd === "manifest") {
    const [file, url = updateUrl(repo)] = args;
    const m = JSON.parse(readFileSync(file, "utf8"));
    writeFileSync(file, JSON.stringify(withUpdateUrl(m, url), null, 2) + "\n");
  } else if (cmd === "updates") {
    const [xpi, out] = args;
    const manifest = JSON.parse(readFileSync(new URL("../extension/manifest.json", import.meta.url), "utf8"));
    const json = updatesJson(manifest, readFileSync(xpi), { repo, tag: process.env.TAG });
    writeFileSync(out, JSON.stringify(json, null, 2) + "\n");
  } else {
    console.error("usage: self-update.mjs manifest <manifest.json> [url] | updates <xpi> <out.json>");
    process.exit(2);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
