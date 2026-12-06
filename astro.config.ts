// The docs site: static files, nothing else.
//
// Its own project on its own domain (docs.foldrun.io, and docs.cloudagent.ir
// with PUBLIC_BRAND=cloudagent: see src/lib/brand.ts) because the docs are
// their own repo — the markdown here is the single source the platform's
// consistency tests police, and the dashboard renders the same files. No
// adapter and no SSR: everything is knowable at build time.

import { defineConfig } from "astro/config";
import { existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";
import { docLinks } from "./src/lib/doc-links.ts";
import { headingIds } from "./src/lib/heading-ids.ts";
import { brandWords, BRAND, CLOUDAGENT } from "./src/lib/brand.ts";
import { DOCS_URL, SITE_URL, APP_URL } from "./src/lib/site.ts";
import { allDocs, brandDocs } from "./src/lib/docs.ts";

// docs.cloudagent.ir is Persian at the root and English under /en/
// (src/i18n/i18n.ts), so an English doc's links to other docs point there.
const EN = BRAND === "cloudagent" ? "/en" : "";

// A Persian address with no Persian page only sends the reader to the
// English one (src/pages/[...lang]/[slug].astro): not for the sitemap.
const PERSIAN = new Set(BRAND === "cloudagent" && existsSync("brands/cloudagent/fa") ? readdirSync("brands/cloudagent/fa").map((f) => f.replace(/\.md$/, "")) : []);
const inSitemap = (page: string) => {
  if (BRAND !== "cloudagent") return true;
  const path = new URL(page).pathname;
  if (path === "/" || path.startsWith("/en/")) return true;
  return PERSIAN.has(path.replace(/^\/|\/$/g, ""));
};

export default defineConfig({
  site: DOCS_URL,
  // CloudAgent's build keeps its own cache of rendered pages: one checkout
  // builds both (npm run check), and a page rendered for foldrun must never
  // be served from cache to CloudAgent's build, or the other way round.
  // CloudAgent's facts (hosts, gateway) live inside the markdown plugin,
  // where Astro's cache key does not see them: a cache per set of facts.
  ...(BRAND === "cloudagent" ? { cacheDir: `./node_modules/.astro-cloudagent-${createHash("sha256").update(JSON.stringify(CLOUDAGENT)).digest("hex").slice(0, 12)}` } : {}),
  integrations: [sitemap({ filter: inSitemap })],
  markdown: {
    // [[scaling-adr]] in a doc becomes a link to that doc. See doc-links.ts.
    // Headings: GitHub's slug, a "/" read as "-" so checks#config-x resolves.
    // See heading-ids.ts. The brand's name in prose: see brand.ts.
    processor: satteri({ mdastPlugins: [docLinks(EN), brandWords({ site: SITE_URL, app: APP_URL, docs: `${DOCS_URL}${EN}` }, undefined, [...allDocs(), ...brandDocs()])], hastPlugins: [headingIds()] }),
    shikiConfig: { themes: { light: "github-light", dark: "github-dark-default" } },
  },
  vite: { plugins: [tailwind()] },
});
