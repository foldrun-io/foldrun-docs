// The CloudAgent check (scripts/check-brand.mjs) and the koder verbs the
// CloudAgent docs print (src/lib/koder-verbs.ts). The whole build is checked
// by `npm run check:brand`; these pin the pieces it stands on.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { findings } from "../scripts/check-brand.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const readPage = (name) => fs.readFileSync(path.join(here, "..", name), "utf8");

test("both CloudAgent Claude Code guides use manual setup while the installers use retired keys", () => {
  for (const path of ["brands/cloudagent/claude-code.md", "brands/cloudagent/fa/claude-code.md"]) {
    const guide = readPage(path);
    assert.match(guide, /\{\{cli\}\} login --url \{\{app\}\}/);
    assert.match(guide, /\{\{cli\}\} keys create laptop --model-access --claude-code --role viewer --url \{\{app\}\}/);
    assert.doesNotMatch(guide, /claudeCodeSh|claudeCodePs1|--gateway\b/);
    assert.match(guide, /\[.+?\]\(sign-in#claude-desktop\)/);
  }
});

test("both sign-in guides use a project-scoped viewer key for Claude Desktop static credentials", () => {
  for (const [path, readAccess] of [
    ["sign-in.md", /grants read access to the selected Project/],
    ["brands/cloudagent/fa/sign-in.md", /به پروژهٔ انتخاب‌شده دسترسی خواندن/],
  ]) {
    const row = readPage(path).split("\n").find((line) => line.startsWith("| Claude Desktop |"));
    assert.match(row ?? "", /--model-access --role viewer --to <project>/);
    assert.match(row ?? "", readAccess);
  }
});

test("API guides state the transcription billing refusal and unpublished A2A flow response", () => {
  for (const path of ["api-usage.md", "brands/cloudagent/fa/api-usage.md"]) {
    const row = readPage(path).split("\n").find((line) => line.startsWith("| `POST /v1/transcribe`"));
    assert.match(row ?? "", /`503` \(`not_priced`\)/);
  }
  const keys = readPage("api.md").split("\n").find((line) => line.startsWith("| `/v1/keys`"));
  assert.match(keys ?? "", /Minting returns `400` if any named flow is unpublished/);
  assert.match(keys ?? "", /foldrun a2a publish <flow> --to <project>/);
});

test("the agent compute heading keeps its published anchor on English and Persian pages", async () => {
  const { createSatteriMarkdownProcessor } = await import("@astrojs/markdown-satteri");
  const { brandWords } = await import("../src/lib/brand.ts");
  const { headingIds } = await import("../src/lib/heading-ids.ts");
  const id = "resources--your-own-numbers";
  for (const [brand, name] of [["foldrun", "agents.md"], ["cloudagent", "agents.md"], ["cloudagent", "brands/cloudagent/fa/agents.md"]]) {
    const file = new URL(`../${name}`, import.meta.url);
    const heading = fs.readFileSync(file, "utf8").split("\n").find(line => line.endsWith(`{#${id}}`));
    assert.ok(heading);
    const origins = { site: "https://foldrun.io", app: "https://dash.foldrun.io", docs: "https://docs.foldrun.io" };
    const renderer = await createSatteriMarkdownProcessor({ syntaxHighlight: false, mdastPlugins: [brandWords(origins, brand)], hastPlugins: [headingIds()] });
    const { code } = await renderer.render(heading, { fileURL: file });
    assert.match(code, new RegExp(`<h3 id="${id}">`));
    assert.doesNotMatch(code, /\{#/);
  }
});

test("CLI pattern docs distinguish step edits from dashboard insertions", async () => {
  const { withoutBrandMarks } = await import("../customer-docs.mjs");
  const cli = withoutBrandMarks(fs.readFileSync(path.join(here, "../cli.md"), "utf8"));
  const patterns = cli.split("## Patterns\n")[1].split("\n## ")[0].replace(/\s+/g, " ");
  assert.match(patterns, /same parallel, router, review, compare, and workers patterns as the dashboard/);
  assert.match(patterns, /\*\*Run a command\*\* and \*\*Run for each item\*\* patterns insert new steps/);
  assert.match(patterns, /`command --at <n>` and `fan-out --at <n>` edit an existing step/);
});

test("the CLI router example tells the decider to emit every advertised case marker", () => {
  const cli = fs.readFileSync(path.join(here, "../cli.md"), "utf8");
  const example = cli.match(/^foldrun flow add publish router .+$/m)?.[0] ?? "";
  const markers = [...example.matchAll(/--case (\w+)=/g)].map(([, marker]) => marker);
  assert.deepEqual(markers, ["BUG", "QUESTION", "DOCS"]);
  const instruction = example.match(/--instruction '([^']+)'/)?.[1] ?? "";
  assert.match(instruction, /Start a line/);
  for (const marker of markers) assert.ok(instruction.includes(marker), marker);
});

test("the CLI loop docs show how to clear verification after disabling the loop", () => {
  const cli = fs.readFileSync(path.join(here, "../cli.md"), "utf8").replace(/\s+/g, " ");
  assert.match(cli, /`loop --at … --off` and `evaluator --at … --off` remove `loop:` and `until:`\. The judge check still runs\./);
  assert.match(cli, /To remove it too, use `foldrun flow set <flow> --at <step> verify=`/);
});

test("check-brand fails on the name, a host, a command and an unfilled fact", () => {
  const page = `<p>Install foldrun with <code>npm i -g foldrun</code>, then <code>foldrun deploy</code>.</p>
<a href="https://dash.foldrun.io/login">Sign in</a> <a href="mailto:hello@foldrun.io">mail</a> <p>{{api}}</p>`;
  const tokens = findings(page).map(([t]) => t);
  assert.deepEqual(tokens, ["foldrun", "foldrun", "foldrun", "https://dash.foldrun.io/login", "mailto:hello@foldrun.io", "{{api}}"]);
});

test("check-brand lets anchors, protocol names and kept values through", () => {
  const page = `<h2 id="foldruns-models">CloudAgent's models</h2><a href="/en/providers/#foldruns-models">x</a>
<code>$FOLDRUN_REPLY_FILE</code> <code>X-Foldrun-Signature</code> <code>mcp__foldrun_ask__ask_person</code>
<code>~/.foldrun/credentials.json</code> <code>@foldrun/core</code> <code data-brand="keep">foldrun</code>`;
  assert.deepEqual(findings(page), []);
});

test("the CLI's own variables must be the CLOUDAGENT_ ones: FOLDRUN_TOKEN and FOLDRUN_URL are reported", () => {
  assert.deepEqual(findings("<code>cloudagent deploy</code> <code>CLOUDAGENT_TOKEN</code> <code>$CLOUDAGENT_URL</code>"), []);
  assert.deepEqual(findings("<code>FOLDRUN_TOKEN</code> <code>$FOLDRUN_URL</code>").map(([t]) => t), ["FOLDRUN_TOKEN", "$FOLDRUN_URL"]);
});

test("the koder verbs the docs print are koder's own (foldrun-cli src/koder-args.mjs)", async (t) => {
  const cli = [process.env.FOLDRUN_CLI_DIR, path.join(here, "../../foldrun-cli"), path.join(here, "../../../foldrun-cli")]
    .filter(Boolean)
    .find((d) => fs.existsSync(path.join(d, "src/koder-args.mjs")));
  if (!cli) return t.skip("no foldrun-cli beside this checkout");
  const { PLATFORM_VERBS } = await import(path.join(cli, "src/koder-args.mjs"));
  const src = fs.readFileSync(path.join(here, "../src/lib/koder-verbs.ts"), "utf8");
  const ours = new Set([...src.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...ours].sort(), [...PLATFORM_VERBS].sort());
});

test("raw readers (the CLI's copy, the assistant, the dashboard) get foldrun's text exactly, marks gone", async () => {
  const { withoutBrandMarks } = await import("../customer-docs.mjs");
  const plain = "Intro.\n\nA paragraph.\n\nTail `foldrun` here.\n\nEnd.\n";
  const marked =
    "Intro.\n\n<!-- brand: foldrun -->\n\nA paragraph.\n\n<!-- /brand -->\n<!-- brand: cloudagent\nCloudAgent's own words, {{cli}}.\n-->\n\n" +
    "Tail `foldrun`<!-- brand: keep --> here.<!-- brand: foldrun -->\n\n<!-- brand: cloudagent\nIts other words.\n-->\n\nEnd.\n";
  assert.equal(withoutBrandMarks(marked), plain);
  assert.equal(
    withoutBrandMarks("Sends <!-- brand: foldrun( -->`X` (the version)<!-- brand: ) cloudagent: the version --> and a key; no<!-- brand: foldrun( --> header<!-- brand: ) -->.\n"),
    "Sends `X` (the version) and a key; no header.\n",
  );
  const crlf = (t) => t.replace(/\n/g, "\r\n");
  assert.equal(withoutBrandMarks(crlf(marked)), crlf(plain));
});

test("no doc keeps a mark the raw readers would show", async () => {
  const { withoutBrandMarks } = await import("../customer-docs.mjs");
  const root = path.join(here, "..");
  for (const f of fs.readdirSync(root).filter((n) => n.endsWith(".md"))) {
    const out = withoutBrandMarks(fs.readFileSync(path.join(root, f), "utf8"));
    assert.doesNotMatch(out, /<!--\s*(?:brand:|\/brand)/, `${f} keeps a brand mark`);
    assert.doesNotMatch(out, /\{\{(?:cli|env|site|api|app|docs|support|install|gateway|claudeCodeSh|claudeCodePs1)\}\}/, `${f} shows a CloudAgent fact`);
  }
});

test("highlighting can split either a protocol token or a brand name", () => {
  const split = '</span><span style="color:#24292e;--shiki-dark:#a5d6ff">';
  assert.deepEqual(findings(`"foldrun.runs.${split}v1"`), []);
  assert.deepEqual(findings(`"fold${split}run"`).map(([token]) => token), ["foldrun"]);
});


test("old project and organization docs redirect on both brands", async () => {
  const { onRequest } = await import("../functions/_middleware.ts");
  const cases = [
    ["https://docs.foldrun.io/workspaces/?from=guide", "https://docs.foldrun.io/projects/?from=guide"],
    ["https://docs.cloudagent.ir/team-and-access", "https://docs.cloudagent.ir/organization-and-access/"],
    ["https://cloudagent-docs.pages.dev/en/workspaces/", "https://docs.cloudagent.ir/en/projects/"],
    ["https://docs.foldrun.io/koder", "https://docs.foldrun.io/code/"],
    ["https://docs.cloudagent.ir/koder/?a=1", "https://docs.cloudagent.ir/code/?a=1"],
    ["https://docs.cloudagent.ir/en/koder/", "https://docs.cloudagent.ir/en/code/"],
    ["https://cloudagent-docs.pages.dev/en/team-and-access/", "https://docs.cloudagent.ir/en/organization-and-access/"],
  ];
  for (const [old, expected] of cases) {
    const response = await onRequest({
      request: new Request(old, { headers: { "x-cloudagent-edge": "1" } }),
      next: () => { assert.fail("renamed docs must redirect"); },
    });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("location"), expected);
  }
});

test("the Persian PATCH reference lists skills among its accepted list keys", () => {
  const api = fs.readFileSync(new URL("../brands/cloudagent/fa/api.md", import.meta.url), "utf8");
  const row = api.split("\n").find(line => line.startsWith("| `/v1/projects/<ws>/agents/<agent>` | PATCH |"));
  assert.match(row ?? "", /`key` یکی از `subagents`، `agents`، `tools` یا `skills` است/);
  assert.match(row ?? "", /`skills: \[\]`/);
});

test("both check references explain when incomplete inventories skip missing-path checks", () => {
  for (const [file, coverage] of [
    ["checks.md", /complete path inventory[\s\S]*?reaches its limit[\s\S]*?cannot be read/],
    ["brands/cloudagent/fa/checks.md", /فهرست کامل مسیرها[\s\S]*?به سقف خود برسد[\s\S]*?ممکن نباشد/],
  ]) {
    const docs = fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    assert.match(docs.split("### paths/missing")[1].split("\n### ")[0], coverage, file);
  }
});

test("OAuth setup in both guides covers saved apps, permissions, callback registration and sender constraints", () => {
  for (const base of ["..", "../brands/cloudagent/fa"]) {
    const oauth = fs.readFileSync(path.join(here, base, "oauth.md"), "utf8");
    const cli = oauth.match(/^.*http:\/\/localhost:8642\/callback.*$/m)?.[0] ?? "";
    assert.match(cli, /connect DRIVE_TOKEN --provider google/);
    assert.match(cli, /--port/);
    assert.match(cli, /--new-client/);
    assert.match(cli, /--client <saved-app>/);
    assert.match(cli, /hosted callback|نشانی بازگشت میزبانی‌شده/);
    assert.match(cli, /new app|برنامهٔ جدید/);
    assert.match(oauth, /saved app|برنامهٔ ذخیره‌شده/i);
    assert.match(oauth, /organization-wide permission to write secrets|مجوز نوشتن رازها در سطح سازمان/);
    const tools = fs.readFileSync(path.join(here, base, "tools.md"), "utf8");
    const recipe = tools.split("Authorization: Bearer ${SERVICE_TOKEN}")[1].split("\n## ")[0];
    assert.match(recipe, /DPoP/);
    assert.match(recipe, /gRPC/);
    assert.match(recipe, /HTTP\/1\.1/);
    assert.match(tools, /80\.0\.0[\s\S]{0,110}Streamable HTTP/);
  }
});

test("project guides identify the project controls in English and Persian", () => {
  const read = (file) => fs.readFileSync(path.join(here, "..", file), "utf8");
  const fa = "brands/cloudagent/fa/";
  for (const [file, project, organization] of [
    ["secrets.md", "Project Settings → Secrets", "Organization Settings → Secrets & connections"],
    [fa + "secrets.md", "تنظیمات پروژه ← سکرت‌ها", "تنظیمات سازمان ← اسرار و اتصال‌ها"],
  ]) {
    const text = read(file);
    for (const section of [text.split("\n## ").slice(1, 2)[0], text.split(/^## .*?(?:Bound to sites|\{#bound-to-sites\})$/m)[1]?.split("\n## ")[0]]) {
      assert.ok(section?.includes(`**${project}**`), file);
      assert.ok(section?.includes(`**${organization}**`), file);
    }
    assert.match(text, /PATCH \/v1\/secrets\?project=/);
  }
  for (const [file, project, organization] of [
    ["notifications.md", "Project Settings → Policies → Pause runs", "Organization Settings → Defaults & policies → Pause runs"],
    [fa + "notifications.md", "تنظیمات پروژه ← سیاست‌ها ← توقف موقت اجراها", "تنظیمات سازمان ← پیش‌فرض‌ها و سیاست‌ها ← توقف موقت اجراها"],
  ]) {
    const alert = read(file).match(/^- `runs_per_hour`(?::| —)[^\n]*(?:\n {2}[^\n]+)*/m)?.[0] ?? "";
    assert.ok(alert.includes(project), file);
    assert.ok(alert.includes(organization), file);
  }
  const guardrail = read(fa + "network.md");
  assert.ok(guardrail.includes("**تنظیمات پروژه ← سیاست‌ها ← حفاظ**"));
  assert.ok(guardrail.includes("**تنظیمات سازمان ← پیش‌فرض‌ها و سیاست‌ها ← حفاظ**"));
});

test("both API guides verify oversized JPEG bytes using the frame's jpegDigest", () => {
  for (const page of ["api.md", "brands/cloudagent/fa/api.md"]) {
    const row = readPage(page).split("\n").find(line => line.includes("/live/stream` | GET"));
    assert.match(row ?? "", /ended, digest, jpegDigest\?, size, jpeg/);
    assert.match(row ?? "", /SHA-256[^`]*`jpegDigest`/);
  }
});

test("Generate is documented in both languages with the same grant and Files API result", () => {
  for (const dir of ["","brands/cloudagent/fa/"]) {
    const page = readPage(dir+"generate.md");
    for (const format of "txt md csv json zip docx pptx xlsx pdf svg png".split(" ")) assert.ok(page.includes(format));
    assert.match(page,/generate.pptx: 10/);
    assert.match(readPage(dir+"api-usage.md"),/file_generate_tool_result[\s\S]*content.content\[0\].file_id/);
  }
});

test("the docs the cloudagent package ships: every command is `cloudagent`, and one stray backtick upsets nothing after it", () => {
  // Its own process: brand.ts reads the brand once.
  const js = 'const d = await (await import("./cloudagent-docs.mjs")).cloudagentDocs("."); process.stdout.write(JSON.stringify(d))';
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", js], { cwd: path.join(here, ".."), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  assert.equal(r.status, 0, r.stderr);
  const wrong = [];
  for (const [file, text] of Object.entries(JSON.parse(r.stdout)))
    for (const [i, line] of text.split("\n").entries()) for (const m of line.matchAll(/`CloudAgent (?!v\d)[a-z-][^`]*`|^\s*CloudAgent (?:login|deploy|check|run|init) .*$/g)) wrong.push(`${file}:${i + 1} ${m[0]}`);
  assert.deepEqual(wrong, []);
  assert.match(JSON.parse(r.stdout)["cli.md"], /\| `cloudagent check \[dir\]` \|/);
});
