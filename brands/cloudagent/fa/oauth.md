---
title: پشتیبانی از OAuth
description: "همه انواع OAuth و کاری که CloudAgent با هر کدام می‌کند: وقتی یک ایجنت به یک ارائه‌دهنده وصل می‌شود، و وقتی یک برنامه هوش مصنوعی وارد پلتفرم می‌شود."
---

# پشتیبانی از OAuth {#oauth-support}

CloudAgent در دو نقش با OAuth سروکار دارد:

- **به عنوان کلاینت.** یک ایجنت به Google، Slack، Notion یا یک بانک وصل
  می‌شود. شما حساب را یک بار وصل می‌کنید ([حساب‌های متصل](secrets#connected-accounts))
  و CloudAgent توکن را نگه می‌دارد و آن را تازه می‌کند.
- **به عنوان سرور احراز مجوز.** یک برنامه هوش مصنوعی مانند claude.ai وارد
  نقطه پایانی MCP در CloudAgent ([MCP](mcp)) می‌شود و CloudAgent توکن را صادر
  می‌کند.

هر ردیفی که *پشتیبانی می‌شود* دارد، با تست‌هایی اثبات شده که روی یک سرور
احراز مجوز واقعی (Keycloak) و روی پاسخ‌های ضبط‌شده ارائه‌دهندگان اجرا می‌شوند.

## وقتی یک ایجنت به یک ارائه‌دهنده وصل می‌شود {#when-an-agent-connects-to-a-provider}

| چه چیزی | مشخصه | وضعیت | چگونه، یا چرا نه |
|---|---|---|---|
| Authorization code همراه با PKCE (S256) | RFC 6749 §4.1, RFC 7636 | پشتیبانی می‌شود | تنظیمات ← سکرت‌ها ← اتصال‌ها یا `koder connect`. PKCE برای هر اتصالی روشن است. |
| تازه‌سازی، و چرخش refresh token | RFC 6749 §6, RFC 9700 §2.2.2 | پشتیبانی می‌شود | پیش از هر استفاده تازه می‌شود؛ refresh token چرخش‌یافته جای توکن ذخیره‌شده را می‌گیرد. |
| Client credentials (ماشین به ماشین) | RFC 6749 §4.4 | پشتیبانی می‌شود | اتصال «OAuth: client credentials»، یا `koder secrets set NAME --kind m2m`. |
| Client secret در بدنه فرم | RFC 6749 §2.3.1 | پشتیبانی می‌شود | حالت پیش‌فرض (`token_auth: client_secret_post`). |
| Client secret به صورت HTTP Basic | RFC 6749 §2.3.1 | پشتیبانی می‌شود | `token_auth: client_secret_basic`، یا `--token-auth basic`. Notion، Spotify، Reddit و Zoom به آن نیاز دارند. |
| برنامه عمومی (بدون secret)، فقط PKCE | RFC 9700 §2.1.1 | پشتیبانی می‌شود | client secret را خالی بگذارید. |
| کشف metadata از یک issuer | RFC 8414, OpenID Connect Discovery | پشتیبانی می‌شود | دکمه Discover در فیلد Issuer، یا `--issuer`. |
| Issuer در پاسخ authorization (دفاع در برابر mix-up) | RFC 9207 | پشتیبانی می‌شود | وقتی issuer داده شده باشد، `iss` برگشتی باید همان باشد. |
| لغو مجوز هنگام پایان یک اتصال | RFC 7009 | پشتیبانی می‌شود | پاک کردن یک اتصال، یا وصل کردن دوباره آن با برنامه‌ای دیگر، مجوز قبلی را لغو می‌کند. |
| Pushed authorization requests | RFC 9126 | پشتیبانی می‌شود | هر وقت ارائه‌دهنده نقطه پایانی PAR داشته باشد استفاده می‌شود. |
| پاسخ‌های توکن همان‌طور که ارائه‌دهندگان می‌فرستند | RFC 6749 §5.1 | پشتیبانی می‌شود | JSON یا form-encoded، `expires_in` به صورت رشته، `authed_user` در Slack. |
| JWT bearer grant (حساب‌های سرویس) | RFC 7523 §2.1 | پشتیبانی می‌شود | اتصال حساب سرویس (`--kind service-account`). |
| Rich authorization requests | RFC 9396 | پشتیبانی می‌شود | `authorization_details` به عنوان یک پارامتر اضافه در authorize (یک مقدار JSON). |
| Client assertion امضاشده (private_key_jwt) | RFC 7523 §2.2 | پشتیبانی می‌شود | `token_auth: private_key_jwt` با کلیدی که خودتان وارد می‌کنید یا CloudAgent می‌سازد؛ یک گواهی، thumbprint مورد نیاز Entra را اضافه می‌کند. `--token-auth jwt`. |
| Device authorization | RFC 8628 | پشتیبانی می‌شود | با یک کد روی هر دستگاهی وصل شوید: فرم اتصال‌ها، یا `koder connect --device`. PKCE همراه با device grant فرستاده می‌شود. |
| Token exchange | RFC 8693 | پشتیبانی می‌شود | یک سکرت `token-exchange`: توکن زنده یک سکرت دیگر با توکنی محدودتر معاوضه و cache می‌شود. Cloud STS با نوع هویت بدون کلید پوشش داده می‌شود؛ هویت workload به عنوان subject هنوز نه. |
| توکن‌های محدود به فرستنده با DPoP | RFC 9449 | پشتیبانی می‌شود | `dpop: true` روی برنامه (`--dpop`): هر اتصال کلید خودش را دارد؛ پراکسی خروجی برای هر فراخوانی از طریق یک site binding یک proof امضا می‌کند؛ nonceها رعایت می‌شوند. |
| احراز هویت کلاینت با Mutual-TLS و توکن‌های وابسته | RFC 8705 | پشتیبانی می‌شود | `token_auth: tls_client_auth` همراه با گواهی و کلید؛ به token URL ارائه می‌شود و از طریق پراکسی خروجی، در فراخوانی‌هایی که توکن به آن‌ها وابسته است. |
| پیدا کردن روش ورود یک سرور MCP از روی URL آن | RFC 9728, MCP authorization | پشتیبانی می‌شود | اتصال‌ها ← سرور MCP، یا `koder connect NAME --mcp <url>`: `resource_metadata` در پاسخ 401، وگرنه مکان‌های well-known، اول مسیر (و query)؛ سندی که منبع دیگری را نام ببرد رد می‌شود، و سرور احراز مجوز باید PKCE S256 را فهرست کند و `iss` را بفرستد (RFC 9207). |
| CloudAgent خودش را نزد سرور ثبت می‌کند | RFC 7591, client ID metadata documents | پشتیبانی می‌شود | سند client ID metadata همین نصب (`/v1/oauth/client-metadata`) اگر سرور آن را بپذیرد، وگرنه ثبت پویا به عنوان کلاینت عمومی با callback همین نصب، وگرنه client idای که شما می‌دهید. |
| توکن‌ها برای یک منبع | RFC 8707 | پشتیبانی می‌شود | برنامه‌ای که برای یک سرور MCP ذخیره شده، `resource` را در authorize، token و هر درخواست تازه‌سازی می‌فرستد؛ اتصال به host سرور وابسته است، پس توکن هرگز وارد سندباکس نمی‌شود. |
| Client-initiated backchannel authentication | OpenID CIBA | لازم نیست | هیچ ارائه‌دهنده‌ای که ایجنت‌ها به آن نیاز دارند از آن استفاده نمی‌کند. |

## وقتی یک برنامه هوش مصنوعی وارد CloudAgent می‌شود (`/v1/mcp`) {#when-an-ai-app-signs-in-to-foldrun--v1-mcp}

| چه چیزی | مشخصه | وضعیت | چگونه، یا چرا نه |
|---|---|---|---|
| Authorization code همراه با PKCE (S256) | OAuth 2.1, MCP authorization | پشتیبانی می‌شود | روشی که claude.ai و دیگر برنامه‌های هوش مصنوعی با آن وارد /v1/mcp می‌شوند. |
| چرخش refresh، استفاده دوباره یعنی لغو | OAuth 2.1 §4.3.1 | پشتیبانی می‌شود | refresh tokenای که دو بار استفاده شود، اتصال را پایان می‌دهد. |
| Client secret (Basic یا بدنه)، یا برنامه عمومی | RFC 6749 §2.3.1 | پشتیبانی می‌شود | برنامه‌های ثبت‌شده `none`، `client_secret_post` یا `client_secret_basic` را انتخاب می‌کنند. |
| Metadata سرور احراز مجوز و منبع | RFC 8414, RFC 9728 | پشتیبانی می‌شود | `/.well-known/oauth-authorization-server` و `/.well-known/oauth-protected-resource`. |
| ثبت پویا و اسناد client metadata | RFC 7591, CIMD | پشتیبانی می‌شود | یک برنامه خودش را ثبت می‌کند، یا خودش را با یک URL از نوع https معرفی می‌کند. |
| Resource indicators | RFC 8707 | پشتیبانی می‌شود | دو منبع، یک سرور: /v1/mcp و REST API (/v1). هر توکن فقط منبعی را باز می‌کند که برایش صادر شده؛ در هر درخواست یک `resource`. |
| Issuer در پاسخ authorization | RFC 9207 | پشتیبانی می‌شود | هر پاسخ `iss` را دارد. |
| نقطه پایانی لغو مجوز | RFC 7009 | پشتیبانی می‌شود | `POST /v1/mcp/oauth/revoke`: یک برنامه اتصال خودش را پایان می‌دهد. |
| برنامه‌های OAuth برای REST API، با scope | OAuth 2.1, RFC 6749 §3.3, RFC 6750 §3.1 | پشتیبانی می‌شود | یک برنامه شخص ثالث /v1 را از طرف کسی که آن را تأیید کرده و با scopeهایی که او تیک زده فراخوانی می‌کند (`account:read`، `workspaces:read`، `runs:read`، `storage:read`، `workspaces:write`، `flows:run`، `storage:write`)، هرگز بالاتر از نقش او یا بیرون از پروژه‌هایش. توکن‌های `fapp_at_` / `fapp_rt_` در هر فراخوانی دوباره بررسی می‌شوند؛ Connected apps، یا `koder mcp connections <id>`، آن را بررسی می‌کند و پایان می‌دهد. |
| Client credentials برای کلاینت‌های ماشینی | RFC 6749 §4.4 | پشتیبانی می‌شود | یک ادمین یک کلاینت ماشینی را (Connected apps، یا `koder mcp clients add`) با یک نقش، پروژه‌ها و سطح دسترسی ثبت می‌کند؛ refresh token ندارد؛ قطع کردن آن، آن را `invalid_client` می‌کند. |
| Client assertion امضاشده (private_key_jwt) | RFC 7523 §2.2 | پشتیبانی می‌شود | برنامه‌هایی که `jwks` یا `jwks_uri` را ثبت می‌کنند با assertion وارد می‌شوند؛ هر `jti` فقط یک بار استفاده می‌شود. |

## عمداً رد می‌شوند {#refused-on-purpose}

این موارد رد می‌شوند و پیام خطا دلیلش را می‌گوید. هرگز بی‌صدا نادیده گرفته
نمی‌شوند.

| چه چیزی | مشخصه | وضعیت | چگونه، یا چرا نه |
|---|---|---|---|
| Implicit grant | RFC 9700 §2.1.2 | رد می‌شود | توکن‌ها در URL مرورگر نشت می‌کنند؛ OAuth 2.1 آن را حذف کرده است. |
| Resource owner password grant | RFC 9700 §2.4 | رد می‌شود | CloudAgent هرگز رمز عبور یک شخص برای سرویس دیگری را نگه نمی‌دارد. |
| PKCE `plain` | RFC 9700 §2.1.1 | رد می‌شود | فقط S256 پذیرفته می‌شود: اگر درخواست دیده شود، `plain` از هیچ چیزی محافظت نمی‌کند. |
| تطبیق redirect با wildcard یا پیشوند | RFC 9700 §4.1 | رد می‌شود | Redirect URIها دقیقاً تطبیق داده می‌شوند (پورت loopback می‌تواند فرق کند). |
