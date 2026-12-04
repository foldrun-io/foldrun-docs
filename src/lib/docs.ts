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
  allDocs,
  groupedDocs as indexGroupedDocs,
  docTitle as indexDocTitle,
  docSummary as indexDocSummary,
  GROUPS as INDEX_GROUPS,
  type DocGroup,
} from "../../index.ts";
import { brandText } from "./brand.ts";

const branded = (g: DocGroup): DocGroup => ({ ...g, title: brandText(g.title), blurb: brandText(g.blurb) });

export { allDocs, type DocGroup };
export const GROUPS: DocGroup[] = INDEX_GROUPS.map(branded);
export const groupedDocs = (): DocGroup[] => indexGroupedDocs().map(branded);
// The markdown is branded before the index reads it: a summary strips
// backticks, and "`foldrun` needs no account" must keep the command's name.
export const docTitle = (raw: string, slug: string): string => indexDocTitle(brandText(raw), slug);
export const docSummary = (raw: string, limit?: number): string => indexDocSummary(brandText(raw), limit);
