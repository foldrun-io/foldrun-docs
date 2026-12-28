# چهار وظیفه {#the-four-jobs}

اجرای ایجنت‌ها چهار وظیفه است، و هر تنظیمی که آن‌ها را کنترل می‌کند یکی از این‌ها را انجام می‌دهد:

| وظیفه | چه چیزی را تعیین می‌کند |
|---|---|
| **حاکمیت (Governance)** | چه کسی پاسخگوی آن است، و چه مقدار می‌تواند هزینه کند، چه تصمیمی بگیرد و چه چیزی منتشر کند |
| **محافظ (Guardrail)** | به چه چیزهایی می‌تواند دسترسی داشته باشد و چه چیزی را فراخواند، و چه چیزی آن را در میانه اجرا متوقف می‌کند |
| **مشاهده‌پذیری (Observability)** | چه چیزی ثبت می‌شود، و به چه کسی اطلاع داده می‌شود |
| **ارزیابی (Evaluation)** | کار آن چگونه سنجیده می‌شود |

این‌ها همان تنظیماتی هستند که CloudAgent همیشه داشته است. می‌توانید هر کدام را
مانند قبل در بالای فایل بنویسید، یا آن‌ها را زیر وظیفه‌ای که انجام می‌دهند گروه‌بندی کنید:

```yaml
---
name: blog-desk
governance:
  owner: ops@acme.io
  budget: 60/month
  deploy_block: secrets
guardrail:
  limits: {calls: 300, repeat: 5}
  network: trusted
observability:
  notify: {email: ops@acme.io, events: [failed]}
  alerts: {failure_rate: 30%, new_host: true}
evaluation:
  judge: {model: haiku}
---
```

دقیقاً مانند `owner:`، `budget:`، `limits:` و بقیه که در بالای فایل نوشته شده باشند
خوانده می‌شود. هر دو روش کار می‌کند و می‌توان هر دو را در یک فایل ترکیب کرد.

## هر فیلد به کدام وظیفه تعلق دارد {#which-field-belongs-to-which-job}

| فایل | `governance:` | `guardrail:` | `observability:` | `evaluation:` |
|---|---|---|---|---|
| `AGENTS.md` | `owner`، `budget`، `priority`، `concurrency`، `compute`، `deploy_block` | `limits`، `network`، `network_enforce`، `hooks` | `alerts`، `telemetry`، `notify`، `capture` | `judge` |
| یک ایجنت | `owner`، `budget` | `limits`، `network`، `hooks`، `disallowedTools`، `permissionMode`، `secrets`، `sandbox`، `compute` | - | - |
| یک فلو | `owner`، `approvers`، `approve_within`، `budget`، `priority` | `throttle`، `debounce`، `overlap`، `disable_after`، `live` | `issues`، `sla` | - |

فیلدی که هیچ‌یک از این چهار کار را انجام نمی‌دهد، مانند `name`، `model`، `tools`،
`trigger` یا `schedule`، در بالای فایل نوشته می‌شود. قاعده‌های خط فلو،
مانند `verify:` و `limits:` زیر یک ایجنت، همان‌جایی که هستند می‌مانند.

## قواعد {#the-rules}

- **یک جا، نه هر دو.** فیلدی که هم در بالای فایل *و* هم درون بلوک خودش نوشته شده باشد
  پذیرفته نمی‌شود: `cloudagent check` و استقرار با
  [`config/conflict`](checks#config-conflict) متوقف می‌شوند تا یکی حذف شود.
- **بلوک درست.** تنظیمی که درون بلوک وظیفه دیگری باشد خوانده نمی‌شود
  (یک محافظ زیر `governance:` از هیچ چیز محافظت نمی‌کرد)، بنابراین بررسی آن را رد می‌کند
  و می‌گوید به کدام بلوک تعلق دارد
  ([`config/misplaced`](checks#config-misplaced)).
- **ویرایش شکل را حفظ می‌کند.** Settings، CLI و بوم فلو هر
  فیلد را همان‌جا که نوشته شده ویرایش می‌کنند، درون بلوکش یا در بالای فایل، و فیلد جدید را
  در بالای فایل اضافه می‌کنند. بلوکی که در یک خط نوشته شده (`guardrail: {network: [a.com]}`)
  برای شما بازنویسی نمی‌شود: ویرایش رد می‌شود (`409`) و از شما می‌خواهد بلوک را
  با یک کلید در هر خط بنویسید.
- **فقط سه فایل تنظیمات.** بلوک‌ها در `agent.md` یک ایجنت،
  یک فلو و `AGENTS.md` خوانده می‌شوند. در دانش، حافظه، مهارت‌ها و هر
  سند دیگری، `governance:` و بقیه کلمات خود آن سند هستند
  و همان‌طور که نوشته شده‌اند باقی می‌مانند.
- **ترتیب ارث‌بری تغییر نکرده است.** `AGENTS.md` سازمان، سپس
  فایل پروژه، سپس ایجنت، سپس خط فلوی آن: یک بلوک در یک سطح و یک کلید ساده
  در سطح دیگر دقیقاً مانند دو کلید ساده با هم ترکیب می‌شوند.

## `judge:`: پیش‌فرض ارزیابی {#judge--the-evaluation-default}

`judge: {model, effort}` در `AGENTS.md` مدل، و میزان فکر کردن آن،
برای همه ارزیاب‌های پروژه است: بررسی‌های `judge:` هر ارزیابی و
هر `verify: judge:` روی خط‌های فلو. ارزیابی‌ای که `model:` خودش را تعیین کند آن را
نگه می‌دارد. اگر تنظیم نشود، ارزیاب‌ها روی سطح سریع اجرا می‌شوند. فیلد به فیلد، مقدار پروژه برنده است:
پروژه‌ای که فقط `effort` را تنظیم کند، `model` سازمان را نگه می‌دارد.

## هر وظیفه کجا نمایش داده می‌شود {#where-each-job-shows}

| وظیفه | در داشبورد | در CLI |
|---|---|---|
| حاکمیت | Settings → Defaults & policies → Governance: مالک، بودجه، قواعد استقرار، توقف موقت، سازمان، API | `cloudagent jobs`، `cloudagent organization set governance.<field>` |
| محافظ | Settings → Defaults & policies → Guardrail: اعمال محدودیت شبکه؛ صفحه هر ایجنت | `cloudagent check --security`، `cloudagent agent network` |
| مشاهده‌پذیری | Settings → Defaults & policies → Observability: اعلان، هشدارها، telemetry؛ Observe، Issues | `cloudagent issues`، `cloudagent organization telemetry` |
| ارزیابی | Settings → Defaults & policies → Evaluation: ارزیاب؛ صفحه Evals | `cloudagent eval --to <project>` |

`cloudagent jobs` هر چهار وظیفه را چاپ می‌کند؛ با `--to <project>`، مقدار هر فیلد
در آن پروژه، مقدار سازمان، و نحوه ترکیب این دو را نشان می‌دهد. همه آن‌ها صرفاً
جایگزین یکدیگر نمی‌شوند: `network_enforce` وقتی هر کدام آن را روشن کند روشن است، `budget` یک پروژه
و سازمان هر دو اعمال می‌شوند، `hooks` از هر دو اجرا می‌شوند، `network`
سطح خود را از نزدیک‌ترین تنظیم و سایت‌هایش را از همه سطوح می‌گیرد، `limits` کلید به کلید ادغام می‌شوند، `judge`
فیلد به فیلد، و `priority` و `concurrency` فقط از سازمان
خوانده می‌شوند. برای بقیه (`owner`، `notify`، `alerts`، `telemetry` و موارد دیگر)
مقدار پروژه به‌طور کامل جایگزین مقدار سازمان می‌شود. فیلدهایی که CLI نمی‌تواند تنظیم کند (`limits`،
`network`، `hooks`، `capture`، …) در `AGENTS.md` نوشته می‌شوند.
