// The customer docs (customer-docs.mjs) in CloudAgent's words, as markdown: what the cloudagent npm package
// ships on disk (foldrun-cli/scripts/sync-docs.mjs; owner, 28 Dec 2026: a package per brand). The words are
// src/lib/brand.ts's, the same ones docs.cloudagent.ir prints.
//
// brand.ts reads the brand once, from the environment, as it does in a build.

import fs from "node:fs";
import path from "node:path";
import { DROP_SECTIONS, SKIP, dropSections } from "./customer-docs.mjs";

/** `{ "agents.md": text, … }` — every customer doc in `dir` CloudAgent has, sorted by name. */
export async function cloudagentDocs(dir) {
  process.env.PUBLIC_BRAND = "cloudagent";
  const { BRAND, WITHHELD, brandMarkdown } = await import("./src/lib/brand.ts");
  if (BRAND !== "cloudagent") throw new Error("brand.ts was already loaded as foldrun's");
  const files = {};
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith(".md") || SKIP.has(name) || name.endsWith("-adr.md") || WITHHELD.has(name.slice(0, -3))) continue;
    const raw = fs.readFileSync(path.join(dir, name), "utf8");
    files[name] = `${brandMarkdown(DROP_SECTIONS[name] ? dropSections(raw, DROP_SECTIONS[name]) : raw, "CloudAgent").trimEnd()}\n`;
  }
  return files;
}
