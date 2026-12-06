# Claude Code with foldrun

Use Claude Code (the terminal app and the Code tab in Claude Desktop) on your
foldrun subscription: no Anthropic account and no model key to buy. Your
plan's credit pays for every call, then your wallet. This page sets it up in
one command, shows how to check it, and how to fix it by hand.

## Before you start

- A foldrun account with a plan or wallet credit. Sign up at the dashboard;
  the setup signs you in.
- macOS, Linux, WSL or Windows. The setup installs Node.js, Claude Code and
  the `foldrun` CLI if they are missing.
- **In Iran:** turn your VPN on for the setup only. The sign-in page needs
  it. Once set up, Claude Code works with the VPN on or off: it talks to
  foldrun through an address Iran's filter does not slow down (see
  [The gateway address](#the-gateway-address)).

## Set it up

macOS, Linux or WSL, in a terminal:

```sh
curl -fsSL https://foldrun.ir/claude-code.sh | bash
```

Windows, in PowerShell:

```powershell
irm https://foldrun.ir/claude-code.ps1 | iex
```

It asks whether to set up Claude Code, Claude Desktop or both, opens the
browser for you to approve the sign-in (within five minutes), then:

1. makes one gateway key on your plan;
2. writes it into Claude Code's settings (`~/.claude/settings.json`) with the
   gateway address, and adds the spend line under the input box;
3. for Claude Desktop, saves `~/Downloads/foldrun-claude-desktop.json` to
   import (steps below), and deletes it once you say it is imported;
4. when Claude Code is set up, sends it one test message and says whether it answered.

Quit Claude Code completely and open it again afterwards: it reads its
settings only when it starts.

### Claude Desktop

After the setup saved the file:

1. If you are signed in to Claude.ai, sign out first (account menu → Log out).
2. **Help → Troubleshooting → Enable Developer Mode**.
3. **Developer → Configure Third-Party Inference…**
4. The configuration picker (top right) → **Import configuration…** → choose
   `foldrun-claude-desktop.json` in Downloads.
5. **Apply Changes**, then **Save & Restart**.
6. On the sign-in screen, start with this configuration, not "Sign in with
   Claude.ai".

Use Desktop's **Code** tab. To go back to your own Claude account later,
choose "Sign in with Claude.ai" on the sign-in screen.

## The gateway address

Claude Code sends every request to one address, `ANTHROPIC_BASE_URL`. From
Iran it must be foldrun's CloudFront address:

```
https://d3c69doqudkyqv.cloudfront.net
```

`https://api.foldrun.io` also works outside Iran, but from Iran a big request
to it freezes (the page loads, the reply never comes) unless a VPN is on. The
setup writes the CloudFront address whatever network you ran it from.

### Check it

macOS, Linux or WSL:

```sh
grep BASE_URL "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json"
```

Windows (PowerShell):

```powershell
Select-String BASE_URL (Join-Path $(if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { "$env:USERPROFILE\.claude" }) "settings.json")
```

Claude Desktop: **Developer → Configure Third-Party Inference…**, the
gateway base URL field.

### Fix it by hand

If it shows `https://api.foldrun.io` or `https://dash.foldrun.io`, change it
to the CloudFront address. Your key stays the same. This changes only
`ANTHROPIC_BASE_URL` in the settings file, nothing else (Node.js is there:
the setup installed it).

macOS, Linux or WSL:

```sh
node -e '
const fs = require("fs"), f = process.argv[1], s = JSON.parse(fs.readFileSync(f, "utf8"));
if (["https://api.foldrun.io", "https://dash.foldrun.io"].includes(s.env?.ANTHROPIC_BASE_URL)) {
  s.env.ANTHROPIC_BASE_URL = "https://d3c69doqudkyqv.cloudfront.net";
  fs.writeFileSync(f, JSON.stringify(s, null, 2) + "\n"); console.log("changed");
} else console.log("left as it is:", s.env?.ANTHROPIC_BASE_URL);
' "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json"
```

Windows (PowerShell):

```powershell
$f = Join-Path $(if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { "$env:USERPROFILE\.claude" }) "settings.json"
node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));if(['https://api.foldrun.io','https://dash.foldrun.io'].includes(s.env&&s.env.ANTHROPIC_BASE_URL)){s.env.ANTHROPIC_BASE_URL='https://d3c69doqudkyqv.cloudfront.net';fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n');console.log('changed')}else console.log('left as it is:',s.env&&s.env.ANTHROPIC_BASE_URL)" $f
```

Then quit Claude Code and open it again. In Claude Desktop, put the same
address in the gateway base URL field, Apply Changes, Save & Restart.

To try an address for one session without changing the file:

```sh
ANTHROPIC_BASE_URL=https://d3c69doqudkyqv.cloudfront.net claude
```

Remove any `ANTHROPIC_BASE_URL`, `ANTHROPIC_AUTH_TOKEN` or `ANTHROPIC_API_KEY`
lines from your shell profile (`~/.zshrc`, `~/.bashrc`, …): they win over the
settings file.

## Using it

- **Models:** `/model` in Claude Code. Which models your plan offers is on
  the pricing page; one your plan does not include is refused with what to
  do.
- **Spend:** the line under the input box shows what this key has used.
- **Credit used up:** you are offered the next plan, or a wallet top-up.
- **Tools:** the setup also adds foldrun's MCP tools (search, fetch, browse,
  files) to Claude Code: `claude mcp list` shows them.

## When it does not work

| What you see | What to do |
|---|---|
| "No response from the gateway", or a reply that never comes | Check the [gateway address](#check-it); from Iran it must be the CloudFront one. |
| The sign-in "code expired" or "could not reach dash.foldrun.io" | The sign-in page needs a VPN from Iran: turn it on and run the setup again. |
| `402` or "move up to a bigger plan" | Your plan's credit is used up, or the model is not in your plan: upgrade or top up. |
| `401` | The key was revoked or replaced: run the setup again. |
| Anything else | Run `foldrun doctor`: it checks the road from this computer and names the cause and the fix. |

Running the setup again is always safe: it writes a new key and the settings
again. The old key stays valid until you delete it on the dashboard's API keys
page.
