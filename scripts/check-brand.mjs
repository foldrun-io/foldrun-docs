#!/usr/bin/env node
// CloudAgent's docs say CloudAgent, never foldrun (owner, 6 Dec 2026:
// "peole in dash, admin. doc. all shouldnt not see foldrun"; plan §4 in
// foldrun-infra/docs/cloudagent-koder-plan.md). Run over a CloudAgent build:
//
//   PUBLIC_BRAND=cloudagent astro build --outDir .brand-check
//   node scripts/check-brand.mjs .brand-check
//
// Every page, sitemap and robots.txt is read whole: words, links, code,
// titles and descriptions. Fails on "foldrun" in any case, except:
//   - a heading's anchor (id="…", and the #fragment of a link to it): the
//     same in both builds on purpose, so links from the CLI, the dashboard
//     and other pages keep landing (brand.ts);
//   - the names in ALLOW below: protocol names the platform itself sends,
//     reads or writes and a person must type exactly as they are. Each goes
//     when the platform gains a CloudAgent alias for it (as CLOUDAGENT_TOKEN for
//     FOLDRUN_TOKEN), not by renaming it in the docs alone.
// JavaScript bundles under _astro/ are not read: they are @foldrun/ui's code,
// and nothing in them is shown.

import fs from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

/** [pattern for one whole token, why it stays]. A token is the run of
 *  letters, digits and ._-/:@$~ around the word. */
export const ALLOW = [
  [/^(?:process\.env\.|\$)?FOLDRUN_(?!(?:TOKEN|URL|TIMEOUT|NO_AUTO_UPDATE|HOME|A2A_KEY|CODE_RESOURCES|CODE_ACCENT|CODE_CLOUD_AT_MEMORY|CODE_LOG|CODE_STALL_MS)$)[A-Z0-9_]+$/, "variables the platform reads or sets in a run (FOLDRUN_REPLY_FILE…); the CLI's own are CLOUDAGENT_TOKEN, CLOUDAGENT_URL… there"],
  [/^(?:X-Foldrun-[A-Za-z-]+|x-foldrun-(?:[a-z-]+|\*)?|Foldrun-Keepalive):?$/, "HTTP header names the platform sends and reads (X-Foldrun-Signature, x-foldrun-customer…)"],
  [/^foldrun-(?:signup|pricing)-(?:url|api)$/, "meta names @foldrun/ui's header reads its sign-up and pricing addresses from (never shown)"],
  [/^(?:foldrun-(?:server-tools|media-to-text|paid-from|call-id|dropped-betas):?)$/, "answer and request headers the API names (foldrun-server-tools, foldrun-call-id…)"],
  [/^(?:foldrun-cli|foldrun-webhooks)\/(?:1|&lt;version&gt;)?$/, "the User-Agent the CLI and the platform's webhooks send"],
  [/^(?:error\.foldrun|foldrunModels|foldrun-package\.json|foldrun-&lt;account&gt;-export\.json)$/, "fields and file names in the API's answers"],
  [/^mcp__foldrun_[a-z0-9_]+$/, "tool names koder and the runner give the model"],
  [/^foldrun_[a-z0-9_]+$/, "server-tool types and metric names in the API's answers"],
  [/^(?:~\/\.foldrun|\.foldrun|(?:\$XDG_[A-Z_]+_HOME|~\/\.local\/state)\/foldrun(?:-dropped)?)(?:\/[\w./-]*)?$/, "files and folders the CLI writes on a computer (~/.foldrun/…, .foldrun/check-baseline.json)"],
  [/^~\/\.(?:claude|agents)\/skills\/foldrun-sessions\/$|^foldrun-sessions$/, "the skill folder the CLI installs for a computer's coding agents"],
  [/^@foldrun\/core(?:\/[\w-]*\*?)?$|^foldrun\.publicApi$/, "the package a project's scripts import, and the list of its public modules"],
  [/^foldrun-ignore(?:-file)?$/, "the comment foldrun check reads to accept a finding"],
  [/^BEGIN:foldrun-agent-rules$/, "the marker around the managed block the CLI writes into AGENTS.md"],
  [/^foldrun\.(?:runs\.v1|step|span\.kind|agent|owner|code|bearer\.)$/, "event types, trace attributes and the key prefix the platform emits"],
];

const why = (token) => ALLOW.find(([re]) => re.test(token))?.[1];

/** Values the platform takes as they are, recognised by what comes before
 *  them: the docs tool's library id for the platform's own docs. */
const BEFORE = [/library(?:&quot;|")?: (?:&quot;|")$/, /libraries: \[(?:&quot;|")$/, /model use $/, /source(?:&quot;|")?: (?:&quot;|")$/];
/** …and by what follows: the file an account export is named, and the
 *  `foldrun` key of an API error body (error.foldrun). */
const AFTER = [/^-&lt;account&gt;-export\.json/, /^(?:&quot;|"):\s*\{/];

/** Every "foldrun" in one built file that is not allowed: [token, context]. */
export function findings(html) {
  const out = [];
  // Anchors are the same in both builds by design.
  const text = html
    // Shiki can split one protocol name between adjacent colour spans.
    .replace(/<\/span><span style="color:#[0-9a-f]+;--shiki-dark:#[0-9a-f]+">/gi, "")
    // A value the platform sends or takes as it is, marked in the source (brand.ts, KEEP).
    .replace(/(<code data-brand="keep">)[^<]*(<\/code>)/g, "$1$2")
    .replace(/\sid="[^"]*"/g, ' id=""')
    .replace(/(\shref="[^"#]*)#[^"]*"/g, '$1"');
  const re = /[\w@./:$~-]*foldrun[\w@./:$~-]*/gi;
  let m;
  while ((m = re.exec(text))) {
    const token = m[0].replace(/^[.:/-]+|[.:,]+$/g, (x) => (x.endsWith(".") && /foldrun\.$/i.test(m[0]) ? x : ""));
    if (why(token) || why(m[0])) continue;
    const before = text.slice(Math.max(0, m.index - 400), m.index).replace(/<[^>]*>/g, "").slice(-24);
    if (BEFORE.some((re) => re.test(before))) continue;
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 400).replace(/<[^>]*>/g, "");
    const bare = before.replace(/<[^>]*>/g, "");
    if (/^foldrun-$/.test(m[0]) && AFTER[0].test(text.slice(m.index + m[0].length - 1))) continue;
    if (m[0] === "foldrun" && /(?:&quot;|")$/.test(bare) && AFTER[1].test(after)) continue;
    out.push([m[0], text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 40).replace(/\s+/g, " ")]);
  }
  // A fact left unfilled is a page that says "{{api}}".
  for (const f of html.matchAll(/\{\{(?:cli|env|site|api|app|docs|support|install|claudeCodeSh|claudeCodePs1|gateway|appLive|apiLive)\}\}/g))
    out.push([f[0], html.slice(Math.max(0, f.index - 60), f.index + 40).replace(/\s+/g, " ")]);
  return out;
}

function main() {
  const root = path.resolve(process.argv[2] ?? ".brand-check");
  if (!fs.existsSync(root)) {
    console.error(`check-brand: no build at ${root}`);
    process.exit(2);
  }
  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== "_astro") walk(p); }
      else if (/\.(html|xml|txt)$/.test(e.name)) files.push(p);
    }
  })(root);
  let bad = 0;
  for (const f of files.sort()) {
    for (const [token, ctx] of findings(fs.readFileSync(f, "utf8"))) {
      bad++;
      if (!process.env.QUIET) console.log(`${path.relative(root, f)}: ${token}  …${ctx}…`);
    }
  }
  if (bad) {
    console.error(`check-brand: ${bad} "foldrun" in CloudAgent's docs (${files.length} files) — mark it in the source (src/lib/brand.ts says how)`);
    process.exit(1);
  }
  console.log(`check-brand: CloudAgent's docs say no foldrun (${files.length} files; allowed protocol names: scripts/check-brand.mjs ALLOW)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
