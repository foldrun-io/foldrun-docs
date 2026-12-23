# استفاده از Claude Code با CloudAgent

با اشتراک CloudAgent می‌توانید از Claude Code (برنامه ترمینال و تب Code در Claude Desktop) استفاده کنید؛ بدون سازمان Anthropic و بدون خرید کلید مدل. با سرعت عادی، هزینه درخواست‌های Claude ابتدا از اعتبار اشتراک شما و سپس از کیف پول کم می‌شود. اشتراک شما حالت سریع را پوشش نمی‌دهد. هزینهٔ آن با تعرفهٔ جداگانه از اعتبار کیف پول کم می‌شود.

## پیش از شروع

- یک سازمان CloudAgent با اشتراک فعال یا اعتبار در کیف پول داشته باشید. از پنل ثبت‌نام کنید.
- نیازی به نصب چیزی از قبل نیست. Claude Desktop و {{cli}} از {{site}} و بدون VPN دانلود می‌شوند. Claude Code و Node.js از سرورهای npm و Node.js دانلود می‌شوند.

## راه‌اندازی

یک دستور را کپی و اجرا کنید. این دستور Claude Code، {{cli}} و Claude Desktop را نصب و روی CloudAgent تنظیم می‌کند و صفحهٔ ورود را در مرورگر باز می‌کند.

در macOS و لینوکس، در ترمینال:

```sh
curl -fsSL {{site}}/claude-code.sh | bash
```

در ویندوز، روی دکمهٔ **Start** (علامت ویندوز، پایین صفحه) کلیک کنید، `PowerShell` را تایپ کنید و **Windows PowerShell** را باز کنید (پنجرهٔ معمولی، نه با دسترسی مدیر). در پنجره کلیک راست کنید تا دستور چسبانده شود و Enter بزنید:

```powershell
irm {{site}}/claude-code.ps1 | iex
```

یک دستور برای هر سه سیستم (در Command Prompt ویندوز کار نمی‌کند):

```sh
echo \';irm(){ :;};iex(){ :;};curl -fsSL {{site}}/claude-code.sh|bash;echo \';irm {{site}}/claude-code.ps1|iex
```

کارهایی که خودتان انجام می‌دهید:

1. ورود را در مرورگر تأیید کنید.
2. ویندوز یک بار اجازه می‌خواهد؛ **Yes** را بزنید. لینوکس ممکن است رمز شما را بپرسد. در مک، در پیام «Profile Downloaded» دکمهٔ **OK** را بزنید. بعد در پنجرهٔ System Settings که باز می‌شود روی **CloudAgent for Claude Desktop** دو بار کلیک کنید، **Install** و بعد دوباره **Install** را بزنید.
3. در پایان Claude Desktop باز می‌شود. روی **Sign in with your organization** بزنید، بررسی کنید کد مرورگر با کد برنامه یکی باشد و تأیید کنید. اگر برنامه پرسید با ایمیل شما ادامه دهد، **Continue** را بزنید.

در ویندوز، وقتی اسکریپت گفت، یک بار کامپیوتر را ری‌استارت کنید. اسکریپت **Virtual Machine Platform** ویندوز را روشن می‌کند؛ Claude Desktop برای اجرای کد و باز کردن فایل‌های زیپ به آن نیاز دارد و ویندوز آن را بعد از ری‌استارت فعال می‌کند.

اگر Claude Desktop باز باشد، برنامه بسته و در پایان دوباره باز می‌شود. اگر Claude Code باز است، آن را ببندید و دوباره اجرا کنید. برای به‌روزرسانی هم همین دستور را اجرا کنید.

Claude Desktop روی ویندوز (x64)، macOS و اوبونتو یا دبیان نصب می‌شود. روی سیستم‌های دیگر فقط Claude Code نصب می‌شود.

### نصب فقط یکی از آن‌ها

مقدار `KODER_SETUP` را `cli` یا `desktop` بگذارید:

```sh
curl -fsSL {{site}}/claude-code.sh | KODER_SETUP=cli bash
```

```powershell
$env:KODER_SETUP = 'cli'; irm {{site}}/claude-code.ps1 | iex
```

### برگرداندن تنظیمات Claude Desktop

```sh
curl -fsSL {{site}}/claude-code.sh | KODER_SETUP=undo bash
```

```powershell
$env:KODER_SETUP = 'undo'; irm {{site}}/claude-code.ps1 | iex
```

خود برنامه نصب می‌ماند. کلید **Claude Desktop** سی روز اعتبار دارد و خروج از برنامه آن را لغو می‌کند.

### راه‌اندازی دستی

اگر Claude Code و [CLI پلتفرم](cli) را از قبل نصب کرده‌اید، با حساب ادمین سازمان وارد شوید و یک کلید بسازید:

```sh
{{cli}} login --url {{app}}
{{cli}} keys create laptop --model-access --claude-code --role viewer --url {{app}}
```

در Claude Desktop، **Help ← Troubleshooting ← Enable Developer Mode** را انتخاب کنید. سپس **Developer ← Configure Third-Party Inference…** و **Gateway** را باز کنید، نشانی پایهٔ درگاه را `{{api}}` و نوع اعتبار را **Interactive sign-in** بگذارید. برای کلید ثابت، [ورود برنامه‌ها](sign-in#claude-desktop) را ببینید.

## نشانی درگاه

Claude Code همه درخواست‌ها را به یک نشانی، یعنی `ANTHROPIC_BASE_URL`، می‌فرستد. در ایران این نشانی باید نشانی درگاه CloudAgent باشد:

```
{{gateway}}
```

برای ارسال درخواست‌های بزرگ از ایران، از همین نشانی درگاه استفاده کنید.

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

اگر نشانی دیگری دیدید، این خط را در بخش `env` فایل تنظیمات تغییر دهید.

```json
"ANTHROPIC_BASE_URL": "{{gateway}}"
```

کلید شما همان می‌ماند. سپس Claude Code را ببندید و دوباره باز کنید. در Claude Desktop همین نشانی را در فیلد gateway base URL وارد کنید و Apply Changes و Save & Restart را بزنید.

برای امتحان یک نشانی فقط در یک جلسه، بدون تغییر فایل:

```sh
ANTHROPIC_BASE_URL={{gateway}} claude
```

اگر در فایل نمایه شل (`~/.zshrc`، `~/.bashrc` و مانند آن) خطی با `ANTHROPIC_BASE_URL`، `ANTHROPIC_AUTH_TOKEN` یا `ANTHROPIC_API_KEY` دارید، آن را حذف کنید؛ این خطوط بر فایل تنظیمات مقدم هستند.

## استفاده

- **مدل‌ها:** با دستور `/model` در Claude Code. مدل‌هایی که اشتراک شما شامل آن‌ها می‌شود در صفحه تعرفه‌ها آمده است؛ اگر مدلی در اشتراک شما نباشد، درخواست رد می‌شود و راه‌حل اعلام می‌شود.
- **مصرف:** خط زیر کادر ورودی نشان می‌دهد این کلید تا الان چقدر مصرف کرده است.
- **تمام شدن اعتبار:** ارتقا به اشتراک بالاتر یا شارژ کیف پول به شما پیشنهاد می‌شود.

## رفع مشکل

| چه می‌بینید | چه کنید |
|---|---|
| «No response from the gateway» یا پاسخی که هیچ‌وقت نمی‌رسد | [نشانی درگاه](#بررسی-نشانی) را بررسی کنید؛ در ایران باید همان نشانی درگاه بالا باشد. |
| در ورود، «code expired» | کد ورود ده دقیقه اعتبار دارد؛ دوباره وارد شوید و صفحه‌ای را که در مرورگر باز می‌شود تأیید کنید. ورود به سازمان به VPN نیاز ندارد. |
| دانلود قطع شد یا کامل نشد | همان دستور را دوباره اجرا کنید؛ دانلود از همان‌جا ادامه پیدا می‌کند. اگر در ایران دانلود Node.js یا یک بستهٔ npm باز هم کامل نشد، VPN را روشن کنید و دوباره اجرا کنید. |
| Claude Desktop در لینوکس می‌گوید keyring نصب نیست یا قفل است | یک بار از حساب کامپیوتر خارج و دوباره وارد شوید، سپس Claude را باز کنید. |
| خطای `402` در حالت سریع | کیف پول را شارژ کنید یا به سرعت عادی برگردید. |
| خطای `402` در سرعت عادی یا «move up to a bigger plan» | اعتبار اشتراک شما تمام شده یا مدل در اشتراک شما نیست؛ اشتراک را ارتقا دهید یا کیف پول را شارژ کنید. |
| خطای `401` | کلید باطل یا جایگزین شده است. با دستور راه‌اندازی کلید تازه‌ای بسازید. |
| هر مشکل دیگر | دستور `{{cli}} doctor` را اجرا کنید؛ مسیر ارتباط از همین کامپیوتر را بررسی می‌کند و علت و راه‌حل را می‌گوید. |

پس از ساخت کلید جایگزین، کلید قبلی تا پایان اعتبار یا لغو آن در صفحهٔ کلیدهای API پنل فعال می‌ماند.
