# Claude Code with CloudAgent

Use Claude Code (the terminal app and the Code tab in Claude Desktop) on your
CloudAgent subscription: no Anthropic organization and no model key to buy. At
standard speed, Claude uses your subscription credit first, then your wallet.
Your subscription does not cover fast mode. You pay the fast price from
wallet credits.

## Before you start

- A CloudAgent organization with a plan or wallet credit. Sign up at the dashboard;
  the setup signs you in.
- macOS, Linux, WSL or Windows. The setup installs Node.js, Claude Code and
  the `{{cli}}` CLI if they are missing.
- **In Iran:** turn your VPN on while the setup runs. It is for the setup's
  downloads: Claude Code, Node.js and npm's packages come from sites that
  refuse Iran under sanctions (claude.ai, nodejs.org, npm). Signing in does
  not need it. Once set up, Claude Code works with the VPN on or off: it talks to
  CloudAgent through an address Iran's filter does not slow down (see
  [The gateway address](#the-gateway-address)).

## Set it up

macOS, Linux or WSL, in a terminal:

```sh
curl -fsSL {{claudeCodeSh}} | bash
```

Windows, in PowerShell:

```powershell
irm {{claudeCodePs1}} | iex
```

It asks whether to set up Claude Code, Claude Desktop or both, opens the
browser for you to approve the sign-in (within ten minutes), then:

1. makes one gateway key on your plan;
2. writes it into Claude Code's settings (`~/.claude/settings.json`) with the
   gateway address, and adds the spend line under the input box;
3. for Claude Desktop, saves `~/Downloads/cloudagent-claude-desktop.json` to
   import (steps below), and deletes it once you say it is imported;
4. when Claude Code is set up, sends it one test message and says whether it answered.

Quit Claude Code completely and open it again afterwards: it reads its
settings only when it starts.

### Claude Desktop

After the setup saved the file:

1. If you are signed in to Claude.ai, sign out first (organization menu → Log out).
2. In the app's menu bar (on Windows, the ☰ menu at the top left):
   **Help → Troubleshooting → Enable Developer Mode**. It is not in Settings.
3. The new **Developer** menu in that same menu bar → **Configure
   Third-Party Inference…** (not the Developer tab in Settings).
4. The **Default** list at the top right of that window (not Expert) →
   **Import configuration…** → choose `cloudagent-claude-desktop.json` in
   Downloads.
5. **Apply Changes**, then **Save & Restart**.
6. On the sign-in screen, start with this configuration, not "Sign in with
   Claude.ai".

Or, with no file and no key: in that same window choose **Gateway**, set the
gateway base URL to `{{api}}` and the credential kind to **Interactive sign-in**,
then Apply. Claude Desktop opens {{app}} with its code filled in; check it is
the code Desktop shows and approve. Its key is on the API keys page as
"Claude Desktop" and lasts 30 days, then Desktop asks for one click again;
signing out in Desktop revokes it ([signing in apps](sign-in)).

Use Desktop's **Code** tab. To go back to your own Claude organization later,
choose "Sign in with Claude.ai" on the sign-in screen.

## The gateway address

Claude Code sends every request to one address, `ANTHROPIC_BASE_URL`. From
Iran it must be CloudAgent's gateway address:

```
{{gateway}}
```

The setup writes this address whatever network you ran it from: another
address may work outside Iran, but from Iran a big request to it freezes (the
page loads, the reply never comes) unless a VPN is on.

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

If it shows another address, run the setup again: it writes the gateway
address and a new key. Or change the one line yourself, in the `env` block
of the settings file, to

```json
"ANTHROPIC_BASE_URL": "{{gateway}}"
```

and keep your key as it is. Then quit Claude Code and open it again. In
Claude Desktop, put the same address in the gateway base URL field, Apply
Changes, Save & Restart.

To try an address for one session without changing the file:

```sh
ANTHROPIC_BASE_URL={{gateway}} claude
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
- **Tools:** the setup also adds CloudAgent's MCP tools (search, fetch, browse,
  files) to Claude Code: `claude mcp list` shows them.

## When it does not work

| What you see | What to do |
|---|---|
| "No response from the gateway", or a reply that never comes | Check the [gateway address](#check-it); from Iran it must be the gateway address above. |
| The sign-in "code expired" | A sign-in code lasts ten minutes: run the setup again and approve the page that opens in your browser. Signing in does not need a VPN. |
| Claude Code, Node.js or an npm package could not be downloaded | From Iran these sites need a VPN: turn it on and run the setup again. |
| `402` in fast mode | Top up your credits or switch back to standard speed. |
| `402` at standard speed or "move up to a bigger plan" | Your plan's credit is used up, or the model is not in your plan: upgrade or top up. |
| `401` | The key was revoked or replaced: run the setup again. |
| Anything else | Run `{{cli}} doctor`: it checks the road from this computer and names the cause and the fix. |

Running the setup again is always safe: it writes a new key and the settings
again. The old key stays valid until you delete it on the dashboard's API keys
page.
