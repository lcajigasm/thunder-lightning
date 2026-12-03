// web-ext lint uses Firefox's rules, which reject Thunderbird experiments ("experiment_apis" is a
// privileged field in Firefox, but a normal one in Thunderbird and on addons.thunderbird.net).
// So: lint a temporary copy without that field, and check the experiment files separately.
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const SRC = new URL("../extension/", import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(SRC, "manifest.json"), "utf8"));

let failed = false;
for (const [name, api] of Object.entries(manifest.experiment_apis || {})) {
  for (const file of [api.schema, api.parent?.script].filter(Boolean)) {
    if (!existsSync(join(SRC, file))) { console.error(`experiment ${name}: missing ${file}`); failed = true; }
  }
  JSON.parse(readFileSync(join(SRC, api.schema), "utf8"));
  const check = spawnSync(process.execPath, ["--check", join(SRC, api.parent.script)], { stdio: "inherit" });
  if (check.status !== 0) failed = true;
  else console.log(`experiment ${name}: schema and implementation OK`);
}

const dir = mkdtempSync(join(tmpdir(), "tl-lint-"));
try {
  cpSync(SRC, dir, { recursive: true });
  delete manifest.experiment_apis;
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
  const r = spawnSync("npx", ["web-ext", "lint", "--source-dir", dir, "--self-hosted", ...process.argv.slice(2)], { stdio: "inherit" });
  if (r.status !== 0) failed = true;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
