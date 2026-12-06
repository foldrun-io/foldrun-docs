# استفاده از Claude Code با CloudAgent

با اشتراک CloudAgent می‌توانید از Claude Code (برنامه ترمینال و تب Code در Claude Desktop) استفاده کنید؛ بدون حساب Anthropic و بدون خرید کلید مدل. هزینه هر درخواست ابتدا از اعتبار اشتراک شما و سپس از کیف پول کم می‌شود. در این صفحه راه‌اندازی با یک دستور، روش بررسی و روش اصلاح دستی تنظیمات را توضیح داده‌ایم.

## پیش از شروع

- یک حساب CloudAgent با اشتراک فعال یا اعتبار در کیف پول. ثبت‌نام از پنل انجام می‌شود و اسکریپت راه‌اندازی خودش شما را وارد حساب می‌کند.
- سیستم‌عامل macOS، لینوکس، WSL یا ویندوز. اگر Node.js، Claude Code یا CLI پلتفرم نصب نباشد، اسکریپت آن‌ها را نصب می‌کند.
- **در ایران:** فقط هنگام اجرای اسکریپت، VPN را روشن کنید؛ صفحه ورود به آن نیاز دارد. پس از راه‌اندازی، Claude Code با VPN روشن یا خاموش کار می‌کند، چون از نشانی‌ای استفاده می‌کند که فیلترینگ ایران آن را کند نمی‌کند (بخش [نشانی درگاه](#نشانی-درگاه) را ببینید).

## راه‌اندازی

در macOS، لینوکس یا WSL، در ترمینال:

```sh
curl -fsSL https://foldrun.ir/claude-code.sh | bash
```

در ویندوز، در PowerShell:

```powershell
irm https://foldrun.ir/claude-code.ps1 | iex
```

اسکریپت می‌پرسد که Claude Code، Claude Desktop یا هر دو را راه‌اندازی کند. سپس مرورگر را باز می‌کند تا ورود را تأیید کنید (حداکثر تا پنج دقیقه) و پس از آن:

1. یک کلید درگاه روی اشتراک شما می‌سازد؛
2. کلید و نشانی درگاه را در تنظیمات Claude Code (`~/.claude/settings.json`) می‌نویسد و خط نمایش مصرف را زیر کادر ورودی اضافه می‌کند؛
3. برای Claude Desktop فایل `~/Downloads/foldrun-claude-desktop.json` را برای وارد کردن ذخیره می‌کند (مراحل در ادامه آمده است) و پس از تأیید شما آن را پاک می‌کند؛
4. اگر Claude Code راه‌اندازی شده باشد، یک پیام آزمایشی می‌فرستد و نتیجه را اعلام می‌کند.

پس از پایان کار، Claude Code را کاملاً ببندید و دوباره باز کنید؛ این برنامه تنظیمات را فقط هنگام شروع می‌خواند.

### Claude Desktop

پس از ذخیره شدن فایل توسط اسکریپت:

1. اگر با حساب Claude.ai وارد شده‌اید، ابتدا خارج شوید (منوی حساب ← Log out).
2. **Help ← Troubleshooting ← Enable Developer Mode**
3. **Developer ← Configure Third-Party Inference…**
4. از انتخابگر پیکربندی (بالا سمت راست) گزینه **Import configuration…** را بزنید و فایل `foldrun-claude-desktop.json` را از پوشه Downloads انتخاب کنید.
5. **Apply Changes** و سپس **Save & Restart** را بزنید.
6. در صفحه ورود، با همین پیکربندی وارد شوید، نه با گزینه «Sign in with Claude.ai».

از تب **Code** در Claude Desktop استفاده کنید. برای بازگشت به حساب Claude خودتان، در صفحه ورود گزینه «Sign in with Claude.ai» را انتخاب کنید.

## نشانی درگاه

Claude Code همه درخواست‌ها را به یک نشانی، یعنی `ANTHROPIC_BASE_URL`، می‌فرستد. در ایران این نشانی باید نشانی CloudFront پلتفرم باشد:

```
https://d3c69doqudkyqv.cloudfront.net
```

نشانی `https://api.foldrun.io` بیرون از ایران هم کار می‌کند، اما در ایران درخواست‌های بزرگ به آن بدون VPN متوقف می‌شوند (صفحه باز می‌شود ولی پاسخ هیچ‌وقت نمی‌رسد). اسکریپت راه‌اندازی، از هر شبکه‌ای که اجرا شود، نشانی CloudFront را می‌نویسد.

### بررسی نشانی

در macOS، لینوکس یا WSL:

```sh
grep BASE_URL "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json"
```

در ویندوز (PowerShell):

```powershell
Select-String BASE_URL (Join-Path $(if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { "$env:USERPROFILE\.claude" }) "settings.json")
```

در Claude Desktop: **Developer ← Configure Third-Party Inference…**، فیلد gateway base URL.

### اصلاح دستی

اگر نشانی `https://api.foldrun.io` یا `https://dash.foldrun.io` را دیدید، آن را به نشانی CloudFront تغییر دهید؛ کلید شما همان می‌ماند. دستور زیر فقط مقدار `ANTHROPIC_BASE_URL` را در فایل تنظیمات تغییر می‌دهد و به بقیه تنظیمات دست نمی‌زند (Node.js را اسکریپت راه‌اندازی نصب کرده است).

در macOS، لینوکس یا WSL:

```sh
node -e '
const fs = require("fs"), f = process.argv[1], s = JSON.parse(fs.readFileSync(f, "utf8"));
if (["https://api.foldrun.io", "https://dash.foldrun.io"].includes(s.env?.ANTHROPIC_BASE_URL)) {
  s.env.ANTHROPIC_BASE_URL = "https://d3c69doqudkyqv.cloudfront.net";
  fs.writeFileSync(f, JSON.stringify(s, null, 2) + "\n"); console.log("changed");
} else console.log("left as it is:", s.env?.ANTHROPIC_BASE_URL);
' "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json"
```

در ویندوز (PowerShell):

```powershell
$f = Join-Path $(if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { "$env:USERPROFILE\.claude" }) "settings.json"
node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));if(['https://api.foldrun.io','https://dash.foldrun.io'].includes(s.env&&s.env.ANTHROPIC_BASE_URL)){s.env.ANTHROPIC_BASE_URL='https://d3c69doqudkyqv.cloudfront.net';fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n');console.log('changed')}else console.log('left as it is:',s.env&&s.env.ANTHROPIC_BASE_URL)" $f
```

سپس Claude Code را ببندید و دوباره باز کنید. در Claude Desktop همین نشانی را در فیلد gateway base URL وارد کنید و Apply Changes و Save & Restart را بزنید.

برای امتحان یک نشانی فقط در یک جلسه، بدون تغییر فایل:

```sh
ANTHROPIC_BASE_URL=https://d3c69doqudkyqv.cloudfront.net claude
```

اگر در فایل پروفایل شل (`~/.zshrc`، `~/.bashrc` و مانند آن) خطی با `ANTHROPIC_BASE_URL`، `ANTHROPIC_AUTH_TOKEN` یا `ANTHROPIC_API_KEY` دارید، آن را حذف کنید؛ این خطوط بر فایل تنظیمات مقدم هستند.

## استفاده

- **مدل‌ها:** با دستور `/model` در Claude Code. مدل‌هایی که اشتراک شما شامل آن‌ها می‌شود در صفحه تعرفه‌ها آمده است؛ اگر مدلی در اشتراک شما نباشد، درخواست رد می‌شود و راه‌حل اعلام می‌شود.
- **مصرف:** خط زیر کادر ورودی نشان می‌دهد این کلید تا الان چقدر مصرف کرده است.
- **تمام شدن اعتبار:** ارتقا به اشتراک بالاتر یا شارژ کیف پول به شما پیشنهاد می‌شود.
- **ابزارها:** اسکریپت راه‌اندازی ابزارهای MCP پلتفرم (جستجو، خواندن صفحه وب، مرورگر و فایل‌ها) را هم به Claude Code اضافه می‌کند و دستور `claude mcp list` فهرست آن‌ها را نشان می‌دهد.

## رفع مشکل

| چه می‌بینید | چه کنید |
|---|---|
| «No response from the gateway» یا پاسخی که هیچ‌وقت نمی‌رسد | [نشانی درگاه](#بررسی-نشانی) را بررسی کنید؛ در ایران باید نشانی CloudFront باشد. |
| در ورود، «code expired» یا «could not reach dash.foldrun.io» | صفحه ورود در ایران به VPN نیاز دارد؛ VPN را روشن کنید و اسکریپت را دوباره اجرا کنید. |
| خطای `402` یا «move up to a bigger plan» | اعتبار اشتراک شما تمام شده یا مدل در اشتراک شما نیست؛ اشتراک را ارتقا دهید یا کیف پول را شارژ کنید. |
| خطای `401` | کلید باطل یا جایگزین شده است؛ اسکریپت را دوباره اجرا کنید. |
| هر مشکل دیگر | دستور `foldrun doctor` را اجرا کنید؛ مسیر ارتباط از همین کامپیوتر را بررسی می‌کند و علت و راه‌حل را می‌گوید. |

اجرای دوباره اسکریپت همیشه بی‌خطر است و کلید و تنظیمات را از نو می‌نویسد. کلید قبلی تا وقتی آن را از صفحه کلیدهای API در پنل حذف نکنید، معتبر می‌ماند.
