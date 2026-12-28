// The name koder is retired (owner, 28 Dec 2026): the CLI is `foldrun` and `cloudagent`, the coding agent
// `foldrun code` and `cloudagent`. No page says koder in what a reader sees, except the lines below.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
/** [files, what may stay, why]. */
const ALLOW = [
  [/(^|\/)api\.md$/, /`koder_sessions_at_once`/g, "a value the API answers"],
  [/(^|\/)cli\.md$/, /koder\.log(?:\.1)?/g, "the log file's name on the reader's disk"],
  // One short note, for people who have the old command.
  [/^cli\.md$/, /^\*\*If you know the command as `koder`:\*\*[\s\S]*?starts it too\.$/gm, "the note for existing users"],
  [/^brands\/cloudagent\/fa\/cli\.md$/, /^\*\*اگر این دستور را با نام `koder` می‌شناسید:\*\*[\s\S]*?هم آن را اجرا می‌کند\.$/gm, "the same note in Persian"],
];

/** Comments are for us, but a CloudAgent block inside one is a CloudAgent reader's text. */
const seen = (text) => text.replace(/<!--(?!\s*(?:brand:|\/brand))[\s\S]*?-->/g, "");

function pages(dir = "") {
  const at = path.join(root, dir);
  return fs.readdirSync(at, { withFileTypes: true }).flatMap((e) => {
    const f = path.posix.join(dir, e.name);
    if (e.isDirectory()) return dir.startsWith("brands") || e.name === "brands" ? pages(f) : [];
    return e.name.endsWith(".md") ? [f] : [];
  });
}

test("no page says koder, in either edition or language", () => {
  const files = pages();
  assert.ok(files.includes("code.md") && files.includes("brands/cloudagent/fa/code.md"));
  assert.ok(!files.some((f) => /koder/i.test(f)), "no page is named koder");
  const found = [];
  for (const f of files) {
    let text = seen(fs.readFileSync(path.join(root, f), "utf8"));
    for (const [where, what] of ALLOW) if (where.test(f)) text = text.replace(what, "");
    for (const line of text.split("\n")) if (/koder/i.test(line)) found.push(`${f}: ${line.slice(0, 160)}`);
  }
  assert.deepEqual(found, []);
});

test("what CloudAgent's edition writes for the CLI is cloudagent and CLOUDAGENT_…", async () => {
  const { CLOUDAGENT, brandCode } = await import("../src/lib/brand.ts");
  assert.equal(CLOUDAGENT.env, "CLOUDAGENT");
  for (const v of ["TOKEN", "URL", "TIMEOUT", "HOME", "NO_AUTO_UPDATE", "A2A_KEY", "CODE_RESOURCES"]) assert.equal(brandCode(`FOLDRUN_${v}`), `CLOUDAGENT_${v}`);
  assert.equal(brandCode("FOLDRUN_CODE_LOG=off foldrun code"), "CLOUDAGENT_LOG=off cloudagent");
  assert.equal(brandCode("FOLDRUN_REPLY_FILE"), "FOLDRUN_REPLY_FILE", "the platform's own");
});
