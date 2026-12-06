// The docs collection is this repo's own markdown, at its root.
//
// The files are the source engineers read in a checkout — no copy, no
// duplication. The dashboard renders the same files through the index at
// ../index.ts; this project renders them as the public docs site.

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { BRAND, WITHHELD } from "./lib/brand.ts";

export const collections = {
  docs: defineCollection({
    // *.md only — the repo also holds two generated .html diagrams, which are
    // not pages and have no frontmatter to load. README.md is about building
    // this project, for GitHub; index.ts leaves it out of every list, and
    // without this it was still built as a page and put in the sitemap.
    // brands/<brand>/*.md: pages for one brand's docs site alone (the first is
    // brands/cloudagent/claude-code.md, owner 6 Dec 2026; Claude Code through
    // the platform is never in foldrun.io's docs, owner 11 Nov 2026). Kept out
    // of the root on purpose: the dashboard, the CLI's copy and the assistant
    // read only the root's *.md, so nothing else can ever list them.
    loader: glob({
      // WITHHELD: pages a brand's docs leave out (brand.ts); LICENSING.md is licensing.
      pattern: ["*.md", "!README.md", ...[...WITHHELD].map((s) => `!${s === "licensing" ? "LICENSING" : s}.md`), ...(BRAND === "foldrun" ? [] : [`brands/${BRAND}/*.md`])],
      base: ".",
      generateId: ({ entry }) => entry.replace(/^brands\/[^/]+\//, "").replace(/\.md$/, "").toLowerCase(),
    }),
  }),
  // A doc's Persian page, for a brand whose docs are Persian first
  // (docs.cloudagent.ir, owner 6 Dec 2026): brands/<brand>/fa/<slug>.md, the
  // same slug as the English doc it translates. src/i18n/i18n.ts serves it.
  fa: defineCollection({
    loader: glob({
      // foldrun's build loads CloudAgent's too (an empty pattern warns) and never serves it: LANGS is English only.
      pattern: `brands/${BRAND === "foldrun" ? "cloudagent" : BRAND}/fa/*.md`,
      base: ".",
      generateId: ({ entry }) => entry.replace(/^brands\/[^/]+\/fa\//, "").replace(/\.md$/, "").toLowerCase(),
    }),
  }),
};
