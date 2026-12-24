import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("one assistant schema covers model selection and startup timeout", () => {
  const rows = readFileSync("api.md", "utf8").split("\n").filter(line => line.startsWith("| `/v1/projects/<ws>/assistant` |"));
  assert.equal(rows.length, 1);
  assert.match(rows[0], /model\?.*10 minutes.*503/);
});

/** A page as one brand's readers see it: the other brand's blocks and asides out. */
const cloudagent = (file) => readFileSync(file, "utf8").replace(/<!-- brand: foldrun -->[\s\S]*?<!-- \/brand -->/g, "").replace(/\s+/g, " ");

test("both billing guides say what only top-ups pay for", () => {
  for (const file of ["providers.md", "budgets-and-billing.md"]) assert.match(cloudagent(file), /[Oo]nly top-ups pay for\**\s+fast mode, (Message B|b)atches/);
});

test("one wallet (24 Dec 2026): no page promises credit that never ends, and the old terms are one paragraph", () => {
  for (const file of ["budgets-and-billing.md", "providers.md", "koder.md", "cli.md", "extract.md", "api-usage.md", "brands/cloudagent/claude-code.md"]) {
    const page = readFileSync(file, "utf8");
    assert.doesNotMatch(page, /[Tt]op-ups never expire|top up never expire/, file);
    if (file !== "budgets-and-billing.md") assert.doesNotMatch(page, /subscription credit/i, file);
  }
  assert.equal(readFileSync("budgets-and-billing.md", "utf8").match(/subscription credit/gi)?.length, 1);
  const fa = readFileSync("brands/cloudagent/fa/budgets-and-billing.md", "utf8");
  assert.doesNotMatch(fa, /اعتبار خریداری‌شده هرگز|هرگز منقضی نمی‌شود/);
  assert.match(fa, /۱۲ ماه پس از خرید/);
});
