// robots.txt, generated from DOCS_URL rather than hardcoded.
//
// The static asset it replaced always advertised the production host and
// `Allow: /` — so a staging build (PUBLIC_SITE_URL overridden) shipped a
// robots that invited crawlers in and pointed them at a production sitemap.
// Here production opens the door; anything else closes it.

import type { APIRoute } from "astro";
import { DOCS_URL, APP_HOST } from "../lib/site.ts";
import { BUILT_DOCS_URL } from "../lib/brand.ts";

/** Each brand's production docs (src/lib/brand.ts). */
const PROD_ORIGINS = ["https://docs.foldrun.io", "https://docs.cloudagent.ir"];

export const GET: APIRoute = () => {
  // The address this build is served at, not the one its links name: a
  // CloudAgent preview's links say docs.cloudagent.ir but it is not production.
  const isProd = PROD_ORIGINS.includes(DOCS_URL) && PROD_ORIGINS.includes(BUILT_DOCS_URL);
  const body = isProd
    ? [
        "# The docs are the surface a first-time reader finds, so they are",
        `# open; ${APP_HOST} serves the dashboard behind a login and is not.`,
        "User-agent: *",
        "Allow: /",
        "",
        `Sitemap: ${DOCS_URL}/sitemap-index.xml`,
        "",
      ].join("\n")
    : [
        "# Non-production build — keep it out of every index.",
        "User-agent: *",
        "Disallow: /",
        "",
      ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
