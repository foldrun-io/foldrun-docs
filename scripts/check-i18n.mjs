// The docs site's own words live in src/i18n/<lang>.json, never in the code
// (owner, 6 Dec 2026: "extract text from code make sure we have a clean
// language file"). This fails when:
//   - en.json and fa.json do not have the same keys (fa.json may add
//     `groups` and the home page's Persian-only lines);
//   - an .astro file under src/ writes words in its markup, or a label
//     attribute (aria-label, title, alt, placeholder) as a literal.
// Run by `npm run check`.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = new URL("../src/i18n/", import.meta.url);
const en = JSON.parse(readFileSync(new URL("en.json", dir), "utf8"));
const fa = JSON.parse(readFileSync(new URL("fa.json", dir), "utf8"));
const FA_ONLY = new Set(["groups", "home.translated", "home.englishOnly"]);
const keys = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
const problems = [];
const a = new Set(keys(en)), b = new Set(keys(fa).filter((k) => ![...FA_ONLY].some((x) => k === x || k.startsWith(`${x}.`))));
for (const k of a) if (!b.has(k)) problems.push(`fa.json is missing ${k}`);
for (const k of b) if (!a.has(k)) problems.push(`en.json is missing ${k}`);

const files = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith(".astro") ? [p] : []; });
for (const file of files(fileURLToPath(new URL("../src", import.meta.url)))) {
  const src = readFileSync(file, "utf8");
  const markup = src.replace(/^---[\s\S]*?\n---/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");
  // Drop {expressions} that hold no markup, innermost first; markup written
  // inside a conditional or a .map() stays and is checked like the rest.
  let out = markup, before;
  do { before = out; out = out.replace(/\{[^{}<]*\}/g, ""); } while (out !== before);
  for (const m of out.matchAll(/>([^<>]*)</g)) {
    // A text run's own words: not the code that opens or closes an expression around it.
    const text = m[1].replace(/^[^{]*\}/, "").replace(/\{[^}]*$/, "").trim();
    if (/\p{L}{2,}/u.test(text)) problems.push(`${file}: text in markup: "${text.slice(0, 60)}"`);
  }
  for (const m of out.matchAll(/\b(aria-label|title|alt|placeholder)="([^"]*\p{L}[^"]*)"/gu)) problems.push(`${file}: literal ${m[1]}="${m[2]}"`);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`i18n: en.json and fa.json match (${a.size} keys); no words written in src/**/*.astro`);
