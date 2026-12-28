// Every verb `cloudagent <verb>` takes: a copy of PLATFORM_VERBS in foldrun-cli
// src/koder-args.mjs (cli #568, 4 Dec 2026), so CloudAgent's docs print a
// `cloudagent` command only where it exists (brand.ts). tests/brand.test.mjs
// compares the two when foldrun-cli is checked out beside this repo.

export const KODER_VERBS: ReadonlySet<string> = new Set([
  "a2a", "agent", "ai", "answer", "api", "approvals", "approve", "assistant", "audit",
  "backups", "billing", "browser", "changelog", "check", "code", "connect", "customers", "deploy", "docs",
  "doctor", "eval", "export", "extract", "find", "flags", "flow", "gallery", "gateway", "generate", "guide", "help",
  "history", "home", "hook", "hooks", "identity", "import", "inbox", "init", "insights", "invoke", "issues",
  "jobs", "keys", "library", "login", "logout", "logs", "mcp", "me", "message", "new", "notifications",
  "notify", "observe", "onboarding", "open", "preferences", "probe", "profiles", "promote", "proposal",
  "proposals", "pull", "reject", "repo", "report", "rerun", "restore", "run", "runs", "runtimes",
  "schedule", "secrets", "sessions", "signup", "snapshot", "source", "status", "stop", "storage",
  "support", "switch", "talk", "text", "tool", "triggers", "update", "usage", "use", "version", "webhooks",
  "whoami", "organization", "project", "projects",
]);
