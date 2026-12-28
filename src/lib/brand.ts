// Which brand this build of the docs wears: foldrun (docs.foldrun.io) or
// CloudAgent (docs.cloudagent.ir, the Iranian brand on the same platform;
// owner, 2 and 4 Dec 2026). One build setting, PUBLIC_BRAND, decides; the
// markdown is the same file for both.
//
// On CloudAgent nothing says foldrun (owner, 6 Dec 2026; foldrun-infra
// docs/cloudagent-koder-plan.md §2, §4): the name in prose, `cloudagent` for the
// command, CLOUDAGENT_TOKEN/CLOUDAGENT_URL, and CloudAgent's own hosts, install line,
// setup scripts and contact page, all from CLOUDAGENT below. What a name
// cannot decide is marked where the text is written (the brand marks, below).
// `npm run check:brand` builds CloudAgent's docs and fails on any "foldrun"
// outside scripts/check-brand.mjs's ALLOW. foldrun's build is byte-for-byte
// what it was: only the marks go.

import type { MdastPluginDefinition } from "satteri";
import Slugger from "github-slugger";
import { KODER_VERBS } from "./koder-verbs.ts";
// Plain JavaScript, shared with the CLI and the dashboard (customer-docs.mjs).
import { DROP_SECTIONS, withoutBrandMarks } from "../../customer-docs.mjs";

export type Brand = "foldrun" | "cloudagent";
// Read from the build's environment: the config file sees process.env, pages see import.meta.env.
const env = (name: string): string | undefined =>
  (import.meta.env as Record<string, string | undefined> | undefined)?.[name] ?? (typeof process === "undefined" ? undefined : process.env[name]);
const wanted = env("PUBLIC_BRAND");
export const BRAND: Brand = wanted === "cloudagent" ? "cloudagent" : "foldrun";
export const BRAND_NAME = BRAND === "cloudagent" ? "CloudAgent" : "foldrun";

// ---------------------------------------------------------------------------
// CloudAgent's facts: every name, host and command its docs print in place of
// foldrun's (foldrun-infra/docs/cloudagent-koder-plan.md §4, the names table;
// owner, 6 Dec 2026: "nothing says foldrun"). One place: pages never write a
// CloudAgent host. A host that is not live yet is a setting: the build's
// PUBLIC_* value when it is on CloudAgent's own domain, else the name the
// table gives it. A value off CloudAgent's domain (the Pages project's
// PUBLIC_APP_URL=https://dash.foldrun.io until prod day) is not used.

/** A URL on CloudAgent's own domain (cloudagent.ir or a name under it). */
export function onCloudAgent(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const h = new URL(url).hostname;
    return h === "cloudagent.ir" || h.endsWith(".cloudagent.ir");
  } catch {
    return false;
  }
}
const own = (name: string, fallback: string): string => {
  const v = env(name);
  return (onCloudAgent(v) ? v! : fallback).replace(/\/+$/, "");
};

export interface BrandFacts {
  /** The command a reader types. */
  cli: string;
  /** The prefix of the CLI's own variables: CLOUDAGENT_TOKEN, CLOUDAGENT_URL. */
  env: string;
  /** The brand's site, its API, dashboard and docs (origins, no trailing slash). */
  site: string;
  api: string;
  app: string;
  docs: string;
  /** Where a reader asks for help: a page, not a mailbox. */
  support: string;
  /** The one line that installs the CLI. */
  install: string;
  /** Claude Code's one-command setup, for macOS/Linux/WSL and for Windows. */
  claudeCodeSh: string;
  claudeCodePs1: string;
  /** The address Claude Code talks to from Iran (the Iran front, FOL-398):
   *  PUBLIC_GATEWAY_URL, else today's front. */
  gateway: string;
  /** Whether the dashboard answers on the brand's own name (PUBLIC_APP_URL
   *  set to it): until then the docs offer no sign-in or sign-up button. */
  appLive: boolean;
  /** The same for the API (PUBLIC_API_URL): the header's sign-up check waits for it. */
  apiLive: boolean;
}

const CA_SITE = "https://cloudagent.ir";
/** Where this build is served: the docs address it was given, a preview's
 *  *.pages.dev included (robots.txt keeps anything but production out of
 *  indexes), not the CloudAgent name its links use. */
export const BUILT_DOCS_URL = (env("PUBLIC_DOCS_URL") ?? (BRAND === "cloudagent" ? "https://docs.cloudagent.ir" : "https://docs.foldrun.io")).replace(/\/+$/, "");
/** CloudAgent's English pages on its site (PUBLIC_SITE_URL, kept to CloudAgent's domain). */
export const CLOUDAGENT_SITE_EN = `${own("PUBLIC_SITE_URL", `${CA_SITE}/en`).replace(/\/+$/, "").replace(/\/en$/, "")}/en`;
/** CloudAgent's facts as its English pages give them: the site and the
 *  contact page in English (cloudagent.ir/en), so an English page never
 *  sends its reader to a Persian one. */
export function englishFacts(f: BrandFacts): BrandFacts {
  const site = `${f.site.replace(/\/+$/, "").replace(/\/en$/, "")}/en`;
  return { ...f, site, support: `${site}/contact/`, docs: `${f.docs.replace(/\/+$/, "")}/en` };
}
export const CLOUDAGENT: BrandFacts = {
  cli: "cloudagent",
  env: "CLOUDAGENT",
  site: CA_SITE,
  api: own("PUBLIC_API_URL", "https://api.cloudagent.ir"),
  app: own("PUBLIC_APP_URL", "https://dash.cloudagent.ir"),
  docs: own("PUBLIC_DOCS_URL", "https://docs.cloudagent.ir"),
  support: `${CA_SITE}/contact/`,
  install: `curl -fsSL ${CA_SITE}/install.sh | sh`,
  claudeCodeSh: `${CA_SITE}/claude-code.sh`,
  claudeCodePs1: `${CA_SITE}/claude-code.ps1`,
  gateway: (env("PUBLIC_GATEWAY_URL") ?? "https://d3c69doqudkyqv.cloudfront.net").replace(/\/+$/, ""),
  appLive: onCloudAgent(env("PUBLIC_APP_URL")),
  apiLive: onCloudAgent(env("PUBLIC_API_URL")),
};

/** Pages CloudAgent's docs leave out: they are about foldrun the software,
 *  not the service. The same as the copy a customer gets (customer-docs.mjs:
 *  design records, the server's environment variables, the licence), and
 *  self-hosting (foldrun's open edition; CloudAgent is the hosted service). */
export const WITHHELD: ReadonlySet<string> = new Set(
  BRAND === "cloudagent" ? ["environment", "self-hosting", "licensing", "api-versioning-adr", "grammar-adr", "paas-adr", "scaling-adr"] : [],
);

const host = (origin: string) => origin.replace(/^https?:\/\//, "");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Exact names, the same in prose, code and links: each maps one written
 *  token, never a guess from a word (docs/lessons.md, 4 Dec 2026). */
function exact(f: BrandFacts): [RegExp, string][] {
  const install = f.install;
  return [
    // Installing the CLI: every spelling the docs use is one line on CloudAgent.
    [/npm (?:install|i) -g foldrun(?:@[\w.^<>~-]+)?/g, install],
    [/curl -fsSL https:\/\/foldrun\.io\/install\.sh \| (?:sh|bash)/g, install],
    // Claude Code's setup (foldrun.ir's, retiring) is the brand site's.
    [/(?:https:\/\/)?foldrun\.ir\/claude-code\.sh/g, f.claudeCodeSh],
    [/(?:https:\/\/)?foldrun\.ir\/claude-code\.ps1/g, f.claudeCodePs1],
    [/mailto:hello@foldrun\.io/g, f.support],
    [/hello@foldrun\.io/g, host(f.support).replace(/\/$/, "")],
    [/(wss?|https):\/\/api\.foldrun\.io/g, `$1://${host(f.api)}`],
    [/(?<![\w.-])api\.foldrun\.io/g, host(f.api)],
    [/https:\/\/dash\.foldrun\.io/g, f.app],
    [/(?<![\w.-])dash\.foldrun\.io/g, host(f.app)],
    [/https:\/\/docs\.foldrun\.io/g, f.docs],
    [/(?<![\w.-])docs\.foldrun\.io/g, host(f.docs)],
    [/https:\/\/foldrun\.ir/g, f.site],
    [/(?<![\w.-])foldrun\.ir\b/g, host(f.site)],
    // The dev platform's names stand for the API and dashboard in examples.
    [/https:\/\/api\.foldrun\.dev/g, f.api],
    [/https:\/\/dash\.foldrun\.dev/g, f.app],
    // Pages of foldrun.io the brand's site has too; a bare foldrun.io is the brand's site.
    [/(?:https:\/\/)?foldrun\.io\/pricing\/?/g, `${host(f.site)}/pricing/`],
    [/(?<![\w.@/-])foldrun\.io(?![\w/.-]|\.[A-Za-z])/g, host(f.site)],
    // Example names in code: a self-hosted install, a hook receiver, a function.
    [/foldrun\.example\.com/g, "agents.example.com"],
    [/hooks\.example\.com\/foldrun\b/g, "hooks.example.com/agents"],
    [/\bverifyFoldrun\b/g, "verifyWebhook"],
    [/\bverify_foldrun\b/g, "verify_webhook"],
    // A delivery hook's helpers, the function's second argument.
    [/\(req, foldrun\)/g, "(req, platform)"],
    [/(?<![\w./@$:~-])foldrun\.(?=[a-z]+\(|$)/gm, "platform."],
    // The MCP server's name in an app's config: what the setup calls it on CloudAgent.
    [/"foldrun"(: \{ "command": )/g, `"cloudagent"$1`],
    [/(\b(?:claude|codex) mcp add(?: --[\w-]+(?: (?!foldrun\b)[\w]+)?)*) foldrun\b(?!-)/g, `$1 cloudagent`],
    // The browser's MCP server, as the setup names it on CloudAgent.
    [/(?<![\w./@$:~-])foldrun-browser\b/g, `${f.cli}-browser`],
    // The coding agent's mark on what it writes (code.md), in CloudAgent's words.
    [/Co-Authored-By: foldrun <noreply@foldrun\.io>/g, "Co-Authored-By: CloudAgent"],
    [/^Exported from foldrun$/g, "Exported from CloudAgent"],
    [/Generated with foldrun from (?:foldrun\.io|cloudagent\.ir)/g, "Generated with CloudAgent"],
    // The CLI's own variables (foldrun-cli src/brand-words.mjs, SETTINGS).
    [/\bFOLDRUN_(TOKEN|URL|TIMEOUT|NO_AUTO_UPDATE|HOME|A2A_KEY|CODE_RESOURCES)\b/g, `${f.env}_$1`],
    [/\bFOLDRUN_CODE_(ACCENT|CLOUD_AT_MEMORY|LOG|STALL_MS)\b/g, `${f.env}_$1`],
  ];
}
const applyAll = (text: string, rules: [RegExp, string][]) => rules.reduce((t, [re, to]) => t.replace(re, to), text);

/** The verbs `cloudagent <verb>` has, longest first (koder-verbs.ts). */
const VERB_ALT = [...KODER_VERBS].sort((a, b) => b.length - a.length).map(esc).join("|");
// "foldrun" as the command: a word of its own (not foldrun.io, @foldrun/core,
// FOLDRUN_X, ~/.foldrun, foldrun-browser), followed by a verb, a flag, or
// nothing more on the line.
// …only where a command starts: the start of the code or a line (after a
// `$ ` prompt), after a pipe, `&&`, `;`, `(`, `$(`, `-- ` or `run: `, or as
// the value of a "command" field. An argument stays as written: `model use
// foldrun`, `{ source: "foldrun" }` and `library: "foldrun"` are values the
// API takes as they are.
const CMD_AT = String.raw`(?:^[ \t]*(?:\$ )?|(?:\|\|?|&&|;|\$?\(|--|run:)[ \t]*|"command":\s*"|command:\s*["']?)`;
const CMD = new RegExp(
  `(?<![\\w./@$:~-])(?<!library: ")(?<!libraries: \\[")foldrun(?![\\w.@/-])(?:( code)(?![\\w-])|(?= (?:${VERB_ALT})(?![\\w-])))` +
    `|(?<=${CMD_AT})foldrun(?![\\w.@/-])(?:( code)(?![\\w-])|(?= -| <| \\[| …| updated | \\d|\\s*$|\\s*[|;&)\\]"']))`,
  "gm",
);
// "foldrun's own" in a code comment or trace line is the product's.
const POSSESSIVE = /(?<![\w./@$:~-])foldrun's/g;
// The platform's version as the dashboard shows it: "foldrun v2026.10.01.3".
const PLATFORM_VERSION = /(?<![\w./@$:~-])foldrun(?= v\d{4}\.)/g;

/** Code (a fence or backticks) on CloudAgent: the command is `cloudagent`
 *  (`foldrun code` is `cloudagent` alone), hosts and variables are the brand's,
 *  and a request's `Foldrun-Version` header line goes (it is optional, and
 *  not CloudAgent's to show; plan §4). */
export function brandCode(code: string, f: BrandFacts = CLOUDAGENT): string {
  const one = (line: string) => applyAll(line, exact(f)).replace(PLATFORM_VERSION, BRAND_NAME).replace(POSSESSIVE, `${BRAND_NAME}'s`).replace(CMD, () => f.cli);
  // A line's trailing comment stays in its column ("foldrun check    # free"
  // under the comments above it): the shorter name gives its room back.
  let out = code
    .split("\n")
    .map((line) => {
      const next = one(line);
      const gap = line.length - next.length;
      const at = /\s{2,}#/.exec(next);
      return gap > 0 && at && /\s{2,}#/.test(line) ? next.slice(0, at.index) + " ".repeat(gap) + next.slice(at.index) : next;
    })
    .join("\n");
  if (/Foldrun-Version/.test(out)) {
    const lines = out.split("\n");
    const kept: string[] = [];
    for (const line of lines) {
      if (/^\s*(?:-H\s+)?["']?Foldrun-Version:[^\n]*$/.test(line)) {
        // A curl line continued onto the one dropped ends where that one did.
        if (!/\\\s*$/.test(line) && kept.length) kept[kept.length - 1] = kept[kept.length - 1].replace(/\s*\\\s*$/, "");
        continue;
      }
      kept.push(line);
    }
    out = kept.join("\n");
  }
  return out;
}

// Prose: the product's name. "foldrun" alone, not inside a host, path,
// package or address (foldrun.io, @foldrun/core, foldrun-docs, /foldrun),
// and not a sentence's full stop mistaken for one ("in foldrun." is the
// word; "foldrun.io" is a host). "foldrun code" is `cloudagent`.
const NOT_PART = "(?<![\\w./@:`$~-])";
const NOT_HOST = "(?!\\.[A-Za-z]|[\\w@/`-])";
const PROSE_CODE = new RegExp(`${NOT_PART}foldrun code(?![\\w-])`, "g");
const WORD = new RegExp(`${NOT_PART}[Ff]oldrun${NOT_HOST}`, "g");

/** Text with the brand's name in place of "foldrun". */
export function brandText(text: string, name: string = BRAND_NAME, f: BrandFacts = CLOUDAGENT): string {
  if (name === "foldrun") return text;
  return applyAll(text, exact(f)).replace(PROSE_CODE, f.cli).replace(WORD, name);
}

/** A heading's anchor: the slug of the heading as written (before any brand
 *  word), so every #anchor is the same in both builds. */
export const headingSlug = (text: string, slugger: Slugger) => slugger.slug(text.replace(/\//g, "-"));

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

// Marked in the source, for what no name can map (lessons.md, 4 Dec 2026):
//
//   <!-- brand: foldrun -->     on a line of its own: the blocks up to
//   …                           <!-- /brand --> are foldrun's alone.
//   <!-- /brand -->
//
//   …text<!-- brand: foldrun -->   at the very end of a paragraph, a list
//                                  item or a table row (no space before
//                                  it): that paragraph, item or row is
//                                  foldrun's alone.
//
//   <!-- brand: cloudagent      markdown CloudAgent's docs show in that
//   …                           place; {{cli}}, {{api}}, {{app}}, {{site}},
//   -->                         {{support}}, {{install}}… are its facts.
//
// Both builds drop every marker, so foldrun's pages are byte-for-byte what
// they were before a marker was added; CloudAgent's drop every other HTML
// comment too (a comment is a note to whoever edits the file).
const ONLY_FOLDRUN = /^<!--\s*brand:\s*foldrun\s*-->$/;
const END = /^<!--\s*\/brand\s*-->$/;
const ONLY_CLOUDAGENT = /^<!--\s*brand:\s*cloudagent\s*\n([\s\S]*?)\n?\s*-->$/;
const MARKER = /^<!--\s*(?:brand:\s*(?:foldrun|cloudagent|keep)\b[\s\S]*|brand:\s*\)[\s\S]*|\/brand\s*)-->$/;
//   …<!-- brand: foldrun( -->words<!-- brand: ) cloudagent: other words -->…
//                                  inside one paragraph, list item or table
//                                  cell: the words between are foldrun's,
//                                  "other words" CloudAgent's (`code` allowed;
//                                  no "cloudagent:" part: nothing in their place).
const OPEN = /^<!--\s*brand:\s*foldrun\(\s*-->$/;
const CLOSE = /^<!--\s*brand:\s*\)\s*(?:cloudagent:\s*([\s\S]*?))?\s*-->$/;
//   `foldrun`<!-- brand: keep -->  right after a code span: a value the
//                                  platform sends or takes as it is (an
//                                  enum value, a library id), kept on CloudAgent.
const KEEP = /^<!--\s*brand:\s*keep\s*-->$/;
/** A heading's pinned anchor, `## Heading {#anchor}`. */
// Smart punctuation has already made "--" an en dash and "---" an em dash
// in the text: read them back as the hyphens the anchor was written with.
const ANCHOR = /\s*\{#([\w\u2013\u2014-]+)\}\s*$/;
const unsmart = (id: string) => id.replace(/\u2014/g, "---").replace(/\u2013/g, "--");
const BLOCK_PARENTS = new Set(["root", "listItem", "blockquote"]);
const CONTAINERS = ["tableRow", "listItem", "paragraph"];

/** {{cli}}, {{api}}… in text written for CloudAgent alone: brands/cloudagent/
 *  pages and <!-- brand: cloudagent --> blocks. */
export function fillFacts(text: string, f: BrandFacts = CLOUDAGENT): string {
  return text.replace(/\{\{(\w+)\}\}/g, (m, k: string) => {
    const v = (f as unknown as Record<string, unknown>)[k];
    return typeof v === "string" ? v : m;
  });
}

/** A doc's raw markdown (a title or summary read from it) in the brand's
 *  words: code spans as code, the rest as prose, comments gone. */
const branded = new Map<string, string>();
/** A title or summary in this build's words; the nav asks for every doc's on
 *  every page, so each is worked out once. */
export function brandMarkdown(raw: string, name: string = BRAND_NAME): string {
  if (name === "foldrun") return (withoutBrandMarks as (t: string) => string)(raw);
  const key = `${name}\0${raw}`;
  const hit = branded.get(key);
  if (hit !== undefined) return hit;
  const out = brandMarkdownOnce(raw, name);
  branded.set(key, out);
  return out;
}

/** The text as CloudAgent's pages read it, for a title or summary: foldrun's
 *  blocks and marked paragraphs out, CloudAgent's words in. */
function cloudagentText(raw: string): string {
  return raw
    .replace(/(?<=^|\n)<!--\s*brand:\s*foldrun\s*-->\r?\n[\s\S]*?\r?\n<!--\s*\/brand\s*-->/g, "")
    .split(/\r?\n\r?\n/)
    .filter((chunk) => !/\S<!--\s*brand:\s*foldrun\s*-->/.test(chunk))
    .join("\n\n")
    .replace(/<!--\s*brand:\s*cloudagent\s*\r?\n([\s\S]*?)\r?\n-->/g, (_, words: string) => fillFacts(words))
    .replace(/<!--\s*brand:\s*foldrun\(\s*-->[\s\S]*?<!--\s*brand:\s*\)\s*(?:cloudagent:\s*([\s\S]*?))?\s*-->/g, (_, words = "") => fillFacts(words));
}

/** CloudAgent's words for an inline swap, as text and code spans. */
function inlineWords(words: string): unknown[] {
  return words
    .split(/(`[^`]+`)/)
    .filter(Boolean)
    .map((part) => (part.startsWith("`") ? { type: "inlineCode", value: part.slice(1, -1) } : { type: "text", value: part }));
}

function brandMarkdownOnce(raw: string, name: string): string {
  // A heading's pinned anchor ({#id}, Persian pages) is not part of its words.
  const text = fillFacts(cloudagentText(raw)).replace(/<!--[\s\S]*?-->\s*/g, "").replace(/^(#{1,6} .*?)[ \t]*\{#[\w-]+\}[ \t]*$/gm, "$1");
  // Fences whole; then code spans within one block, and within one line of a table: a backtick with no partner
  // (a key's name, a hook's `!`) must not turn every later span of the file inside out.
  return text
    .split(/(^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n[ \t]*\2[`~]*[ \t]*$)/m)
    .map((part, i) => (i % 3 === 0 ? part.split(/(\n[ \t]*\n|\n(?=[ \t]*\|))/).map((block) => brandSpans(block, name)).join("") : i % 3 === 1 ? fencedCode(part) : ""))
    .join("");
}

/** A fence with its code in the brand's words; the fence lines stay. */
function fencedCode(fence: string): string {
  const lines = fence.split("\n");
  return [lines[0], brandCode(lines.slice(1, -1).join("\n")), lines.at(-1)].join("\n");
}

/** One block of markdown: its code spans as code, the rest as prose. */
function brandSpans(block: string, name: string): string {
  let out = "";
  let last = 0;
  for (const m of block.matchAll(/(?<![\\`])(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g)) {
    out += brandText(block.slice(last, m.index), name) + m[1] + brandCode(m[2]) + m[1];
    last = m.index! + m[0].length;
  }
  return out + brandText(block.slice(last), name);
}

type Ctx = Parameters<NonNullable<Exclude<MdastPluginDefinition, (...a: never[]) => unknown>["html"]>>[1];
type Node = Parameters<Ctx["removeNode"]>[0] & { type: string; value?: string };

/** Drop the blocks a block marker opens, through its <!-- /brand -->. */
function dropRange(node: Node, ctx: Ctx, keep: boolean): void {
  const parent = ctx.parent(node);
  const at = ctx.indexOf(node);
  if (!parent || at === undefined) return;
  const kids = parent.children as readonly Node[];
  let end = at + 1;
  while (end < kids.length && !(kids[end].type === "html" && END.test((kids[end].value ?? "").trim()))) end++;
  if (end >= kids.length) throw new Error("brand: a <!-- brand: foldrun --> block has no <!-- /brand --> after it");
  if (keep) {
    ctx.removeNode(kids[at]);
    ctx.removeNode(kids[end]);
  } else for (let k = at; k <= end; k++) ctx.removeNode(kids[k]);
}

/** The paragraph, list item or table row an inline marker ends. */
function container(node: Node, ctx: Ctx): Node | undefined {
  const chain: Node[] = [];
  let p = ctx.parent(node) as Node | undefined;
  while (p && p.type !== "root") {
    chain.push(p);
    p = ctx.parent(p) as Node | undefined;
  }
  for (const type of CONTAINERS) {
    const hit = chain.find((n) => n.type === type);
    if (hit) return hit;
  }
  return undefined;
}

/** {{facts}} are filled in CloudAgent's own pages (brands/cloudagent/) only. */
const facts = (ctx: Ctx, text: string): string =>
  ctx.fileURL && decodeURIComponent(ctx.fileURL.pathname).includes("/brands/") ? fillFacts(text, factsFor(ctx)) : text;

/** Whether the page is one of CloudAgent's Persian pages (brands/cloudagent/fa/). */
const persian = (ctx: Ctx): boolean => !!ctx.fileURL && decodeURIComponent(ctx.fileURL.pathname).includes("/brands/cloudagent/fa/");
/** The facts in the page's own language: every link from a Persian page
 *  stays Persian, every link from an English one English. */
const factsFor = (ctx: Ctx): BrandFacts => (persian(ctx) ? CLOUDAGENT : englishFacts(CLOUDAGENT));

/** Keep published anchors across heading renames and translations. */
function anchoredHeading(slugger: Slugger): NonNullable<MdastPluginDefinition["heading"]> {
  return (node, ctx) => {
    const kids = (node.children ?? []) as readonly Node[];
    const last = kids[kids.length - 1];
    const tail = last?.type === "text" ? last as Extract<Node, { type: "text" }> : null;
    const pinned = tail ? ANCHOR.exec(tail.value) : null;
    if (pinned && tail) {
      ctx.setField(tail, "value", tail.value.slice(0, pinned.index));
      // Taken: a later heading with the same words gets -1; an earlier one
      // that already has it is the author's mistake, said at build time.
      if (slugger.slug(unsmart(pinned[1])) !== unsmart(pinned[1])) throw new Error(`brand: {#${unsmart(pinned[1])}} is already the id of an earlier heading on this page`);
    }
    const id = pinned ? unsmart(pinned[1]) : headingSlug(ctx.textContent(node), slugger);
    ctx.setField(node, "data", { ...(node.data ?? {}), hProperties: { ...((node.data as { hProperties?: object } | undefined)?.hProperties ?? {}), id } });
  };
}

/** foldrun's build removes brand markers and keeps explicit heading anchors. */
function foldrunMarkers(): MdastPluginDefinition {
  return {
    name: "foldrun-brand-markers",
    html(node, ctx) {
      const v = node.value.trim();
      if (!MARKER.test(v)) return;
      ctx.removeNode(node);
    },
  };
}

/** CloudAgent's docs, from the same markdown: the name in prose, `cloudagent` and
 *  the brand's hosts in code and links, marked blocks swapped, and every
 *  heading's anchor taken from the heading as written. */
/** docs: the slugs this build publishes, so a swapped link to /en/ or a
 *  page that is not a doc is left as written. */
export function brandWords(origins: BrandOrigins, name: string = BRAND_NAME, docs: readonly string[] = []): MdastPluginDefinition | (() => MdastPluginDefinition) {
  const SWAP_DOCS = new Set(docs);
  if (name === "foldrun") return () => ({ ...foldrunMarkers(), heading: anchoredHeading(new Slugger()) });
  // Where English docs are served on this site ("/en" on CloudAgent's): links
  // written in a <!-- brand: cloudagent --> block point there.
  const enBase = new URL(origins.docs).pathname.replace(/\/+$/, "");
  const swapLinks = (md: string, base: string) =>
    md
      .replace(/\]\((?:\.\/|\/)?([a-z0-9][a-z0-9-]*)(?:\.md)?\/?([?#][^)\s]*)?(\s+"[^"]*")?\)/g, (all, slug: string, hash = "", title = "") =>
        SWAP_DOCS.has(slug) ? `](${base}/${slug}/${hash}${title})` : all)
      .replace(/\]\(\/([?#][^)\s]*)?(\s+"[^"]*")?\)/g, (_, hash = "", title = "") => `](${base}/${hash}${title})`);
  // A Persian page's origins: the brand's Persian site and the docs' root.
  const docsRoot = origins.docs.replace(/\/+$/, "").slice(0, origins.docs.replace(/\/+$/, "").length - enBase.length);
  const persianOrigins: BrandOrigins = { site: CLOUDAGENT.site, app: origins.app, docs: docsRoot };
  return () => {
    const slugger = new Slugger();
    const dropped = new Set<string>();
    return {
      name: "foldrun-brand-words",
      heading: anchoredHeading(slugger),
      text(node, ctx) {
        const value = brandText(facts(ctx, node.value), name, factsFor(ctx));
        if (value !== node.value) ctx.setField(node, "value", value);
      },
      inlineCode(node, ctx) {
        const parent = ctx.parent(node) as { children: readonly { type: string; value?: string }[] } | undefined;
        const next = parent?.children[(ctx.indexOf(node) ?? -2) + 1];
        if (next?.type === "html" && KEEP.test((next.value ?? "").trim())) {
          // Marked for the check (scripts/check-brand.mjs) as a value kept on purpose.
          ctx.setField(node, "data", { hProperties: { "data-brand": "keep" } });
          return;
        }
        const value = brandCode(facts(ctx, node.value));
        if (value !== node.value) ctx.setField(node, "value", value);
      },
      code(node, ctx) {
        const value = brandCode(facts(ctx, node.value));
        if (value !== node.value) ctx.setField(node, "value", value);
      },
      before(root, ctx) {
        // A section customers are not given (customer-docs.mjs DROP_SECTIONS: api.md's Operations).
        const file = ctx.fileURL ? decodeURIComponent(ctx.fileURL.pathname).split("/").pop() ?? "" : "";
        const drop: string[] = (DROP_SECTIONS as Record<string, string[]>)[file] ?? [];
        if (!drop.length) return;
        const kids = root.children as readonly (Node & { depth?: number })[];
        let skipping = false;
        for (const k of kids) {
          if (k.type === "heading" && k.depth === 2) skipping = drop.includes(ctx.textContent(k).trim());
            if (skipping) {
            if (k.type === "heading") dropped.add(new Slugger().slug(ctx.textContent(k).replace(/\//g, "-")));
            ctx.removeNode(k);
          }
        }
      },
      link(node, ctx) {
        // A link to a section this build dropped, or to a page it leaves out
        // (WITHHELD), is its words alone.
        if (node.url.startsWith("#") && dropped.has(node.url.slice(1))) {
          ctx.replaceNode(node, [...node.children] as never);
          return;
        }

        const slug = /^(?:\.\/|\/en\/|\/)?([a-z0-9-]+?)(?:\.md)?\/?(?:#.*)?$/i.exec(node.url)?.[1]?.toLowerCase();
        if (slug && WITHHELD.has(slug === "licensing" ? "licensing" : slug)) {
          ctx.replaceNode(node, [...node.children] as never);
          return;
        }
        const url = applyAll(brandUrl(facts(ctx, node.url), persian(ctx) ? persianOrigins : origins), exact(factsFor(ctx)));
        if (url !== node.url) ctx.setField(node, "url", url);
      },
      html(node, ctx) {
        const v = node.value.trim();
        const swap = ONLY_CLOUDAGENT.exec(v);
        if (swap) {
          ctx.replaceNode(node, { raw: swapLinks(fillFacts(swap[1], factsFor(ctx)), persian(ctx) ? "" : enBase), mdxExpressions: false });
          return;
        }
        if (OPEN.test(v)) {
          const parent = ctx.parent(node) as { children: readonly Node[] } | undefined;
          const at = ctx.indexOf(node);
          if (!parent || at === undefined) return;
          let end = at + 1;
          while (end < parent.children.length && !(parent.children[end].type === "html" && CLOSE.test((parent.children[end].value ?? "").trim()))) end++;
          if (end >= parent.children.length) throw new Error("brand: a <!-- brand: foldrun( --> has no <!-- brand: ) --> after it in the same paragraph or cell");
          const words = CLOSE.exec((parent.children[end].value ?? "").trim())![1] ?? "";
          const close = parent.children[end];
          for (const n of parent.children.slice(at, end)) ctx.removeNode(n);
          if (words) ctx.replaceNode(close, inlineWords(fillFacts(words, factsFor(ctx))) as never);
          else ctx.removeNode(close);
          return;
        }
        if (CLOSE.test(v)) return; // handled with its opening mark
        if (ONLY_FOLDRUN.test(v)) {
          const parent = ctx.parent(node) as Node | undefined;
          if (!parent || BLOCK_PARENTS.has(parent.type)) return dropRange(node as Node, ctx, false);
          const box = container(node as Node, ctx);
          if (!box) throw new Error("brand: an inline <!-- brand: foldrun --> is not in a paragraph, list item or table row");
          ctx.removeNode(box);
          return;
        }
        // Every other comment is a note to the file's editor, not content.
        if (/^<!--[\s\S]*-->$/.test(v)) ctx.removeNode(node);
      },
    };
  };
}
