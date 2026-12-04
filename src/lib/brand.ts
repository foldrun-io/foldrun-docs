// Which brand this build of the docs wears: foldrun (docs.foldrun.io) or
// CloudAgent (docs.cloudagent.ir, the Iranian brand on the same platform;
// owner, 2 and 4 Dec 2026). One build setting, PUBLIC_BRAND, decides; the
// markdown is the same file for both.
//
// What changes: the name and mark in the header and footer, the links to the
// brand's own site and dashboard, page titles, and the word "foldrun" in
// prose. What does not: code, commands and host names (`foldrun check`,
// api.foldrun.io), because those are what a reader types.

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
// what a reader types stays foldrun.
const VERBS = "init|deploy|check|run|invoke|flow|code|browser|login|logout|secrets|eval|mcp|keys|team|me|api|update|agent|docs|schedule|storage|sessions";
const WORD = new RegExp(`(?<![\\w./@:\`-])[Ff]oldrun(?!\\.[A-Za-z]|[\\w@/\`-]| (?:${VERBS})\\b)`, "g");

/** Text with the brand's name in place of "foldrun". */
export function brandText(text: string, name: string = BRAND_NAME): string {
  return name === "foldrun" ? text : text.replace(WORD, name);
}

/** The same in rendered prose: only `text` nodes, so code and links' targets keep "foldrun". */
export function brandWords(name: string = BRAND_NAME): MdastPluginDefinition {
  return {
    name: "foldrun-brand-words",
    text(node, ctx) {
      if (name === "foldrun" || !/foldrun/i.test(node.value)) return;
      const value = brandText(node.value, name);
      if (value !== node.value) ctx.setProperty(node, "value", value);
    },
  };
}
