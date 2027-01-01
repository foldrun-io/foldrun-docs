# Claude Code with CloudAgent

Use Claude Code (the terminal app and the Code tab in Claude Desktop) on your
CloudAgent credits: no Anthropic organization and no model key to buy. Your
plan's credits pay first, then your top-ups. Only top-ups pay for fast mode.
[Budgets and billing](budgets-and-billing#the-subscription) explains both.

## Before you start

- A CloudAgent organization with a plan or a top-up. Sign up in the dashboard.
- Nothing to install first: one command installs everything.
- **In Iran:** turn a VPN on before you run the command. Claude Code and Node.js
  come from sites that block Iran. Claude Desktop (about 2 GB) and {{cli}} come
  from {{site}}, without a VPN.

## Set it up

Copy the command for your system and run it. The [home page]({{site}}/en/#claude-code)
has it too, with a copy button. It installs Claude Code, {{cli}} and Claude Desktop, sets
them to CloudAgent and opens the sign-in page in your browser.

### Mac and Linux

Open a terminal, paste the command and press Enter:

```sh
curl -fsSL {{site}}/claude-code.sh | bash
```

### Windows

Click **Start** (the Windows logo at the bottom of the screen), type
`PowerShell` and open **Windows PowerShell** (an ordinary window, not as
administrator). Right-click in the window to paste, then press Enter:

```powershell
irm {{site}}/claude-code.ps1 | iex
```

### What you do yourself

1. Your browser opens. Enter your email and the six-digit code we send you, then
   approve the sign-in.
2. Windows asks once for permission: choose **Yes**. Linux may ask for your
   password. On a Mac, press **OK** on "Profile Downloaded". In the System
   Settings window that opens, double-click **CloudAgent for Claude Desktop**,
   then choose **Install**, and **Install** again.
3. Claude Desktop opens at the end. Click **Sign in with your organization**,
   check that the browser shows the same code as the app, and approve. If the
   app then asks whether to continue as your email, choose **Continue**.
4. On Windows, restart the computer once when the setup says so. It turns on
   Windows' **Virtual Machine Platform**, which Claude Desktop needs to run code
   and unzip files, and Windows applies it at the next start.

If Claude Desktop was open, the setup closes it and opens it again. Quit any
open Claude Code and start it again.

### Claude on the web

The setup gives Claude web tools: `web_search`, `web_fetch` (reads a page) and
`web_browse` (uses a page in its own Chrome window). Reading and browsing run on
your computer, free. Searches, and pages your computer cannot open, run on our
servers and use your credits; Claude asks you before it moves a page there. They
replace Claude Code's own search and fetch.

For Claude to work in the Chrome you use every day, with your sign-ins, it needs
our extension. The setup opens its page in Chrome: click **Add to Chrome**. You
can add it later from [{{site}}/browser]({{site}}/browser).

To leave all of this out, set `CLOUDAGENT_BROWSER` to `0` and run the setup again.

### The sandbox {#sandbox}

On a Mac and on Linux, the setup turns on Claude's sandbox: a lock around the
commands Claude runs on your computer, in the terminal and in the Code tab of
Claude Desktop.

- **Files:** a command changes files only in the folder you opened, and in the
  download caches of npm and pip.
- **Internet:** it reaches the usual package and code sites, such as npm, PyPI
  and GitHub. For any other site, Claude asks you first.
- **Outside the lock:** `git push`, `git pull` and `git fetch`, which need your
  SSH key, and `{{cli}} gateway` and `{{cli}} generate`. Claude's usual permission rules apply to
  them.

| Your computer | The sandbox |
|---|---|
| Mac | Works, nothing to install |
| Ubuntu, Debian and other Linux | The setup installs `bubblewrap` and `socat`, and on new Ubuntu versions allows `bubblewrap` to start. It may ask for your password |
| Windows | Claude Code has no sandbox on Windows. Claude's permission questions protect you. For the sandbox, use Claude Code inside WSL 2 and run the Linux command there |

On a Linux computer with several users, Claude Desktop reaches the package and
code sites only, and does not ask for others.

**Allow a site for good:** choose **Always allow** when Claude asks.

**Turn it off:** type `/sandbox` in Claude Code. To have the setup leave it alone,
set `CLOUDAGENT_SANDBOX` to `0`:

```sh
curl -fsSL {{site}}/claude-code.sh | CLOUDAGENT_SANDBOX=0 bash
```

If you already have sandbox settings of your own, the setup does not change them.

**"The sandbox cannot start":** Claude still works, without this lock, and asks before
it runs a command. To fix it, run the setup command again and enter your password
when it asks. In a container, such as Docker, the sandbox usually cannot start: use
Claude on the computer itself. If your organization manages the computer, ask its
administrator to allow `bubblewrap`.

### Your projects in Claude Desktop

The setup makes a folder on your computer for each of your CloudAgent projects,
in `CloudAgent` in your home folder. To work on one in Claude Desktop, once for
each project:

1. Open **Projects**, then **New project**.
2. Choose **Use a folder** and pick the project's folder, for example
   `CloudAgent/my-project`. The name fills in by itself.
3. Press **Create project**.

Every chat there follows that project's instructions, its `AGENTS.md`. The
project's files stay on CloudAgent: Claude reads them without asking, and asks
you before it saves, runs or deletes anything.

A project you make later gets its folder the next time you open Claude Desktop.
Add it there the same way. `{{cli}} projects folders` does it at once. A folder
is never deleted for you, and notes you add to its `CLAUDE.md`, below our part,
stay.

### Update

Run the same command again. It updates Claude Code, {{cli}} and Claude Desktop.

Claude Desktop is installed on Windows (x64), macOS, and Ubuntu or Debian. On other
systems the setup installs Claude Code only.

### Only one of them

Set `CLOUDAGENT_SETUP` to `cli` or `desktop`:

```sh
curl -fsSL {{site}}/claude-code.sh | CLOUDAGENT_SETUP=cli bash
```

```powershell
$env:CLOUDAGENT_SETUP = 'cli'; irm {{site}}/claude-code.ps1 | iex
```

### Undo Claude Desktop's settings

```sh
curl -fsSL {{site}}/claude-code.sh | CLOUDAGENT_SETUP=undo bash
```

```powershell
$env:CLOUDAGENT_SETUP = 'undo'; irm {{site}}/claude-code.ps1 | iex
```

The app stays installed. The **Claude Desktop** key lasts 30 days, and signing
out in the app revokes it.

### By hand

With Claude Code and the [{{cli}} CLI](cli) already installed, sign in as an
organization admin and create a key:

```sh
{{cli}} login --url {{app}}
{{cli}} keys create laptop --model-access --claude-code --role viewer --url {{app}}
```

In Claude Desktop, choose **Help → Troubleshooting → Enable Developer Mode**,
then **Developer → Configure Third-Party Inference…** and **Gateway**. Set the
gateway base URL to `{{gateway}}` and choose **Interactive sign-in**. For a static
key, follow [Signing in apps](sign-in#claude-desktop).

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
- **Your own instructions:** put them in `CLAUDE.md` or in the message. In the
  terminal, Claude works with Claude Code's own system prompt only: text added
  with `--append-system-prompt` is left out, and `--system-prompt` or `--agent`
  is refused with a message. Sub-agents and output styles work as usual.
- **Weekly limit reached:** work goes on from your top-ups at the standard
  price, and you are told once. With no top-ups it stops, and the message says
  when the limit resets. You can wait, top up, or move to a bigger plan.

## When it does not work

| What you see | What to do |
|---|---|
| "No response from the gateway", or a reply that never comes | Check the [gateway address](#check-it); from Iran it must be the gateway address above. |
| The sign-in "code expired" | A sign-in code lasts ten minutes: sign in again and approve the page that opens in your browser. Signing in does not need a VPN. |
| A download was cut or failed | Run the same command again: it carries on from where it stopped. If Node.js or an npm package keeps failing in Iran, turn a VPN on and run it again. |
| Claude Desktop on Windows says "Additional setup needed" or asks for Virtual Machine Platform | Run the setup command again, choose **Yes**, and restart Windows once. |
| Claude Desktop on Linux says the keyring is missing or locked | Sign out of the computer and back in once, then open Claude again. |
| "Sandbox" is off or cannot start | See [the sandbox](#sandbox). |
| `402` in fast mode | Top up your credits or switch back to standard speed. |
| `402` at standard speed or "move up to a bigger plan" | A plan limit is full and there are no top-ups, or the model is not in your plan. The message says which, and when a limit resets. Wait, top up or move to a bigger plan. |
| `503` `supply_busy` | Claude is busy and there are no top-ups to pay for another route. Try again shortly, or top up. |
| `system_prompt_not_accepted` or "your own system prompt is not accepted here" | Start Claude Code without `--system-prompt` or `--agent`, and put your instructions in `CLAUDE.md`. |
| `401` | The key was revoked or replaced. Create a new key with the setup command. |
| Anything else | Run `{{cli}} doctor`: it checks the road from this computer and names the cause and the fix. |

Creating a replacement key leaves the previous key active until it expires
or you revoke it on the dashboard’s API keys page.
