<div align="center">
  <img src="assets/images/logo.svg" alt="NOIR Café logo" width="92" />
  <h1>NOIR Café</h1>
  <h3>☕ سامانه هوشمند سفارش و مدیریت کافی‌شاپ</h3>
  <p>از انتخاب نوشیدنی تا آماده‌سازی سفارش؛ یک تجربه‌ی یکپارچه برای مشتری، صندوق‌دار، باریستا و مدیر کافه.</p>

  <p>
    <a href="https://github.com/mehrdadmb2/noir-cafe-management"><strong>📦 Repository</strong></a> ·
    <a href="https://mehrdadmb2.github.io/noir-cafe-management/"><strong>🌐 GitHub Pages</strong></a> ·
    <a href="https://noir-cafe-api.game-developer-mb.workers.dev"><strong>⚡ Worker API</strong></a>
  </p>
</div>

<div align="center">

[![Quality Checks](https://img.shields.io/github/actions/workflow/status/mehrdadmb2/noir-cafe-management/quality-checks.yml?branch=main&label=Quality%20Checks&logo=githubactions&style=for-the-badge)](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/quality-checks.yml)
[![API Monitor](https://img.shields.io/github/actions/workflow/status/mehrdadmb2/noir-cafe-management/api-monitor.yml?branch=main&label=API%20Monitor&logo=cloudflare&style=for-the-badge)](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/api-monitor.yml)
[![Pages Status](https://img.shields.io/website?url=https%3A%2F%2Fmehrdadmb2.github.io%2Fnoir-cafe-management%2F&label=GitHub%20Pages&logo=githubpages&style=for-the-badge)](https://mehrdadmb2.github.io/noir-cafe-management/)
[![Worker Status](https://img.shields.io/website?url=https%3A%2F%2Fnoir-cafe-api.game-developer-mb.workers.dev%2Fapi%2Fhealth&label=Worker%20API&logo=cloudflare&style=for-the-badge)](https://noir-cafe-api.game-developer-mb.workers.dev/api/health)

[![Stars](https://img.shields.io/github/stars/mehrdadmb2/noir-cafe-management?style=for-the-badge&logo=github&label=Stars)](https://github.com/mehrdadmb2/noir-cafe-management/stargazers)
[![Forks](https://img.shields.io/github/forks/mehrdadmb2/noir-cafe-management?style=for-the-badge&logo=github&label=Forks)](https://github.com/mehrdadmb2/noir-cafe-management/forks)
[![Issues](https://img.shields.io/github/issues/mehrdadmb2/noir-cafe-management?style=for-the-badge&logo=github&label=Issues)](https://github.com/mehrdadmb2/noir-cafe-management/issues)
[![Last Commit](https://img.shields.io/github/last-commit/mehrdadmb2/noir-cafe-management?style=for-the-badge&logo=git&label=Last%20Commit)](https://github.com/mehrdadmb2/noir-cafe-management/commits/main)
[![License](https://img.shields.io/github/license/mehrdadmb2/noir-cafe-management?style=for-the-badge)](LICENSE)
[![Top Language](https://img.shields.io/github/languages/top/mehrdadmb2/noir-cafe-management?style=for-the-badge&logo=javascript)](https://github.com/mehrdadmb2/noir-cafe-management)

</div>

> [!NOTE]
> این پروژه برای تمرین و ارائه‌ی دانشگاهی درس **مهندسی نرم‌افزار ۲** ساخته شده است. پرداخت آنلاین صرفاً شبیه‌سازی است و هیچ تراکنش بانکی واقعی انجام نمی‌دهد.

## 🧭 فهرست مطالب

- [✨ معرفی پروژه](#-معرفی-پروژه)
- [🌐 آدرس‌های آنلاین](#-آدرسهای-آنلاین)
- [📊 وضعیت زنده و نشانگرهای پویا](#-وضعیت-زنده-و-نشانگرهای-پویا)
- [🛍️ قابلیت‌های مشتری](#️-قابلیتهای-مشتری)
- [🧾 گردش سفارش و ایستگاه‌ها](#-گردش-سفارش-و-ایستگاهها)
- [🛠️ پنل مدیریت](#️-پنل-مدیریت)
- [🏗️ معماری فنی](#️-معماری-فنی)
- [🚀 اجرای سریع](#-اجرای-سریع)
- [☁️ اتصال Worker و D1](#️-اتصال-worker-و-d1)
- [🔌 مرجع API](#-مرجع-api)
- [🧪 آزمون خودکار](#-آزمون-خودکار)
- [📁 ساختار پروژه](#-ساختار-پروژه)
- [🔐 امنیت و محدودیت‌های نسخه دمو](#-امنیت-و-محدودیتهای-نسخه-دمو)
- [🎓 مستندات مهندسی نرم‌افزار](#-مستندات-مهندسی-نرمافزار)

## ✨ معرفی پروژه

**NOIR Café** یک سامانه‌ی وب فارسی و راست‌چین برای شبیه‌سازی فرآیند کامل سفارش در کافی‌شاپ است. مشتری از منو محصول انتخاب می‌کند، جزئیات آن را شخصی‌سازی می‌کند، میز/صندلی یا حالت بیرون‌بر را مشخص می‌کند، پرداخت آزمایشی را انجام می‌دهد و رسید دریافت می‌کند؛ هم‌زمان سیستم Ticketهای تفکیک‌شده برای صندوق، باریستا و آشپزخانه ایجاد می‌کند.

### 🎯 هدف‌های اصلی

- نمایش چرخه‌ی کامل سفارش از دید مشتری تا تحویل.
- جداسازی مسئولیت صندوق، بار قهوه و آشپزخانه.
- محاسبه‌ی مجدد مبلغ و اعتبارسنجی اقلام در سمت Worker.
- نگهداری سفارش‌ها در D1 برای دسترسی چنددستگاهی.
- ارائه‌ی یک رابط حرفه‌ای، واکنش‌گرا و مناسب ارائه‌ی دانشگاهی.

### 🎨 تجربه‌ی بصری

تم تیره‌ی گرم با رنگ‌های قهوه‌ای، کرم و مسی، پنل‌های شیشه‌ای، نورهای محیطی، گرادیانت، موشن‌های سبک، کارت‌های واکنش‌گرا به نشانگر و طراحی اختصاصی موبایل استفاده شده است. الگوهای تعاملی React Bits در نسخه‌ی مستقل HTML/CSS/JavaScript بازآفرینی شده‌اند؛ برای اجرای سایت هیچ مرحله‌ی Build یا نصب React لازم نیست.

## 🌐 آدرس‌های آنلاین

| سرویس | آدرس | توضیح |
|---|---|---|
| 📦 مخزن GitHub | [mehrdadmb2/noir-cafe-management](https://github.com/mehrdadmb2/noir-cafe-management) | کد منبع و تاریخچه‌ی تغییرات |
| 🌐 وب‌سایت | [mehrdadmb2.github.io/noir-cafe-management](https://mehrdadmb2.github.io/noir-cafe-management/) | آدرس استاندارد GitHub Pages برای این ریپو؛ در صورت فعال بودن Pages |
| ⚡ API | [noir-cafe-api.game-developer-mb.workers.dev](https://noir-cafe-api.game-developer-mb.workers.dev) | ورودی معرفی سرویس Worker |
| 🩺 سلامت API | [/api/health](https://noir-cafe-api.game-developer-mb.workers.dev/api/health) | بررسی آمادگی API و اتصال D1 |
| ☕ منوی آنلاین | [/api/menu](https://noir-cafe-api.game-developer-mb.workers.dev/api/menu) | دریافت فهرست محصولات فعال |

> **نکته:** آدرس Pages از الگوی استاندارد GitHub Pages برای مخزن پروژه استخراج شده است. وضعیت واقعی انتشار را از بخش [Settings → Pages](https://github.com/mehrdadmb2/noir-cafe-management/settings/pages) بررسی کنید؛ نشانگر Pages نیز پس از در دسترس قرار گرفتن سایت سبز می‌شود.

## 📊 وضعیت زنده و نشانگرهای پویا

نشانگرهای بالای README به داده‌های واقعی GitHub، اجراهای GitHub Actions و پاسخ HTTP سرویس‌ها متصل‌اند؛ بنابراین با تغییر ستاره‌ها، Commitها، وضعیت Workflow یا در دسترس بودن Pages/Worker به‌روزرسانی می‌شوند.

| نشانگر | منبع داده | معنی |
|---|---|---|
| ⭐ Stars / Forks / Issues | GitHub repository | آمار فعلی ریپو |
| 🕒 Last Commit | GitHub commits | آخرین Commit ثبت‌شده در شاخه‌ی `main` |
| 🧪 Quality Checks | GitHub Actions | بررسی ساختار، Syntax و Migration دیتابیس |
| 🌐 Pages Status | HTTP status | پاسخ وب‌سایت GitHub Pages |
| ⚡ Worker Status | `GET /api/health` | پاسخ سلامت API؛ نسخه‌ی جدید علاوه بر Worker، اتصال واقعی D1 را هم بررسی می‌کند |
| 🔁 API Monitor | GitHub Actions | بررسی دوره‌ای Health و منوی آنلاین هر ۳۰ دقیقه |

ممکن است Shields.io یا GitHub Actions نتیجه را با کمی تأخیر نمایش دهند. اولین وضعیت Workflow پس از اجرای موفق یا ناموفق آن در GitHub ظاهر می‌شود.

## 🛍️ قابلیت‌های مشتری

| قابلیت | جزئیات |
|---|---|
| 📚 منو | ۱۵ محصول نمونه در دسته‌های قهوه گرم، نوشیدنی سرد، چای و ماچا، دسر و خوراکی |
| 🖼️ تصاویر | ۹ تصویر اختصاصی WebP برای محصولات منتخب + تصویر Hero |
| 🔎 جست‌وجو | جست‌وجوی فارسی/انگلیسی و فیلتر دسته‌بندی |
| 🧋 شخصی‌سازی | سایز، دمای سرو، نوع شیر، افزودنی و یادداشت باریستا |
| 🛒 سبد خرید | تغییر تعداد، حذف قلم، محاسبه‌ی جمع جزء، هزینه‌ی سرویس و مبلغ نهایی |
| 🪑 محل سرو | انتخاب حضوری با شماره‌ی میز/صندلی یا سفارش بیرون‌بر |
| 💳 پرداخت | درگاه نمایشی با سناریوی موفق/ناموفق یا پرداخت در صندوق |
| 🧾 رسید | رسید مشتری و امکان چاپ نسخه‌ی سفارش |
| 🔍 پیگیری | جست‌وجوی سفارش با شماره سفارش و شماره تماس |

### 🍰 پیش‌نمایش منو

![NOIR Café menu contact sheet](docs/menu-contact-sheet.jpg)

### 📱 نمای موبایل

<p align="center">
  <img src="docs/mobile-preview.png" alt="NOIR Café mobile responsive preview" width="320" />
</p>

## 🧾 گردش سفارش و ایستگاه‌ها

```mermaid
flowchart TD
    A[👤 مشتری] --> B[🛍️ انتخاب و شخصی‌سازی محصول]
    B --> C[🛒 سبد خرید و انتخاب میز/صندلی]
    C --> D[💳 پرداخت نمایشی / پرداخت در صندوق]
    D --> E[🧾 ثبت سفارش در Worker و D1]
    E --> F[🎫 تولید Ticketهای مجزا]
    F --> G[🧾 صندوق]
    F --> H[☕ باریستا]
    F --> I[🍰 آشپزخانه]
    G --> J[📦 آماده‌سازی و کنترل وضعیت]
    H --> J
    I --> J
    J --> K[✅ آماده تحویل]
    K --> L[🙌 تحویل به مشتری]
```

### 🧾 Ticketهای تولیدشده

| نسخه | محتوای رسید | استفاده |
|---|---|---|
| Customer | خلاصه‌ی کامل سفارش و مبلغ | مشتری |
| Cashier | همه‌ی اقلام، روش پرداخت و مبلغ | صندوق‌دار |
| Bar | فقط نوشیدنی‌ها + گزینه‌های انتخابی | باریستا |
| Kitchen | فقط غذاها و دسرهای آشپزخانه | مسئول آشپزخانه |

وضعیت Ticketهای کاری: `queued` → `in_progress` → `done`. با تکمیل Ticketهای بار و آشپزخانه، وضعیت سفارش به `ready` تغییر می‌کند.

## 🛠️ پنل مدیریت

- 🔐 ورود به حالت آنلاین با `ADMIN_KEY` سمت Worker یا ورود دمو در حالت محلی.
- 📋 فهرست سفارش‌ها همراه وضعیت پرداخت، میز/صندلی و اقلام.
- 🎚️ فیلتر سفارش‌ها بر اساس وضعیت.
- 🔄 تغییر وضعیت کلی سفارش.
- ☕ تغییر وضعیت Ticket بار و 🍰 Ticket آشپزخانه به‌صورت مستقل.
- 🖨️ مشاهده و چاپ رسید هر ایستگاه.
- 📈 شاخص‌های سفارش فعال، سفارش امروز، آماده تحویل و فروش پرداخت‌شده.
- 🔔 اعلان اختیاری تلگرام از سمت Worker.

## 🏗️ معماری فنی

```mermaid
flowchart LR
    U[Browser / Customer] --> P[GitHub Pages]
    P -->|HTTPS JSON| W[Cloudflare Worker]
    W --> D[(Cloudflare D1)]
    W -. optional .-> T[Telegram Bot API]
    M[Manager Browser] -->|ADMIN_KEY header| W
    W --> D
```

| لایه | فناوری | وظیفه |
|---|---|---|
| Frontend | HTML5, CSS3, Vanilla JS | رابط مشتری، سبد، رسید و پنل مدیریت |
| Hosting | GitHub Pages | میزبانی ایستای رایگان |
| API | Cloudflare Workers | اعتبارسنجی، منطق سفارش و مسیرهای مدیریت |
| Database | Cloudflare D1 / SQLite | منو، سفارش‌ها، اقلام، پرداخت‌ها، Ticketها و رویدادها |
| Deployment | Wrangler | توسعه و انتشار Worker و Migrationها |
| Notifications | Telegram Bot API (optional) | پیام سفارش/وضعیت در صورت تنظیم Secretها |
| QA | GitHub Actions | بررسی فایل‌ها، Syntax، SQL و سلامت API |

### 🗄️ موجودیت‌های اصلی D1

`menu_items` · `orders` · `order_items` · `tickets` · `payments` · `order_events`

قیمت پایه‌ی محصولات و وضعیت موجودی از D1 خوانده می‌شوند. Worker در زمان ثبت سفارش قیمت هر محصول و گزینه‌های مجاز را سمت سرور دوباره محاسبه می‌کند؛ مبلغ محاسبه‌شده در مرورگر مبنای اعتماد سرور نیست.

## 🚀 اجرای سریع

### ۱. اجرای محلی بدون Backend

```powershell
# از ریشه‌ی پروژه
# برای دمو صرفاً محلی، API_BASE_URL را در assets/js/config.js خالی کنید.
# سپس index.html را در مرورگر باز کنید.
```

```js
// assets/js/config.js — فقط برای Local Demo
API_BASE_URL: '',
```

در حالت محلی داده‌ها در `localStorage` همان مرورگر باقی می‌مانند و بین دستگاه‌ها همگام نمی‌شوند. PIN نمایشی پنل محلی: `2468`.

### ۲. اجرای سایت با Live Server

در VS Code افزونه‌ی Live Server را اجرا کنید یا از هر Static Server دلخواه استفاده کنید. برای دسترسی مرورگر به Worker، Origin سرور محلی باید در `ALLOWED_ORIGIN` فایل `worker/wrangler.toml` مجاز باشد.

### ۳. انتشار GitHub Pages

1. ریپو را باز کنید: [noir-cafe-management](https://github.com/mehrdadmb2/noir-cafe-management).
2. بررسی کنید `index.html` در ریشه‌ی شاخه‌ی `main` باشد.
3. در [Settings → Pages](https://github.com/mehrdadmb2/noir-cafe-management/settings/pages)، گزینه‌ی `Deploy from a branch` را انتخاب کنید.
4. Branch را روی `main` و Folder را روی `/(root)` قرار دهید.
5. بعد از انتشار، سایت را از [آدرس Pages](https://mehrdadmb2.github.io/noir-cafe-management/) باز کنید.

هیچ Build یا `npm install` برای Frontend لازم نیست.

## ☁️ اتصال Worker و D1

> **Worker فعلی پروژه:** `https://noir-cafe-api.game-developer-mb.workers.dev` — تنظیم Frontend از قبل به همین آدرس اشاره می‌کند.

### پیش‌نیاز

- حساب Cloudflare و دسترسی به Worker با نام `noir-cafe-api`.
- Node.js و npm روی ویندوز.
- شناسه‌ی دیتابیس D1 فعلی `noir-cafe-db`.

### مهم: از دیتابیس فعلی محافظت کن

این ریپو باید به همان D1 متصل بماند که Worker فعلی استفاده می‌کند. مقدار واقعی `database_id` را از Cloudflare Dashboard یا تنظیمات فعلی ریپوی خودت نگه دار؛ مقدار `REPLACE_WITH_D1_DATABASE_ID` در نسخه‌ی Template فقط جای‌نگهدار است و نباید روی دیتابیس فعال Deploy شود. Migration قبلی را برای به‌روزرسانی‌های بعدی بازنویسی نکن.

### به‌روزرسانی Worker موجود

در Windows PowerShell:

```powershell
cd .\worker
npm install
npx wrangler login
npx wrangler whoami
```

ابتدا `worker/wrangler.toml` را باز کن و **database_id واقعی دیتابیس فعلی** را قرار بده. اگر در مخزن یا داشبوردت مقدار واقعی هست، همان را حفظ کن؛ دیتابیس جدید نساز.

سپس:

```powershell
npm run check
npx wrangler d1 migrations list noir-cafe-db --remote
npx wrangler deploy
```

این نسخه‌ی Worker مسیر `/api/health` را به بررسی واقعی D1 مجهز می‌کند؛ پاسخ ۲۰۰ فقط زمانی برمی‌گردد که Worker بتواند `SELECT 1` را از D1 اجرا کند. مسیر ریشه‌ی `/` نیز اطلاعات عمومی API و لینک مستندات را نمایش می‌دهد.

### 🔐 Secret مدیریت

اگر `ADMIN_KEY` از قبل در Worker وجود دارد، برای این به‌روزرسانی نیازی به تغییر آن نیست. برای تعریف یا چرخش کلید:

```powershell
npx wrangler secret put ADMIN_KEY
```

هنگام ورود به پنل مدیریت سایت آنلاین، همین کلید را وارد کن. آن را در `config.js`، README، Workflow یا فایل‌های عمومی قرار نده.

### 🌍 تنظیم CORS

در `worker/wrangler.toml` مقدار `ALLOWED_ORIGIN` با آدرس Origin گیت‌هاب پیجز تنظیم شده است:

```toml
[vars]
ALLOWED_ORIGIN = "https://mehrdadmb2.github.io,http://localhost:5500,http://127.0.0.1:5500"
```

اگر دامنه‌ی سفارشی اضافه شد، فقط Origin دقیق آن را به این فهرست comma-separated اضافه کن و Worker را دوباره Deploy کن. برای محیط عملیاتی از `*` استفاده نکن.

### 📲 اعلان تلگرام (اختیاری)

```powershell
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler deploy
```

Token و Chat ID فقط در Secretهای Cloudflare نگهداری شوند؛ در صورت تعریف‌نشدن این دو مقدار، API بدون اعلان تلگرام نیز فعال می‌ماند.

### ✅ تست API پس از Deploy (PowerShell)

```powershell
Invoke-RestMethod -Uri "https://noir-cafe-api.game-developer-mb.workers.dev/" -Method Get
Invoke-RestMethod -Uri "https://noir-cafe-api.game-developer-mb.workers.dev/api/health" -Method Get
Invoke-RestMethod -Uri "https://noir-cafe-api.game-developer-mb.workers.dev/api/menu" -Method Get
```

در پاسخ Health انتظار می‌رود `status = ok` و `database = connected` دیده شود؛ `/api/menu` نیز باید آرایه‌ی محصولات را برگرداند.

## 🔌 مرجع API

Base URL: `https://noir-cafe-api.game-developer-mb.workers.dev`

| Method | Path | دسترسی | کاربرد |
|---|---|---|---|
| `GET` | `/` | عمومی | معرفی API و نسخه |
| `GET` | `/api/health` | عمومی | وضعیت Worker و اتصال D1 |
| `GET` | `/api/menu` | عمومی | فهرست منوی فعال |
| `POST` | `/api/orders` | عمومی | ثبت سفارش، اقلام، رویداد و Ticketها |
| `POST` | `/api/payments/demo` | عمومی | نتیجه‌ی پرداخت نمایشی |
| `GET` | `/api/orders/:number?phone=...` | تطبیق شماره و تماس | پیگیری سفارش |
| `GET` | `/api/admin/orders` | `X-Admin-Key` | فهرست سفارش‌ها |
| `PATCH` | `/api/admin/orders/:id` | `X-Admin-Key` | تغییر وضعیت سفارش |
| `PATCH` | `/api/admin/tickets/:id` | `X-Admin-Key` | تغییر وضعیت Ticket ایستگاه |

تمام بدنه‌های JSON با `Content-Type: application/json` ارسال می‌شوند. احراز هویت پنل آنلاین با Header زیر انجام می‌شود:

```http
X-Admin-Key: <ADMIN_KEY>
```

## 🧪 آزمون خودکار

دو Workflow در `.github/workflows/` قرار دارد:

- `quality-checks.yml` با هر Push، Pull Request، اجرای دستی و روزانه اجرا می‌شود؛ فایل‌های ضروری، مسیر منابع محلی HTML، Syntax جاوااسکریپت و Migration دیتابیس را بررسی می‌کند.
- `api-monitor.yml` با هر Push، اجرای دستی و هر ۳۰ دقیقه Health API و منوی آنلاین را تست می‌کند.

اجرای بررسی‌ها روی سیستم محلی:

```powershell
node .\scripts\check-project.mjs
python .\scripts\check-database.py
cd .\worker
npm run check
```

## 📁 ساختار پروژه

```text
noir-cafe-management/
├── .github/workflows/
│   ├── quality-checks.yml       # CI برای فایل‌ها، JS و D1 migration
│   └── api-monitor.yml           # پایش دوره‌ای Worker و منو
├── assets/
│   ├── css/styles.css
│   ├── js/
│   │   ├── config.js             # آدرس واقعی Worker و تنظیمات عمومی
│   │   ├── menu.js               # منوی محلی و قیمت‌های نمایشی
│   │   └── app.js                # جریان مشتری، رسید و پنل مدیریت
│   └── images/                   # لوگو، Hero و تصاویر محصولات WebP
├── docs/
│   ├── system-design.md          # DFD، ERD، Activity، Class و Sequence
│   ├── test-cases.md             # سناریوهای آزمون
│   ├── menu-contact-sheet.jpg    # پیش‌نمایش تصاویر منو
│   └── mobile-preview.png        # تصویر نمای موبایل
├── scripts/
│   ├── check-project.mjs         # بررسی ساختار و JavaScript
│   └── check-database.py         # اجرای Migration با SQLite
├── worker/
│   ├── src/index.js              # Cloudflare Worker API
│   ├── migrations/0001_init.sql   # Schema و داده‌ی اولیه منو
│   ├── package.json
│   └── wrangler.toml              # نام Worker، CORS و Binding دیتابیس
├── index.html                    # ورودی GitHub Pages در ریشه
├── README.md
├── LICENSE
└── .nojekyll
```

## 🔐 امنیت و محدودیت‌های نسخه دمو

- 💳 پرداخت کاملاً نمایشی است؛ هیچ داده‌ی کارت بانکی دریافت نمی‌شود و پولی جابه‌جا نمی‌شود.
- 🔑 `ADMIN_KEY` فقط باید در Cloudflare Worker Secret تعریف شود.
- 🌍 CORS به Origin گیت‌هاب پیجز و آدرس‌های تست محلی محدود شده است.
- 🧮 قیمت محصولات و افزودنی‌ها در سمت Worker دوباره محاسبه می‌شوند.
- 🧪 PIN `2468` فقط برای حالت محلی است و نباید روش احراز هویت واقعی تلقی شود.
- 📦 در حالت Worker، اطلاعات عملیاتی در D1 ذخیره می‌شوند؛ در حالت Local Demo، اطلاعات فقط داخل مرورگر است.
- 🏢 این پروژه نمونه‌ی دانشگاهی است؛ قبل از استفاده‌ی تجاری واقعی باید احراز هویت کارکنان، نقش‌ها و مجوزهای جزئی، Rate Limiting، ثبت حسابداری، پشتیبان‌گیری، سیاست حریم خصوصی و اتصال به PSP رسمی اضافه شوند.

## 🎓 مستندات مهندسی نرم‌افزار

- 📘 [طراحی سیستم و نمودارها](docs/system-design.md) — Context Diagram، DFD Level 1، ERD، Activity Diagram، Class Diagram و Sequence Diagram.
- 🧪 [سناریوهای تست و معیار پذیرش](docs/test-cases.md).
- 🖼️ [برگه‌ی تصاویر اختصاصی منو](docs/menu-contact-sheet.jpg).

## 🤝 مشارکت و گزارش ایراد

برای پیشنهاد قابلیت یا گزارش باگ، از بخش [Issues](https://github.com/mehrdadmb2/noir-cafe-management/issues) استفاده کنید. تغییرات را در یک Branch جداگانه انجام دهید و سپس Pull Request بسازید.

## 📄 مجوز

این پروژه تحت مجوز MIT منتشر شده است؛ جزئیات در [LICENSE](LICENSE) قرار دارد.

---

<div align="center">
  <strong>☕ NOIR Café</strong><br />
  <sub>Crafted for Software Engineering II · Built with care, coffee & code.</sub><br />
  <sub>GitHub Pages · Cloudflare Workers · D1 · Wrangler</sub>
</div>
