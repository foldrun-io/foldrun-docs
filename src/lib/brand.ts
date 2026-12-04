// Which brand this build of the docs wears: foldrun (docs.foldrun.io) or
// CloudAgent (docs.cloudagent.ir, the Iranian brand on the same platform;
// owner, 2 and 4 Dec 2026). One build setting, PUBLIC_BRAND, decides; the
// markdown is the same file for both.
//
// What changes: the name and mark in the header and footer, the links to the
// brand's own site and dashboard, page titles, and the word "foldrun" in
// prose. What does not: code, commands and host names (`foldrun check`,
// api.foldrun.io), because those are what a reader types.

import { readFileSync, readdirSync } from "node:fs";
import type { MdastPluginDefinition } from "satteri";

export type Brand = "foldrun" | "cloudagent";
// Read from the build's environment: the config file sees process.env, pages see import.meta.env.
const wanted = import.meta.env?.PUBLIC_BRAND ?? (typeof process === "undefined" ? undefined : process.env.PUBLIC_BRAND);
export const BRAND: Brand = wanted === "cloudagent" ? "cloudagent" : "foldrun";
export const BRAND_NAME = BRAND === "cloudagent" ? "CloudAgent" : "foldrun";

// The word alone: not inside a host, path, package or address (foldrun.io,
// @foldrun/core, foldrun-docs, /foldrun), and not a sentence's full stop
// mistaken for one ("in foldrun." is the word; "foldrun.io" is a host).
// Nor a command written without backticks ("foldrun deploy from a folder"):
// what a reader types stays foldrun. The commands are the ones the docs
// themselves write in backticks (`foldrun approvals`), read at build time, so
// a new command needs no edit here.
function commandWords(): string[] {
  const words = new Set<string>();
  try {
    for (const f of readdirSync(process.cwd())) {
      if (!f.endsWith(".md")) continue;
      for (const m of readFileSync(f, "utf8").matchAll(/`foldrun ([a-z][a-z0-9-]*)/g)) words.add(m[1]);
    }
  } catch {
    // Not a build of this repo: no command words, the plain rule below.
  }
  return [...words].sort((a, b) => b.length - a.length);
}
const VERBS = commandWords().join("|");
const WORD = new RegExp(`(?<![\\w./@:\`-])[Ff]oldrun(?!\\.[A-Za-z]|[\\w@/\`-]${VERBS ? `| (?:${VERBS})\\b` : ""})`, "g");

/** Text with the brand's name in place of "foldrun". */
export function brandText(text: string, name: string = BRAND_NAME): string {
  return name === "foldrun" ? text : text.replace(WORD, name);
}

/** A heading's text as written, for its anchor: no doc's heading says
 *  CloudAgent itself, so this undoes brandText exactly and every #anchor is
 *  the same in both builds. */
export function unbrandText(text: string): string {
  return BRAND === "foldrun" ? text : text.replaceAll(BRAND_NAME, "foldrun");
}

/** foldrun's own pages a doc links to, and where the brand has the same page. */
const BRAND_LINKS: [RegExp, string][] = [
  [/^https:\/\/foldrun\.io\/(pricing|features|about|privacy|terms)(\/?)(.*)$/, "https://cloudagent.ir/en/$1/$3"],
  [/^https:\/\/foldrun\.io\/?$/, "https://cloudagent.ir/en"],
  [/^https:\/\/dash\.foldrun\.io/, "https://dash.cloudagent.ir"],
  [/^https:\/\/docs\.foldrun\.io/, "https://docs.cloudagent.ir"],
];

/** The same in rendered prose: only `text` nodes, so code and links' targets keep "foldrun". */
export function brandWords(name: string = BRAND_NAME): MdastPluginDefinition {
  return {
    name: "foldrun-brand-words",
    text(node, ctx) {
      if (name === "foldrun" || !/foldrun/i.test(node.value)) return;
      const value = brandText(node.value, name);
      if (value !== node.value) ctx.setProperty(node, "value", value);
    },
    link(node, ctx) {
      if (name === "foldrun") return;
      for (const [from, to] of BRAND_LINKS) {
        if (from.test(node.url)) return ctx.setProperty(node, "url", node.url.replace(from, to));
      }
    },
  };
}
