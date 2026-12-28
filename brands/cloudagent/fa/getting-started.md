# شروع کار {#getting-started}

یک ایجنت یک پوشه است. یک فلو فهرستی شماره‌دار از ایجنت‌هاست. هیچ چیزی برای build وجود ندارد (خود
فایل‌ها برنامه هستند)، بنابراین چرخه کار این است: ویرایش، بررسی، اجرا، استقرار.

## نصب و ساخت چیزی که اجرا می‌شود {#install-and-make-something-that-runs}

```sh
curl -fsSL https://cloudagent.ir/install.sh | sh
export ANTHROPIC_API_KEY=sk-ant-...     # an API key from console.anthropic.com
# or: export CLAUDE_CODE_OAUTH_TOKEN=...  from `claude setup-token` (see the CLI reference)

cloudagent init my-organization
cd my-organization
cloudagent check                              # free: no model is called
cloudagent run publish --task "write about rain"
```

`init` یک **پوشه سازمان** با یک پروژه در آن می‌سازد، و آن
پروژه از همین ابتدا کار می‌کند: دو ایجنت، یک فلو که نامشان را می‌آورد، یک ارزیابی، و
دانشی که بین آن‌ها مشترک است. `check` همه این‌ها را بدون اتصال به اینترنت اعتبارسنجی می‌کند؛
آن را پس از ویرایش‌ها اجرا کنید، همان‌طور که typecheck را اجرا می‌کنید. ارزان‌ترین
بازخورد در سیستم است و فلوی خراب را پیش از آنکه یک زمان‌بندی آن را ساعت ۳ بامداد اجرا کند
پیدا می‌کند، نه پس از آن.

## آنچه همین الان ساختید {#what-you-just-made}

```
my-organization/
  AGENTS.md                    context every project here inherits
  library/                     tools and skills shared by all of them
  projects/
    main/
      AGENTS.md                context every agent in THIS project sees
      agents/researcher/agent.md  one role: persona, model, tools
      agents/writer/agent.md
      flows/publish.md         the agents to call, in order
      knowledge/               what you tell the agents
      memory/                  what they worked out — they write here
      evals/                   tests for agents
      CLAUDE.md                conventions, for your editor
```

این همان ساختاری است که پلتفرم نگه می‌دارد، پس پوشه‌ای که ویرایش می‌کنید همان پوشه‌ای است که
اجرا می‌شود. `--project <name>` نام نخستین پروژه را تعیین می‌کند (پیش‌فرض `main`) و
`cloudagent new <name>` پروژه دیگری اضافه می‌کند. `cloudagent init --flat` به‌جای آن ساختار قدیمی‌تر
تک‌پوشه‌ای را می‌سازد، و همه دستورها همچنان آن را می‌خوانند.

`CLAUDE.md` تنها فایلی است که CloudAgent هرگز نمی‌خواند. آن‌جاست تا Claude Code و
ابزارهای مشابه ساختار را بدانند و مجبور به حدس زدن نباشند.

## نوشتن یک ایجنت {#writing-an-agent}

ابتدا frontmatter، سپس متن. **متن همان پرامپت سیستمی است**، پس آن را طوری بنویسید که
یک مدل بخواند: نقش برای چیست، چه کارهایی نباید بکند، و کار خوب چه
شکلی دارد.

```markdown
---
name: researcher
description: Finds and summarises sources.
model: sonnet
tools: [web, write]
---

You research a topic and report what you found. Prefer primary sources.
Say when you could not find something rather than inferring it.
```

فقط `name` و متن الزامی هستند. هر فیلد دیگری دامنه دسترسی ایجنت را
گسترده‌تر یا محدودتر می‌کند، و پیش‌فرض محدود است.

فیلدی که نام فایل‌ها را می‌آورد (`tools:`، `skills:`، `agents:`) همان
`[[link]]` متن را می‌پذیرد، یا یک نام ساده؛ هر دو یک معنا دارند. وقتی لینک می‌دهید
از شکل بلوکی استفاده کنید:

```yaml
tools:
  - read              # a built-in group
  - [[site_repo]]     # your own tools/site_repo.md
```

## اگر از Claude Code استفاده می‌کنید {#if-you-use-claude-code}

یک زیرایجنت در `.claude/agents/<name>.md` **به‌عنوان یک ایجنت CloudAgent مستقر می‌شود**؛ بدون
تبدیل و بدون قالب دوم. آن را همان‌طور که Claude Code به شما یاد داده بنویسید تا
به یک نقش روی پلتفرم تبدیل شود.

## اجرا در جایی غیر از لپ‌تاپ شما {#running-it-somewhere-that-is-not-your-laptop}

```sh
cloudagent login                              # approve it in the browser, once
cloudagent deploy                             # pushes this project
cloudagent invoke publish --to main --wait    # runs it there (main: the project init made — the name deploy printed)
```

`cloudagent login` شما را وارد پلتفرم میزبانی‌شده می‌کند و `cloudagent login --url
https://your-server` وارد سرور خودتان. در CI به‌جای آن `CLOUDAGENT_URL` و
`CLOUDAGENT_TOKEN` (از صفحه کلیدهای API) را تنظیم کنید؛ [استقرار](/deploying/) را ببینید.

یک استقرار پیش از فعال شدن هر بخشی از آن بررسی می‌شود، و تا وقتی اجرایی در
جریان است رد می‌شود؛ جابه‌جا کردن فایل‌ها زیر پای یک فلوی در حال اجرا یعنی ایجنت گروه ۳ فایل‌هایی را بخواند که
ایجنت گروه ۱ هرگز ندیده است. وقتی واقعاً همین را بخواهید، `--force` این محدودیت را نادیده می‌گیرد.

استقرار هرگز به `runs/`، `state/`، `secrets.json` یا حافظه‌ای که یک ایجنت نوشته
و push شما به آن اشاره نمی‌کند دست نمی‌زند. این‌ها متعلق به پلتفرم هستند، نه git:
استقراری که آموخته‌های یک ایجنت را برگرداند، هر اجرا را کمی
کم‌هوش‌تر می‌کرد.

## سکرت‌ها {#secrets}

```sh
cloudagent secrets set STRIPE_KEY            # prompted, never echoed, never in a file
```

ایجنت‌ها نام آن‌ها را در `secrets:` می‌آورند و مقدار را هنگام اجرا دریافت می‌کنند. سکرت‌ها هرگز
در پروژه نوشته نمی‌شوند، پس commit کردن یک پروژه همیشه بی‌خطر است.

## چک‌لیست در داشبورد {#the-checklist-on-the-dashboard}

نخستین بار که سازمانی را باز می‌کنید که هنوز چیزی در آن ساخته نشده، داشبورد
می‌پرسد **چه کاری برایتان انجام شود؟** (`/dashboard/welcome`). یک کار آماده مانند
[خبر در تلگرام](news-to-telegram) را بردارید، یا آنچه می‌خواهید را به زبان خودتان
بنویسید: اگر پروژه‌ای نباشد دستیار یکی می‌سازد و کار را همراه شما پیش می‌برد. صفحه
اصلی خالی هم همین را می‌پرسد. اگر اعتبار نداشته باشید، پیش از پر کردن هر چیزی همان‌جا
گفته می‌شود.

**برای برنامه‌نویس‌ها** در همان صفحه **فلوی خوش‌آمدگویی** را باز می‌کند: کلید مدل خود را اضافه کنید
(روی پلتفرم میزبانی‌شده‌ای که سازمان کلید خودش را می‌آورد، تا وقتی کلیدی نداشته باشد هر اجرا
رد می‌شود)، انتخاب کنید با چه چیزی شروع کنید (پایپ‌لاین نمونه، یک
پروژه خالی، یک فایل .zip واردشده، CLI، یا اتصال اپ هوش مصنوعی خود از طریق
MCP)، سپس آن را یک بار اجرا کنید و کار هر ایجنت را زنده تماشا کنید؛ در پایان به صفحه اجرا می‌رسید یا،
اگر متوقف شود، به علت آن و Doctor. از هر صفحه می‌توان گذشت، و
فلو از هر جایی که سازمان واقعاً در آن قرار دارد ادامه می‌یابد، به هر روشی که کار را انجام داده باشید.

پس از آن، صفحه اصلی یک کارت **Getting started** نشان می‌دهد: کلید مدل خود را
اضافه کنید، یک پروژه بسازید، یک ایجنت بنویسید یا مستقر کنید، یک فلو اجرا کنید، یک اجرا را
تا پایان برسانید، یک سکرت اضافه کنید، برای یک فلو زمان‌بندی یا وب‌هوک تعیین کنید، یک اعضای سازمان را
دعوت کنید، صورت‌حساب را راه‌اندازی کنید (اگر اشتراک آن را بخواهد) و CLI را نصب کنید؛
به شکل «۴ از ۸»، با مورد بعدی باز و لینکی به جایی که باید انجامش دهید، و
**Resume setup** برای بازگشت به فلوی خوش‌آمدگویی. هر مورد از وضعیت واقعی
سازمان تشخیص داده می‌شود (اجرایی در سوابق، سکرتی در خزانه، کلیدی که برای
CLI ساخته شده)، پس به هر روشی که کار را انجام داده باشید خودبه‌خود تیک می‌خورد؛ چیزی برای
علامت زدن نیست. تا وقتی سازمانی کلید مدل نداشته باشد، هر صفحه داشبورد
نواری با همین پیام نشان می‌دهد، با لینکی به Settings → Models
(`cloudagent organization model set anthropic --key …`، یا روی پلتفرم خود CloudAgent
`cloudagent organization model use foldrun --provider anthropic` برای اجرا روی مدل‌های
CloudAgent، که هزینه‌شان به‌صورت اعتبار محاسبه می‌شود). منوی **…** هر مورد آن مورد را برای شما پنهان می‌کند؛
منوی کارت کل کارت را پنهان می‌کند، و خط پایین صفحه آن را
برمی‌گرداند. وقتی همه موارد انجام شوند، کارت خودبه‌خود ناپدید می‌شود.

صفحه نمای کلی هر پروژه یک **Project checklist** دارد از آنچه یک میز کار
پیش از آنکه بتوان آن را به حال خود رها کرد نیاز دارد: فلویی که تا پایان اجرا شده، یک
زمان‌بندی یا وب‌هوک، یک مالک، یک ارزیابی، و `notify:` تا وقتی اجرایی شکست بخورد به کسی
خبر داده شود. هر کدام از خود پروژه تیک می‌خورد (مالک و
`notify:` وقتی AGENTS.md سازمان آن‌ها را تنظیم کند سازمان می‌شوند)، و هر کدام لینکی است به
جایی که انجام می‌شود. یک مورد، یا کل کارت، را برای خودتان پنهان کنید.

```sh
cloudagent onboarding                         # the same checklist, in the terminal
cloudagent onboarding --to main               # and that project's checklist
```

API آن `GET /v1/me/onboarding` است (`?project=` برای چک‌لیست)؛
پنهان کردن یک تنظیم شخصی است، پس از داشبورد انجام می‌شود، نه با
کلید.

## قدم‌های بعدی {#where-to-go-next}

- **دستور زبان**: هر فیلدی که یک ایجنت یا فلو می‌تواند داشته باشد: Help
- **API**: کار با یک پروژه مستقرشده از طریق HTTP: مرجع API
- **CLI**: همه دستورها و فلگ‌ها: مرجع CLI
