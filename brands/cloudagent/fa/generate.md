# ساخت فایل {#generate-files}

در بخش فضای ذخیره‌سازی، فایل را باز کنید، «ساخت فایل» را بزنید و قالب خروجی را انتخاب کنید. پس از تأیید قیمت، فایل جدید در ریشهٔ فضای ذخیره‌سازی پروژه قرار می‌گیرد. فایل دارای برچسب محرمانه را نمی‌توان منبع قرار داد.

```sh
cloudagent generate pdf brief.md --to studio --dry-run
cloudagent generate pdf brief.md --as report.pdf --to studio
cloudagent generate xlsx figures.json --template default --to studio
cloudagent generate zip brief.md figures.json --to studio
cloudagent generate png --from charts/chart.svg --as chart.png --to studio
```

## ورودی‌ها {#inputs}

با مجوز نوشتن پروژه به `POST /v1/projects/{project}/storage/generate` درخواست بفرستید. نام فایل جدید را بدون مسیر در `name` (پسوندِ جاافتاده خودکار اضافه می‌شود) و نوع آن را در `format` بنویسید. فقط یکی از `markdown`، `spec`، `files` یا مسیر فایل ذخیره‌شده در `path` را بدهید. فایل JSON خودِ مشخصات است و فایل HTML در `spec.html` می‌رود.

| قالب | ورودی |
|---|---|
| txt، md | متن در `markdown` یا `spec: {"text":"سلام"}` |
| json | هر مقدار JSON در `spec` |
| csv، xlsx | `spec: {"rows":[["کالا","تعداد"],["چای",3]]}`، حداکثر ۱۰ هزار ردیف و ۲۵۶ ستون. سطر اول اکسل ثابت می‌ماند. |
| docx، pdf | `markdown` یا `spec: {"text":"# گزارش\nسه سفارش"}` با عنوان، فهرست، جدول و متن پررنگ. برای PDF می‌توانید [ارائه](#decks) یا [صفحه](#pages) هم بدهید. |
| pptx | یک [ارائه](#decks) یا متن: هر اسلاید با عنوان `# ` یا `## ` یا پس از یک خط `---` شروع می‌شود. |
| svg، png | `spec: {"svg":"<svg width='120' height='80'>…</svg>"}`، شکل و متن ثابت، عرض و ارتفاع صحیح تا ۲۰۴۸ و بدون پیوند یا اسکریپت. برای PNG می‌توانید `markdown` (صفحهٔ اول)، [ارائه](#decks) (همهٔ اسلایدها در یک تصویر) یا [صفحه](#pages) هم بدهید. |
| zip | `files: [{"name":"a.txt","base64":"SGk="}]`، حداکثر ۱۰۰ نام یکتا بدون مسیر. |

قالب Word و Excel همان `default` است. سقف درخواست ۴ و خروجی ۳۲ مِبی‌بایت و زمان ساخت ۲۰ ثانیه است. برای دریافت قیمت بدون ساخت فایل، `quote: true` یا در خط فرمان `--dry-run` بگذارید. سپس `quote` را بردارید و مقدار `usd` را در `max_usd` بفرستید. پاسخ شامل `wrote`، `size` و `usd` است. بدون قیمت، سرویس خطای ۵۰۳ می‌دهد. نام تکراری یا افزایش قیمت خطای ۴۰۹ می‌دهد.

## ارائه {#decks}

از یک فایل مشخصات، پاورپوینت قابل ویرایش، PDF با یک صفحه برای هر اسلاید یا یک تصویر PNG از همهٔ اسلایدها ساخته می‌شود.

```json
{
  "accent": "#0F766E",
  "footer": "قهوه نیکا",
  "slides": [
    {"layout": "title", "title": "شعبهٔ دوم را اردیبهشت باز کنیم", "subtitle": "برنامه برای شرکا"},
    {"layout": "chart", "title": "نیمی از مشتری‌ها آخر هفته می‌آیند",
     "chart": {"type": "column", "labels": ["پنجشنبه", "جمعه", "شنبه"], "series": [{"name": "مشتری", "values": [310, 280, 120]}]}},
    {"layout": "closing", "title": "تا ۱۰ اسفند جواب لازم داریم"}
  ]
}
```

| چیدمان | فیلدها |
|---|---|
| `title`، `section`، `closing` | `title`، `subtitle`، `body` |
| `content` | `title`، `body` (هر خط یک سطر، `- ` برای فهرست)، `image` |
| `columns` | `title` و ۲ یا ۳ ستون `{title, body}` در `columns` |
| `numbers` | `title` و ۱ تا ۴ عدد `{value, label}` در `numbers` |
| `table` | `title` و `rows`، حداکثر ۱۵ ردیف و ۸ ستون؛ ردیف اول سرستون است |
| `chart` | `title` و `chart` با نوع `bar`، `column`، `line`، `pie` یا `doughnut` |
| `quote` | `title`، `quote`، `by` |
| `image` | `title`، `image`، `caption` |

یادداشت سخنران هر اسلاید در `notes` می‌آید. تصویر را به‌صورت `{"base64": "…", "alt": "…"}` بدهید. جهت ارائه از زبان متن فهمیده می‌شود. حداکثر ۸۰ اسلاید.

ظاهر را با `template` انتخاب کنید: `default`، `dark`، `editorial` یا `bold`.

## صفحه {#pages}

یک صفحهٔ HTML را می‌توانید همان‌طور که مرورگر نشان می‌دهد به PNG یا PDF تبدیل کنید: `spec: {"html": "…", "width": 1080, "height": 1350}`. مقدار `artboard` شناسهٔ بخشی است که باید کشیده شود.

همه‌چیز باید داخل خود صفحه باشد: تصویرها با نشانی `data:` و سبک‌ها در `<style>`. اسکریپت و نشانی اینترنتی پذیرفته نمی‌شود. قلم‌های فارسی: Vazirmatn، Lalezar و Markazi Text.

## فایل روی رایانهٔ خودتان {#files-on-your-computer}

با `--here` فایل بدون پروژه ساخته و کنار فایل منبع ذخیره می‌شود. هزینه از اعتبار شما کم می‌شود.

```sh
cloudagent generate pptx deck.json --here --template editorial
cloudagent generate png poster.html#front --here --as poster.png
```

این فرمان فقط در همان پوشه می‌خواند و ذخیره می‌کند. تصویرها و قلم‌هایی که در همان پوشه‌اند همراه فایل فرستاده می‌شوند. فایل موجود عوض نمی‌شود، مگر با `--replace`. با `--dry-run` قیمت را ببینید.

در Claude Code فرمان‌های `/slides`، `/design` و `/whiteboard` همهٔ این کار را برایتان انجام می‌دهند. در Claude Desktop، `/design` را بنویسید و `cloudagent:design-page` را انتخاب کنید.

برنامهٔ شما هم می‌تواند با کلید API به `POST /v1/generate` درخواست بفرستد:

```json
{"input": {"format": "pptx", "name": "deck.pptx", "template": "dark", "spec": {"slides": []}}, "options": {"max_usd": 0.05}}
```

فایل در `result.base64` برمی‌گردد. درخواست ردشده هزینه‌ای ندارد. هر سازمان در دقیقه حداکثر ۲۰ فایل و هم‌زمان ۳ فایل می‌سازد. فایل بزرگ‌تر از ۱۲ مگابایت پذیرفته نمی‌شود.

اولین فایل پس از مدتی بی‌کاری ممکن است بیش از یک دقیقه طول بکشد. بدون هدر `Foldrun-Keepalive: json` پاسخ `503` همراه `Retry-After` می‌گیرید و هزینه‌ای کم نمی‌شود؛ دوباره بفرستید. با این هدر پاسخ همیشه `200` است، پس وجود `error` را در بدنه بررسی کنید.

## ایجنت‌ها و جریان‌ها {#agents-and-flows}

```yaml
tools: [generate]
limits: {generate.pptx: 10, generate.pdf: 3}
```

در اجرای ابری، ایجنت نام و نوع فایل و ورودی را به `generate` می‌دهد و نتیجه را در `project/storage/<name>` می‌بیند. برای Messages از [file_generate](api-usage#generate-output-files) استفاده کنید.
