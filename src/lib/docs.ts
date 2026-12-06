// The one import of the docs index.
//
// index.ts sits at the root of this repo beside the markdown, and the
// dashboard imports the same file through a tsconfig alias. This hop is
// written once so that if the index moves, one line changes rather than five.
//
// Titles, summaries and group names come out in the build's brand
// (src/lib/brand.ts): the CloudAgent build says CloudAgent in the sidebar,
// the cards and the meta description as it does in the prose.

import {
  allDocs as indexAllDocs,
  groupedDocs as indexGroupedDocs,
  docTitle as indexDocTitle,
  docSummary as indexDocSummary,
  GROUPS as INDEX_GROUPS,
  type DocGroup,
} from "../../index.ts";
import { readdirSync } from "node:fs";
import { BRAND, WITHHELD, brandText, brandMarkdown } from "./brand.ts";

const branded = (g: DocGroup): DocGroup => ({ ...g, title: brandText(g.title), blurb: brandText(g.blurb) });

export { type DocGroup };
/** Every doc this build publishes: CloudAgent's leaves out WITHHELD (brand.ts). */
export const allDocs = (): string[] => indexAllDocs().filter((s) => !WITHHELD.has(s));
export const GROUPS: DocGroup[] = INDEX_GROUPS.map(branded);
/** This brand's own pages (brands/<brand>/*.md, content.config.ts), each after the doc it follows in
 *  the sidebar; one not placed here lands at the end of the first group. */
const BRAND_AFTER: Record<string, string> = { "claude-code": "koder" };
export function brandDocs(): string[] {
  if (BRAND === "foldrun") return [];
  try {
    return readdirSync(`brands/${BRAND}`).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")).sort();
  } catch {
    return [];
  }
}
export const groupedDocs = (): DocGroup[] => {
  const groups = indexGroupedDocs()
    .map((g) => ({ ...g, slugs: g.slugs.filter((s) => !WITHHELD.has(s)) }))
    .filter((g) => g.slugs.length)
    .map(branded);
  for (const slug of brandDocs()) {
    const after = BRAND_AFTER[slug];
    const g = groups.find((x) => after && x.slugs.includes(after)) ?? groups[0];
    if (!g) continue;
    const at = after ? g.slugs.indexOf(after) + 1 : g.slugs.length;
    g.slugs = [...g.slugs.slice(0, at || g.slugs.length), slug, ...g.slugs.slice(at || g.slugs.length)];
  }
  return groups;
};
// The markdown is branded before the index reads it: a summary strips
// backticks, and "`foldrun` needs no account" must keep the command's name.
export const docTitle = (raw: string, slug: string): string => indexDocTitle(brandMarkdown(raw), slug);
export const docSummary = (raw: string, limit?: number): string => indexDocSummary(brandMarkdown(raw), limit);
