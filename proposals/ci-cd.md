# One CI/CD for every repo

*Built 2–3 Nov 2026; moved onto foldrun's own machine 13 Nov 2026. Owner's
goal: every repo has its own high-end CI/CD, consistent, DevSecOps, versioned
and tagged the way top SaaS do it, old images pruned, registries audited.
All of it runs on **GitHub Actions**: the public repos on GitHub's own free
runners (free, npm provenance, fork-safe), the private repos and the dev
pipeline on foldrun's own EC2 machine, a self-hosted runner (foldrun-infra
`ci/`, label `foldrun-ci`). No other CI service is used (FOL-404).*

## The same gate in every repo

Two files decide what every repo's CI does, the same bytes everywhere, synced
from foldrun-infra by `dev/ci/repo-ci/sync.sh` (infra's own checks fail when
a sibling drifts):

| File | What |
|---|---|
| `.githooks/checks.sh` | the repo's own suites — what pre-push runs (each repo's own) |
| `.githooks/security.sh` | the security gate (identical everywhere) |

`security.sh`, every repo, every push:

| Stage | Tool (pinned) | Fails on |
|---|---|---|
| secrets | gitleaks 8.30.1, the deploy gate's rules (`.githooks/gitleaks.toml`) | a secret in the pushed commits or the tree |
| SAST | Semgrep CE 1.171.0 (typescript, nodejs, secrets) | an ERROR-severity finding |
| dependencies | npm audit (what ships), `npm audit signatures` | high or critical; a registry signature that does not verify |
| SBOM | CycloneDX (`@cyclonedx/cyclonedx-npm` 6.0.1), per app | — (kept as a CI artifact) |

It refuses to report clean when its containers cannot see the repo (a scan
of an empty mount passes). Not CodeQL: its free licence covers OSI-licensed
code only, and FSL-1.1 is not.

| Repo | Visibility | CI | CD |
|---|---|---|---|
| core, cli | public | GitHub Actions (GitHub's runners): tests + `security` | npm release (release PR → publish, provenance) |
| platform, web, docs | public | GitHub Actions (GitHub's runners): tests + `security` | ship in the dev release (`dev-deploy.yml`, infra) |
| admin | private | GitHub Actions (`foldrun-ci`): `checks` (hosted build) + `security` | ships in the dev release |
| site, brand | private | GitHub Actions (`foldrun-ci`): `checks` + `security` | Cloudflare Pages |
| deck, extract | private | GitHub Actions (`foldrun-ci`): `checks` + `security` | — |
| infra | private | GitHub Actions (`foldrun-ci`): `checks` (its checks.sh, terraform validate, IaC scan, gitleaks) | the dev pipeline, `dev-deploy.yml` |

Each private repo's `.github/workflows/ci.yml` is generated from one template
(foldrun-infra `dev/ci/repo-ci/ci.yml.tmpl`, `dev/ci/repo-ci/sync.sh`).
Secrets live in AWS Secrets Manager (`foldrun/ci/job/*`), read on the CI
machine by foldrun-infra `dev/ci/gha/secrets.sh` through its instance role.

GitHub access is the **foldrun-bot GitHub App**, not a person's token
(3 Nov 2026). Each step mints an installation token (`contents: write`, one
hour, `dev/ci/gh-app-token.sh`), and git asks for it through a credential
helper, so no token sits in a remote URL. The token carries `contents` and
`workflows: write` (a tag over changed workflow files needs the latter). The
one thing the App cannot do is push to GHCR, which takes no App token: that
login alone uses a GHCR packages token from `foldrun/ci/job/*`.
AWS access is the CI machine's own instance role (no keys); images are
signed keyless with GitHub Actions' OIDC identity (`dev-deploy.yml` on main).
Fork pull requests to public repos run with no
secrets.

## The dev pipeline (foldrun-infra, `dev-deploy.yml`)

One serialized `deploy` job does the whole transaction: decide (the six
repos' main against the pin) → every suite, both end to end runs, the scan,
the migration guard → images built, scanned (Trivy), tagged, published,
signed (cosign keyless, GitHub Actions OIDC) and SBOM-attested → the pin pushed →
Cloudflare, the guarded apply over SSM (deferred while runs are live), the
smoke → `deployed/<v>` and `dev/applied` — or the roll back. An `apply` job
takes a person's own overlay pushes and the daily drift check. Schedules (crons
in `dev-deploy.yml`): a tick every six hours (each sibling push also
dispatches a build), the drift check at 20:23 UTC, the base images at 03:17
UTC.

## Versions and tags

| What | Scheme | Tag |
|---|---|---|
| core, cli (npm) | SemVer | `vX.Y.Z` + GitHub Release (release PR) |
| the platform (dev) | CalVer | `vYYYY.MM.DD.N` on infra (+ `deployed/vX` once up) |
| platform, web, docs, admin, core | the platform release they shipped in | `release/vYYYY.MM.DD.N` on the exact commit (`dev/ci/dev/tag-components.sh`) |
| site, brand | CalVer of the commit Pages serves | `release/vYYYY.MM.DD.N` once checks and security pass on main |
| the HTTP API | dated (`Foldrun-Version`) | — |

## Images

Every deployment pins by digest (dev-aws; postgres and redis too). Retention
(`image-retention.yml`, GitHub Actions — the registry is GitHub's; by hand,
dry run first): never a deployed or pinned version, `latest`, `stable`; with
each kept image its children and cosign referrers; private images 30 days,
public 90; validate after. First cut 2 Nov 2026: 366 old versions, no image
broken, dev's pins still resolve and verify.
