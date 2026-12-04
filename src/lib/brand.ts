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
const NOT_PART = "(?<![\\w./@:`-])";
const NOT_HOST = "(?!\\.[A-Za-z]|[\\w@/`-])";
// After an article it names the product, never a command ("A foldrun account").
const AFTER_ARTICLE = new RegExp(`(?<=\\b(?:[Aa]n?|[Tt]he)\\s+)${NOT_PART}[Ff]oldrun${NOT_HOST}`, "g");
const WORD = new RegExp(`${NOT_PART}[Ff]oldrun(?!\\.[A-Za-z]|[\\w@/\`-]${VERBS ? `| (?:${VERBS})\\b` : ""})`, "g");

/** Text with the brand's name in place of "foldrun". */
export function brandText(text: string, name: string = BRAND_NAME): string {
  return name === "foldrun" ? text : text.replace(AFTER_ARTICLE, name).replace(WORD, name);
}

/** A heading's text as written, for its anchor: no doc's heading says
 *  CloudAgent itself, so this undoes brandText exactly and every #anchor is
 *  the same in both builds. */
export function unbrandText(text: string): string {
  return BRAND === "foldrun" ? text : text.replaceAll(BRAND_NAME, "foldrun");
}

/** The brand's own origins, from the build's settings (src/lib/site.ts). */
export interface BrandOrigins { site: string; app: string; docs: string }

/** foldrun.io's pages the brand's site has too. */
const SITE_PAGES = new Set(["pricing", "features", "about", "privacy", "terms"]);

/** A link to foldrun's own site, dashboard or docs, pointed at the brand's;
 *  anything else (another host, a page the brand has not) is left alone. */
export function brandUrl(url: string, o: BrandOrigins): string {
  const trim = (x: string) => x.replace(/\/+$/, "");
  o = { site: trim(o.site), app: trim(o.app), docs: trim(o.docs) };
  let u: URL;
  try { u = new URL(url); } catch { return url; }
  if (u.protocol !== "https:" || u.port) return url;
  const rest = `${u.search}${u.hash}`;
  if (u.hostname === "dash.foldrun.io") return `${o.app}${u.pathname === "/" ? "" : u.pathname}${rest}`;
  if (u.hostname === "docs.foldrun.io") return `${o.docs}${u.pathname === "/" ? "" : u.pathname}${rest}`;
  if (u.hostname !== "foldrun.io") return url;
  if (u.pathname === "/" || u.pathname === "") return `${o.site}${rest}`;
  const page = /^\/([a-z-]+)\/?$/.exec(u.pathname)?.[1];
  return page && SITE_PAGES.has(page) ? `${o.site}/${page}/${rest}` : url;
}

/** The same in rendered prose: only `text` nodes, so code and links' targets keep "foldrun". */
export function brandWords(origins: BrandOrigins, name: string = BRAND_NAME): MdastPluginDefinition {
  return {
    name: "foldrun-brand-words",
    text(node, ctx) {
      if (name === "foldrun" || !/foldrun/i.test(node.value)) return;
      const value = brandText(node.value, name);
      if (value !== node.value) ctx.setProperty(node, "value", value);
    },
    link(node, ctx) {
      if (name === "foldrun") return;
      const url = brandUrl(node.url, origins);
      if (url !== node.url) ctx.setProperty(node, "url", url);
    },
  };
}
