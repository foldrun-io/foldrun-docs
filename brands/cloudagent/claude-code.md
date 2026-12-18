# Claude Code with CloudAgent

Use Claude Code (the terminal app and the Code tab in Claude Desktop) on your
CloudAgent subscription: no Anthropic organization and no model key to buy. At
standard speed, Claude uses your subscription credit first, then your wallet.
Your subscription does not cover fast mode. You pay the fast price from
wallet credits.

## Before you start

- A CloudAgent organization with a plan or wallet credit. Sign up in the dashboard.
- Install Claude Code and the [{{cli}} CLI](cli), or install Claude Desktop if you use its Code tab.
- **In Iran:** use a VPN for downloads. CloudAgent sign-in and model calls through its gateway work without it.

## Set it up

Sign in with the CLI as an organization admin, then create a model-enabled key
and write the gateway settings for Claude Code:

```sh
{{cli}} login --url {{app}}
{{cli}} keys create laptop --model-access --claude-code --role viewer --url {{app}}
```

This writes the gateway address, token and spend line to Claude Code's settings.
The key has the platform viewer role and starts with no project access.
Quit Claude Code completely and reopen it to load the settings.

### Claude Desktop

In the app's menu bar (the ☰ menu on Windows), choose **Help → Troubleshooting →
Enable Developer Mode**. Then choose **Developer → Configure Third-Party
Inference…** and select **Gateway**. Set the gateway base URL to `{{api}}`
and choose **Interactive sign-in**. Apply the changes, check that the browser
shows the same code as Desktop, and approve. The **Claude Desktop** key lasts
30 days. Signing out in Desktop revokes it.

For a static key, follow [Signing in apps](sign-in#claude-desktop).
Use the **Code** tab in Claude Desktop.

## The gateway address

Claude Code sends every request to one address, `ANTHROPIC_BASE_URL`. From
Iran it must be CloudAgent's gateway address:

```
{{gateway}}
```

Use this address when connecting from Iran so large requests can reach the
gateway.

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

If it shows another address, change this line in the `env` block of the
settings file:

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

## When it does not work

| What you see | What to do |
|---|---|
| "No response from the gateway", or a reply that never comes | Check the [gateway address](#check-it); from Iran it must be the gateway address above. |
| The sign-in "code expired" | A sign-in code lasts ten minutes: sign in again and approve the page that opens in your browser. Signing in does not need a VPN. |
| Claude Code, Node.js or an npm package could not be downloaded | From Iran these sites need a VPN: turn it on and run the setup again. |
| `402` in fast mode | Top up your credits or switch back to standard speed. |
| `402` at standard speed or "move up to a bigger plan" | Your plan's credit is used up, or the model is not in your plan: upgrade or top up. |
| `401` | The key was revoked or replaced. Create a new key with the setup command. |
| Anything else | Run `{{cli}} doctor`: it checks the road from this computer and names the cause and the fix. |

Creating a replacement key leaves the previous key active until it expires
or you revoke it on the dashboard’s API keys page.
