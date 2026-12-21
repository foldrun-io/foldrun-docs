import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("one assistant schema covers model selection and startup timeout", () => {
  const rows = readFileSync("api.md", "utf8").split("\n").filter(line => line.startsWith("| `/v1/projects/<ws>/assistant` |"));
  assert.equal(rows.length, 1);
  assert.match(rows[0], /model\?.*10 minutes.*503/);
});

test("both billing guides distinguish wallet batches from eligible login pool batches", () => {
  for (const file of ["providers.md", "budgets-and-billing.md"]) {
    const guide = readFileSync(file, "utf8").replace(/\s+/g, " ");
    assert.match(guide, /With wallet Bedrock enabled, batches (also )?require wallet top-ups\. Without it, eligible standard-speed Claude batch requests .*subscription credit/);
  }
});
