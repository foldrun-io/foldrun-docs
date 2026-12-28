// Every request to this Pages project passes through here.
//
// The project answers on its own *.pages.dev address as well as on
// docs.foldrun.io, and search engines treat those as two sites with the same
// content. The production alias redirects to the real domain, permanently,
// so nothing is ever indexed there. Branch previews (anything else under
// .pages.dev) and dev (docs.foldrun.dev) keep serving — that is what they
// are for — but with a header that keeps them out of every index.

// Two Pages projects build this repo: foldrun's, and CloudAgent's
// (PUBLIC_BRAND=cloudagent, docs.cloudagent.ir). Each production alias
// redirects to its own domain; both domains are indexed.
const ALIASES: Record<string, string> = {
  "foldrun-docs-f24.pages.dev": "docs.foldrun.io",
  "cloudagent-docs.pages.dev": "docs.cloudagent.ir",
};
const CANONICAL = new Set(Object.values(ALIASES));

// docs.cloudagent.ir reaches visitors through ArvanCloud, then Cloudflare for
// SaaS on the foldrun.io zone, then the cloudagent-edge Worker, which fetches
// this project's pages.dev address and marks the request with this header. A
// request so marked is served as its canonical domain: no redirect (it would
// loop) and no noindex. Anyone can send the header; all it gets them is the
// same public page without the redirect.
const EDGE_HEADER = "x-cloudagent-edge";

// The shape of a Pages Function's context, spelled out here rather than
// pulled from @cloudflare/workers-types: two fields are all this uses.
type Context = { request: Request; next: () => Promise<Response> };

export const onRequest = async ({ request, next }: Context): Promise<Response> => {
  const url = new URL(request.url);
  const canonical = ALIASES[url.hostname];
  const edge = canonical === "docs.cloudagent.ir" && request.headers.get(EDGE_HEADER) === "1";
  const renamed = /^(\/en)?\/(team-and-access|workspaces|koder)\/?$/.exec(url.pathname);
  if (renamed) {
    const slug = { "team-and-access": "organization-and-access", workspaces: "projects", koder: "code" }[renamed[2]];
    url.pathname = `${renamed[1] ?? ""}/${slug}/`;
    if (canonical) {
      url.hostname = canonical;
      url.protocol = "https:";
    }
    return Response.redirect(url.toString(), 301);
  }
  if (edge) return next();
  if (canonical) {
    url.hostname = canonical;
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  const res = await next();
  // Anything but the real domain: branch previews and dev (docs.foldrun.dev,
  // 23 Nov 2026 — the foldrun.dev zone also sets this header on every name).
  if (!CANONICAL.has(url.hostname)) {
    const out = new Response(res.body, res);
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return out;
  }
  return res;
};
