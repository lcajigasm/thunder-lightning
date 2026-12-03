import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { updateUrl, withUpdateUrl, updatesJson } from "../scripts/self-update.mjs";

const manifest = JSON.parse(readFileSync(new URL("../extension/manifest.json", import.meta.url), "utf8"));
const id = manifest.browser_specific_settings.gecko.id;

test("the source manifest has no update_url (addons.thunderbird.net rejects it)", () => {
  assert.equal(manifest.browser_specific_settings.gecko.update_url, undefined);
});

test("withUpdateUrl adds the GitHub update_url to a copy of the manifest", () => {
  const url = updateUrl();
  assert.equal(url, "https://github.com/lcajigasm/thunder-lightning/releases/latest/download/updates.json");
  const m = withUpdateUrl(manifest, url);
  assert.equal(m.browser_specific_settings.gecko.update_url, url);
  assert.equal(m.browser_specific_settings.gecko.id, id);
  assert.equal(manifest.browser_specific_settings.gecko.update_url, undefined);
  assert.throws(() => withUpdateUrl(manifest, "http://example.com/updates.json"), /https/);
  assert.throws(() => withUpdateUrl({ version: "1.0" }, url), /gecko\.id/);
});

test("updatesJson lists this version with its download link and hash", () => {
  const bytes = Buffer.from("fake xpi");
  const json = updatesJson(manifest, bytes, { repo: "someone/fork", tag: "v9.9.9" });
  const [u] = json.addons[id].updates;
  assert.equal(u.version, manifest.version);
  assert.equal(u.update_link, `https://github.com/someone/fork/releases/download/v9.9.9/thunder-lightning-${manifest.version}.xpi`);
  assert.equal(u.update_hash, `sha256:${createHash("sha256").update(bytes).digest("hex")}`);
  assert.equal(u.update_info_url, "https://github.com/someone/fork/releases/tag/v9.9.9");
  assert.equal(u.applications.gecko.strict_min_version, manifest.browser_specific_settings.gecko.strict_min_version);
});

test("updatesJson defaults the tag to v<version> and the repo to the project", () => {
  const [u] = updatesJson(manifest, Buffer.alloc(0)).addons[id].updates;
  assert.match(u.update_link, new RegExp(`^https://github\\.com/lcajigasm/thunder-lightning/releases/download/v${manifest.version.replace(/\./g, "\\.")}/`));
});
