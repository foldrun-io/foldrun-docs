#!/usr/bin/env node
// Every link inside the built site lands: the page exists, and so does the
// heading or element its #anchor names. Run over a build directory:
//
//   node scripts/check-links.mjs dist
//
// Links that leave the site (https:, mailto:) are not fetched. Seven links
// had quietly gone dead before this ran on every push — five of them into
// the check rules' sections, the anchors `foldrun check` prints.

import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "dist");
if (!fs.existsSync(root)) {
  console.error(`check-links: no build at ${root}`);
  process.exit(2);
}

const files = new Set();
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.add(path.relative(root, p).split(path.sep).join("/"));
  }
})(root);

/** The built file a site path is served from, or null. */
function page(p) {
  const rel = p.replace(/^\/+/, "");
  for (const c of [rel, `${rel.replace(/\/$/, "")}/index.html`, `${rel}.html`, rel === "" ? "index.html" : null]) {
    if (c !== null && files.has(c)) return c;
  }
  return null;
}

const idsCache = new Map();
function ids(file) {
  if (!idsCache.has(file)) {
    const html = fs.readFileSync(path.join(root, file), "utf8");
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
}

/** The built page a forwarding page (meta refresh) sends its reader to, or null. */
function forwardsTo(file) {
  if (!file.endsWith(".html")) return null;
  const m = /http-equiv="refresh" content="\d+;\s*url=([^"]+)"/.exec(fs.readFileSync(path.join(root, file), "utf8"));
  return m ? page(m[1].split("#")[0]) : null;
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const bad = [];
for (const file of [...files].filter((f) => f.endsWith(".html")).sort()) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  for (const [, raw] of html.matchAll(/\shref="([^"]*)"/g)) {
    const href = decode(raw);
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//")) continue;
    const [pathPart, frag] = href.split("#", 2);
    const clean = pathPart.split("?")[0];
    const target = clean === "" ? file : page(clean.startsWith("/") ? clean : path.posix.join("/", path.posix.dirname(file), clean));
    if (!target) {
      bad.push(`${file} → ${href} (no such page)`);
      continue;
    }
    // A Persian address with no Persian page forwards to the English one, keeping the #anchor.
    const landed = forwardsTo(target) ?? target;
    if (frag && landed.endsWith(".html") && !ids(landed).has(decodeURIComponent(frag))) bad.push(`${file} → ${href} (no #${frag} on ${landed})`);
  }
}

// A two-language build (CloudAgent's: Persian at the root, English under
// /en/): every link on a page stays in the page's language, header, sidebar,
// footer and text alike. An English page never sends its reader to a Persian
// page or the Persian site; a Persian page never to an English page or one
// that forwards there (no Persian page yet). The language switch ("English",
// "فارسی") is the one way across.
const twoLang = files.has("en/index.html");
const DOCS_HOST = process.env.DOCS_HOST ?? "docs.cloudagent.ir";
const SITE_HOST = process.env.SITE_HOST ?? "cloudagent.ir";
const langOf = (p) => (/^\/en(\/|$)/.test(p) ? "en" : "fa");
const forwards = (file) => forwardsTo(file) !== null;
const SWITCH = new Set(["English", "فارسی"]);
const untranslated = new Set();
if (twoLang) {
  for (const file of [...files].filter((f) => f.endsWith(".html")).sort()) {
    if (forwards(file)) continue;
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const here = new URL(`https://${DOCS_HOST}/${file.replace(/index\.html$/, "")}`);
    const from = langOf(here.pathname);
    const art = /<article[\s\S]*<\/article>/.exec(html);
    const inArticle = (i) => !!art && i >= art.index && i < art.index + art[0].length;
    for (const a of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
      const [, attrs, inner] = a;
      const raw = /\shref="([^"]*)"/.exec(attrs)?.[1];
      // The switch is in the header and the menu, never in a page's text.
      if (raw === undefined || (!inArticle(a.index) && SWITCH.has(inner.replace(/<[^>]+>/g, "").trim()))) continue;
      let u;
      try { u = new URL(decode(raw), here); } catch { continue; }
      let to;
      if (u.hostname === SITE_HOST) to = langOf(u.pathname);
      else if (u.hostname === DOCS_HOST) {
        if (/\.[a-z0-9]+$/i.test(u.pathname) && !u.pathname.endsWith(".html")) continue; // a file (sitemap, image), not a page
        to = langOf(u.pathname);
        const target = page(u.pathname);
        // A doc with no Persian page yet: its Persian address forwards to the
        // English one. Counted, not failed; with every page translated there
        // are none, and a link to an English page is then always an error.
        if (to === "fa" && target && forwards(target)) {
          if (from === "fa") { untranslated.add(u.pathname); continue; }
          bad.push(`${file} → ${raw} (an English page linking to a Persian address)`);
          continue;
        }
        if (from === "fa" && to === "en") {
          const fa = page(u.pathname.replace(/^\/en/, ""));
          if (!fa || forwards(fa)) { untranslated.add(u.pathname.replace(/^\/en/, "")); continue; }
        }
      } else continue;
      if (to !== from) bad.push(`${file} → ${raw} (${from === "en" ? "an English" : "a Persian"} page linking to the ${to === "en" ? "English" : "Persian"} side)`);
    }
  }
}

if (untranslated.size) console.log(`check-links: Persian pages still link to ${untranslated.size} doc(s) with no Persian page: ${[...untranslated].sort().join(" ")}`);
if (bad.length) {
  console.error(`check-links: ${bad.length} link(s) land nowhere:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-links: every link in ${files.size} files lands`);
