# ساخت فایل {#generate-files}

در بخش فضای ذخیره‌سازی، فایل را باز کنید، «ساخت فایل» را بزنید و قالب خروجی را انتخاب کنید. پس از تأیید قیمت، فایل جدید در ریشهٔ فضای ذخیره‌سازی پروژه قرار می‌گیرد. فایل دارای برچسب محرمانه را نمی‌توان منبع قرار داد.

```sh
koder generate pdf brief.md --to studio --dry-run
koder generate pdf brief.md --as report.pdf --to studio
koder generate xlsx figures.json --template default --to studio
koder generate zip brief.md figures.json --to studio
koder generate png --from charts/chart.svg --as chart.png --to studio
```

## ورودی‌ها {#inputs}

با مجوز نوشتن پروژه به `POST /v1/projects/{project}/storage/generate` درخواست بفرستید. نام فایل جدید را با پسوند و بدون مسیر در `name` و نوع آن را در `format` بنویسید. فقط یکی از `markdown`، `spec`، `files` یا مسیر فایل ذخیره‌شده در `path` را بدهید. فایل JSON خودِ مشخصات است.

| قالب | ورودی |
|---|---|
| txt، md | متن در `markdown` یا `spec: {"text":"سلام"}` |
| json | هر مقدار JSON در `spec` |
| csv، xlsx | `spec: {"rows":[["کالا","تعداد"],["چای",3]]}`، حداکثر ۱۰ هزار ردیف و ۲۵۶ ستون. سطر اول اکسل ثابت می‌ماند. |
| docx، pdf | `markdown` یا `spec: {"text":"# گزارش\nسه سفارش"}`، خطی که با `# ` آغاز شود عنوان است. |
| pptx | `spec: {"slides":[{"title":"فروش","body":"سه سفارش"}]}` یا متن با جداکنندهٔ `---` در یک خط مستقل. خط اول عنوان است. حداکثر ۸۰ اسلاید، ۷۵ نویسه برای عنوان و ۵۰۰ نویسه برای متن. |
| svg، png | `spec: {"svg":"<svg width='120' height='80'><circle cx='40' cy='40' r='30'/></svg>"}`، شکل و متن ثابت، عرض و ارتفاع صحیح تا ۲۰۴۸ و بدون پیوند یا اسکریپت. برای PNG می‌توانید `markdown` هم بدهید تا صفحهٔ اول با وضوح ۱۴۴ نقطه در اینچ ساخته شود. |
| zip | `files: [{"name":"a.txt","base64":"SGk="}]`، حداکثر ۱۰۰ نام یکتا بدون مسیر. |

قالب آفیس `default` است. سقف درخواست ۴ و خروجی ۳۲ مِبی‌بایت و زمان ساخت ۲۰ ثانیه است. برای دریافت قیمت بدون ساخت فایل، `quote: true` یا در خط فرمان `--dry-run` بگذارید. سپس `quote` را بردارید و مقدار `usd` را در `max_usd` بفرستید. پاسخ شامل `wrote`، `size` و `usd` است. بدون قیمت، سرویس خطای ۵۰۳ می‌دهد. نام تکراری یا افزایش قیمت خطای ۴۰۹ می‌دهد.

## ایجنت‌ها و جریان‌ها {#agents-and-flows}

```yaml
tools: [generate]
limits: {generate.pptx: 10, generate.pdf: 3}
```

در اجرای ابری، ایجنت نام و نوع فایل و ورودی را به `generate` می‌دهد و نتیجه را در `project/storage/<name>` می‌بیند. برای Messages از [file_generate](api-usage#generate-output-files) استفاده کنید.
