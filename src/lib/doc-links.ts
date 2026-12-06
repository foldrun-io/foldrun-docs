// [[scaling-adr]] → a link, when a doc by that name actually ships.
//
// The docs cross-reference each other in the same [[ ]] the runtime resolves
// inside a workspace. Rendered as-is they are dead brackets on a public page.
// Rendered as links unconditionally they are worse: grammar-adr.md writes
// [[agent]] and [[flow:name]] as *syntax*, describing the format rather than
// pointing at anything, and every one of those would 404.
//
// So the rule is the one resolveDocLinks already uses: resolve what exists,
// leave the rest as prose. Membership is checked against the shipped docs, so
// this cannot drift from what /docs actually serves.
//
// Only `text` nodes are visited. That is what keeps [[agent]] inside a fence or
// backticks untouched — those parse to `code` and `inlineCode`, which carry
// their content as a string and are never descended into.

import type { MdastPluginDefinition } from "satteri";
import { allDocs, brandDocs } from "./docs.ts";

type Text = { type: "text"; value: string };
type Link = { type: "link"; url: string; title: null; children: Text[] };

// A markdown link to another doc is written relative — `[Runs](runs#test-runs)`
// — because the dashboard serves the docs as /dashboard/docs/<slug>, where
// that resolves to the right page. This site serves /<slug>/ with a trailing
// slash, where the same href resolved to /agents/runs: no such page, and the
// host answered with its fallback page instead of an error, so ~60 links were
// quietly dead. Here a link to a shipped doc becomes absolute. An absolute
// one (`/deploying/`) gets the base too: on CloudAgent's site the root is the
// Persian page, so an English page's link would change language.
const RELATIVE_DOC = /^(?:\.\/)?([a-z0-9][a-z0-9-]*)(?:\.md)?\/?([?#].*)?$/;
/** `/deploying/`, `/` (the home): written from the root, as the foldrun build serves it. */
const ROOT_DOC = /^\/(?:([a-z0-9][a-z0-9-]*)\/?)?([?#].*)?$/;

const WIKILINK = /\[\[([^\]]+)\]\]/g;

/** A file at this repo's root a doc links to, served from GitHub. */
const REPO_FILE = /^LICENSE$/;
const REPO_URL = "https://github.com/foldrun-io/foldrun-docs";

// Annotated as the plugin type so `text`'s node and context are typed by the
// pipeline rather than by a hand-written guess at its shape.
/** base: where the English docs are served ("" or "/en", astro.config.ts). */
export function docLinks(base = ""): MdastPluginDefinition {
  const shipped = new Set([...allDocs(), ...brandDocs()]);
  // CloudAgent's Persian pages (brands/cloudagent/fa/) are served at the
  // root: their links stay in Persian, at the root, not under the English base.
  const baseFor = (ctx: { fileURL?: URL }) =>
    ctx.fileURL && decodeURIComponent(ctx.fileURL.pathname).includes("/brands/cloudagent/fa/") ? "" : base;

  return {
    name: "foldrun-doc-links",
    text(node, ctx) {
      if (!node.value.includes("[[")) return;

      const out: (Text | Link)[] = [];
      let last = 0;
      let matched = false;
      let m: RegExpExecArray | null;
      WIKILINK.lastIndex = 0;

      while ((m = WIKILINK.exec(node.value))) {
        const slug = m[1].trim();
        if (!shipped.has(slug)) continue; // syntax, not a reference
        if (m.index > last) out.push({ type: "text", value: node.value.slice(last, m.index) });
        out.push({
          type: "link",
          url: `${baseFor(ctx)}/${slug}/`,
          title: null,
          children: [{ type: "text", value: slug }],
        });
        last = m.index + m[0].length;
        matched = true;
      }

      if (!matched) return;
      if (last < node.value.length) out.push({ type: "text", value: node.value.slice(last) });
      ctx.replaceNode(node, out);
    },
    // A reference definition ([g]: /claude-code/) is a link too.
    definition(node, ctx) {
      relink(node, ctx);
    },
    link(node, ctx) {
      relink(node, ctx);
    },
  };

  function relink(node: { url: string }, ctx: { fileURL?: URL; setProperty: (n: never, k: "url", v: string) => void }) {
    // A repo file beside the docs (LICENSING.md's "[LICENSE](LICENSE)": the
    // same file in every foldrun repo) is not a page here; on GitHub it is.
    if (REPO_FILE.test(node.url)) return ctx.setProperty(node as never, "url", `${REPO_URL}/blob/main/${node.url}`);
    const m = RELATIVE_DOC.exec(node.url);
    if (m && shipped.has(m[1])) return ctx.setProperty(node as never, "url", `${baseFor(ctx)}/${m[1]}/${m[2] ?? ""}`);
    // Only a two-language build moves a root link: foldrun's pages keep theirs as written.
    const r = base ? ROOT_DOC.exec(node.url) : null;
    if (r && (!r[1] || shipped.has(r[1]))) ctx.setProperty(node as never, "url", `${baseFor(ctx)}/${r[1] ? `${r[1]}/` : ""}${r[2] ?? ""}`);
  }
}
