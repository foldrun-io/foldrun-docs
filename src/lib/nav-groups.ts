// The docs, grouped, in one language: the sidebar, the home page's cards and
// the previous/next links all read this, so they cannot disagree.
//
// English: every doc, from the grouping the dashboard uses too. Persian: the
// same groups and order; a doc with a Persian page (brands/<brand>/fa/) shows
// its Persian title and links to it, one without shows its English title,
// marked, and links to the English page.

import { getCollection } from "astro:content";
import { groupedDocs, docTitle, docSummary } from "./docs.ts";
import { docHref, groupText, fill, type Lang } from "../i18n/i18n.ts";
import { BRAND_NAME } from "./brand.ts";

/** Withheld from the site: draft/private: true, or public: false in the
 *  frontmatter (the same gate as the docs index, index.ts). */
export const shown = (entry: { data: unknown }): boolean => {
  const d = entry.data as { draft?: boolean; private?: boolean; public?: boolean } | undefined;
  return d?.draft !== true && d?.private !== true && d?.public !== false;
};

export interface NavDoc { slug: string; title: string; summary: string; href: string; english: boolean }
export interface NavGroup { title: string; blurb: string; docs: NavDoc[] }

export async function navGroups(lang: Lang): Promise<NavGroup[]> {
  const english = new Map((await getCollection("docs")).filter(shown).map((e) => [e.id, e]));
  const persian = lang === "fa" ? new Map((await getCollection("fa")).filter(shown).map((e) => [e.id, e])) : new Map();
  return groupedDocs()
    .map((g) => {
      const text = groupText(lang, g);
      const docs = g.slugs
        .filter((s) => english.has(s))
        .map((slug): NavDoc => {
          const own = persian.get(slug);
          const raw = (own ?? english.get(slug)!).body ?? "";
          return { slug, title: docTitle(raw, slug), summary: docSummary(raw), href: docHref(own || lang === "en" ? lang : "en", slug), english: lang !== "en" && !own };
        });
      return { title: fill(text.title, { name: BRAND_NAME }), blurb: fill(text.blurb, { name: BRAND_NAME }), docs };
    })
    .filter((g) => g.docs.length);
}
