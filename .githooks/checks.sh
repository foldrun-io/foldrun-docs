# shellcheck shell=bash
# What pre-push runs in this repo, after the gitleaks scans in pre-push.
# Mirror CI (.github/workflows) and the box deploy gate; keep it read only.
# .github/workflows/ci.yml runs the same list; the site build is what Cloudflare Pages runs. The
# build goes to a temp dir so dist/ is left as it was.
repo_checks() {
  step "no native browser controls" npx --no-install foldrun-ui-check-native src *.md
  step "no raw HTML, script URLs or code from text (OWASP A03)" npx --no-install foldrun-ui-check-security src
  step "astro check" npx --no-install astro check
  step "astro build (to a temp dir) + every link lands" astro_build
  step "CloudAgent's docs build, say no foldrun, every link lands" npm run --silent check:brand
  step "unit tests (tests/)" node --test tests/*.test.mjs
  step "the CLI's bundled copy matches (../foldrun-cli)" cli_docs_in_sync
}
# A customer page changed here ships inside the CLI (foldrun-cli docs/), and
# the dev deploy's gates fail on a stale copy an hour into a paid build (6-7
# Dec 2026, twice). With foldrun-cli beside this checkout: run its sync check
# against these pages; sync it there and open its PR with this one. Without
# the sibling (GitHub's runner) it is skipped; the deploy's precheck still has it.
cli_docs_in_sync() {
  local cli; cli="$(dirname "$ROOT")/foldrun-cli"
  [ -f "$cli/scripts/sync-docs.mjs" ] || { echo "no ../foldrun-cli: skipped (the dev deploy's precheck runs it)"; return 0; }
  [ "$(cd "$cli/.." && pwd)" = "$(cd "$ROOT/.." && pwd)" ] || return 0
  node "$cli/scripts/sync-docs.mjs" --check && return 0
  echo "in ../foldrun-cli: node scripts/sync-docs.mjs, commit docs/ on a branch and open its PR with this one"
  return 1
}
# The build, then every link inside it lands (scripts/check-links.mjs).
astro_build() { local d rc; d=$(mktemp -d); npx --no-install astro build --outDir "$d/out" && node scripts/check-links.mjs "$d/out"; rc=$?; rm -rf "$d"; return $rc; }
