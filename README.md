<div align="center">

# ☕ NOIR Café
### Premium Café Experience & Operations Suite

**منوی هوشمند · سفارش آنلاین · رزرو گرافیکی میز · POS · ایستگاه‌های کاری · تحلیل مدیریتی**

[![GitHub Pages](https://img.shields.io/website?url=https%3A%2F%2Fmehrdadmb2.github.io%2Fnoir-cafe-management%2F&label=GitHub%20Pages&logo=github&style=for-the-badge)](https://mehrdadmb2.github.io/noir-cafe-management/)
[![API Health](https://img.shields.io/website?url=https%3A%2F%2Fnoir-cafe-api.game-developer-mb.workers.dev%2Fapi%2Fhealth&label=Worker%20API&logo=cloudflare&style=for-the-badge)](https://noir-cafe-api.game-developer-mb.workers.dev/api/health)
[![Quality Gate](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/quality-check.yml/badge.svg?branch=main)](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/quality-check.yml)
[![API Monitor](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/api-monitor.yml/badge.svg?branch=main)](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/api-monitor.yml)

[![Stars](https://img.shields.io/github/stars/mehrdadmb2/noir-cafe-management?style=social)](https://github.com/mehrdadmb2/noir-cafe-management/stargazers)
[![Forks](https://img.shields.io/github/forks/mehrdadmb2/noir-cafe-management?style=social)](https://github.com/mehrdadmb2/noir-cafe-management/network/members)
[![Issues](https://img.shields.io/github/issues/mehrdadmb2/noir-cafe-management?color=bf8c58)](https://github.com/mehrdadmb2/noir-cafe-management/issues)
[![Last Commit](https://img.shields.io/github/last-commit/mehrdadmb2/noir-cafe-management?color=8b6bb3)](https://github.com/mehrdadmb2/noir-cafe-management/commits/main)
[![Languages](https://img.shields.io/github/languages/count/mehrdadmb2/noir-cafe-management?color=4aa69e)](https://github.com/mehrdadmb2/noir-cafe-management)
[![Version](https://img.shields.io/badge/version-v1.2.0-d7aa6b?style=flat-square)](CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-7bbd94?style=flat-square)](LICENSE)

**Live Website:** [mehrdadmb2.github.io/noir-cafe-management](https://mehrdadmb2.github.io/noir-cafe-management/) · **API:** [noir-cafe-api.game-developer-mb.workers.dev](https://noir-cafe-api.game-developer-mb.workers.dev)

</div>

---

## ✨ معرفی پروژه

**NOIR Café** یک سامانه‌ی چندبخشی برای شبیه‌سازی عملیات یک کافی‌شاپ حرفه‌ای است؛ از مشاهده‌ی منو و شخصی‌سازی نوشیدنی تا انتخاب گرافیکی میز و صندلی، رزرو فضای VIP، پرداخت نمایشی، تولید رسیدهای چندبخشی، آماده‌سازی هم‌زمان در بار و آشپزخانه، تحویل توسط گارسون و تحلیل فروش در پنل مدیر.

این پروژه برای ارائه‌ی دانشگاهی درس **مهندسی نرم‌افزار ۲** طراحی شده و با هدف اجرای رایگان در GitHub Pages و Cloudflare Workers توسعه یافته است.

<div align="center">
  <img src="assets/images/cafe-interior.webp" alt="NOIR Café cinematic interior" width="96%" />
  <br/>
  <sub>فضای تصویری اختصاصی کافه · تصویر تولیدشده برای پروژه</sub>
</div>

| بخش | فناوری / وضعیت |
|---|---|
| 🌐 Customer Website | HTML5 · CSS3 · Vanilla JavaScript |
| ⚡ API | Cloudflare Workers · Wrangler |
| 🗄️ Database | Cloudflare D1 · SQLite migrations |
| 🚀 Static Hosting | GitHub Pages — repository root |
| 📈 Admin Analytics | Native SVG charts and D1 aggregates |
| 🧾 Payments | Fully simulated demo gateway |
| 📱 Responsive | Mobile, tablet and desktop |
| 🧪 CI | GitHub Actions quality gate + API monitor |

## 🚀 لینک‌های زنده

| سرویس | لینک |
|---|---|
| وب‌سایت اصلی | [NOIR Café](https://mehrdadmb2.github.io/noir-cafe-management/) |
| منو | [مشاهده منو](https://mehrdadmb2.github.io/noir-cafe-management/index.html#menu) |
| رزرو میز | [رزرو گرافیکی](https://mehrdadmb2.github.io/noir-cafe-management/reserve.html) |
| پیگیری سفارش | [Order Tracking](https://mehrdadmb2.github.io/noir-cafe-management/track.html) |
| داشبورد مدیریت | [Admin Dashboard](https://mehrdadmb2.github.io/noir-cafe-management/admin.html) |
| ایستگاه صندوق | [Cashier Workspace](https://mehrdadmb2.github.io/noir-cafe-management/cashier.html) |
| ایستگاه باریستا | [Bar Workspace](https://mehrdadmb2.github.io/noir-cafe-management/bar.html) |
| آشپزخانه | [Kitchen Workspace](https://mehrdadmb2.github.io/noir-cafe-management/kitchen.html) |
| گارسون‌ها | [Waiter Workspace](https://mehrdadmb2.github.io/noir-cafe-management/waiter.html) |
| پذیرش و سالن | [Host Workspace](https://mehrdadmb2.github.io/noir-cafe-management/host.html) |
| Worker Health | [API Health](https://noir-cafe-api.game-developer-mb.workers.dev/api/health) |

> وضعیت واقعی آنلاین بودن وب‌سایت/API با Badgeهای بالای صفحه خوانده می‌شود؛ در صورت اعمال‌نشدن مهاجرت D1، Health Check باید وضعیت degraded را نشان دهد.

## 🧭 صفحات و محیط‌های کاری

| صفحه | مسئولیت |
|---|---|
| `index.html` | صفحه‌ی اصلی، منوی قابل سفارش، سبد خرید، Checkout و رسیدها |
| `reserve.html` | رزرو میز، انتخاب صندلی، ظرفیت، زمان حضور و VIP |
| `track.html` | پیگیری سفارش با شماره سفارش و شماره تماس |
| `admin.html` | KPIها، روند فروش، ترکیب دسته‌ها، سفارش‌های اخیر و رزروها |
| `cashier.html` | پرداخت‌های در انتظار، تسویه و کنترل نسخه صندوق |
| `bar.html` | صف نوشیدنی‌های گرم/سرد و Ticketهای باریستا |
| `kitchen.html` | صف صبحانه، ساندویچ، کیک، شیرینی و دسر |
| `waiter.html` | سفارش‌های آماده و ثبت تحویل به مهمان |
| `host.html` | ورود مهمان، رزرو، میزها و مدیریت سالن |

هر محیط کاری با همان شناسه سفارش و Ticket مشترک کار می‌کند؛ تغییر وضعیت در یک ایستگاه در داده‌ی مشترک سیستم ثبت می‌شود.

## ☕ کاتالوگ منو

**۵۰ محصول فعال در ۱۶ دسته‌بندی**؛ شامل قیمت‌گذاری نمایشی به تومان، توضیح محصول، تصویر محلی، ایستگاه آماده‌سازی و زمان تخمینی.

| گروه | دسته‌بندی‌ها |
|---|---|
| ☕ قهوه | اسپرسو، اسپرسو دبل، ریسترتو، آمریکانو، کاپوچینو، لاته، فلت وایت، کورتادو، موکا، کارامل ماکیاتو، اسپانیش لاته و لاته وانیل |
| 🧊 نوشیدنی سرد | کلد برو، آیس لاته، آیس آمریکانو، اسپرسو تونیک |
| 🍵 چای و ماچا | ارل‌گری، ماسالا، چای ترش، ماچا لاته گرم و سرد |
| 🥤 نوشیدنی ترکیبی | فراپه کارامل، فراپه موکا، اسموتی بری، اسموتی انبه، میلک‌شیک وانیل، موهیتو بدون الکل و ماکتیل بری |
| 🍰 کیک و دسر | براونی، ردولوت، کیک هویج، چیزکیک پسته، لوتوس و بلوبری، تیرامیسو و تارت لیمو |
| 🥐 شیرینی و نانوایی | کروسان کره‌ای، رول دارچین و ماکارون |
| 🍳 غذای سبک | پنکیک میوه‌ای، تست آووکادو، کروسان بوقلمون، پنینی مرغ، کلاب ساندویچ و سالاد سزار |

تصاویر محصولات به‌صورت WebP و در `assets/images/menu/` ذخیره شده‌اند تا در GitHub Pages بدون وابستگی به میزبان تصویر ثالث نمایش داده شوند.

<div align="center"><img src="docs/menu-contact-sheet.webp" alt="NOIR menu photography contact sheet" width="720" /></div>

## 🪑 رزرو گرافیکی و نقشه سالن

نقشه‌ی قابل کلیک سالن دارای **۲۰ میز** در شش فضای متفاوت است:

- 🛋️ سالن اصلی — A01 تا A06
- 🌇 کنار پنجره — W01 تا W03
- 🐠 کنار آکواریوم — AQ01 تا AQ03
- 🌿 تراس — T01 تا T03
- ✦ لانژ خصوصی VIP — V01 و V02
- ☕ کانتر بار — B01 تا B03

مشتری تاریخ، ساعت، مدت حضور، تعداد مهمان و صندلی‌ها را انتخاب می‌کند. وضعیت آزاد/رزروشده/اشغال‌شده از D1 محاسبه می‌شود؛ رزروهای هم‌پوشان و ظرفیت ناکافی توسط Worker رد می‌شوند.

## ⏱️ گردش سفارش و زمان آماده‌سازی

هر محصول دارای `prep_minutes` است. Worker زمان آماده‌سازی بار و آشپزخانه را مستقل محاسبه می‌کند و ETA سفارش را با توجه به ایستگاه کندتر و زمان تحویل بین ایستگاه‌ها برآورد می‌کند.

```mermaid
flowchart LR
  A[Customer Order] --> B[Price and Table Validation]
  B --> C[Create Order]
  C --> D[Customer + Cashier Receipt]
  C --> E[Bar Ticket]
  C --> F[Kitchen Ticket]
  E --> G[In Progress]
  F --> H[In Progress]
  G --> I[Ticket Done]
  H --> J[Ticket Done]
  I --> K{All production tickets done?}
  J --> K
  K -->|Yes| L[Ready for Handoff]
  L --> M[Waiter / Counter]
  M --> N[Served]
```

زمان‌ها تخمینی هستند و صرفاً با سپری‌شدن زمان، Ticket تکمیل نمی‌شود؛ کارکنان باید وضعیت واقعی کار را ثبت کنند.

## 🧾 رسیدهای چندبخشی

| نسخه | اطلاعات |
|---|---|
| Customer | اقلام، جزئیات، هزینه سرویس، هزینه فضای ویژه و مبلغ نهایی |
| Cashier | جمع، روش پرداخت، وضعیت تراکنش و مبلغ نهایی |
| Bar | فقط نوشیدنی‌ها و سفارشی‌سازی مرتبط |
| Kitchen | غذا، صبحانه، کیک و دسر |

رسیدها از داخل صفحه مشتری و پنل‌های عملیاتی قابل مشاهده و چاپ هستند.

## 📊 داشبورد مدیریت

الگوی چیدمان از داشبورد مرجع ارسالی الهام گرفته و با استایل اختصاصی NOIR بازنویسی شده است:

- فروش پرداخت‌شده، تعداد سفارش‌ها، میانگین فاکتور و رزروهای فعال
- نمودار روند فروش هفت‌روزه و ترکیب دسته‌های منو
- سفارش‌های اخیر، وضعیت پرداخت و ایستگاه‌ها
- رزروهای پیش‌رو، عملیات سریع و لینک محیط‌های کاری تخصصی
- به‌روزرسانی خودکار هر ۲۵ ثانیه در پنل‌های عملیاتی

## 🧰 معماری فنی

```text
Customer Browser / Staff Workspaces
               │
               ▼
       GitHub Pages (Static)
               │ HTTPS + CORS
               ▼
    Cloudflare Worker (Wrangler)
               │
       ┌───────┴────────┐
       ▼                ▼
   Cloudflare D1    Telegram Bot
   (SQLite)         (Optional)
```

### جداول D1

`menu_items` · `cafe_tables` · `reservations` · `orders` · `order_items` · `tickets` · `payments` · `order_events`

### API

مستند کامل در [docs/api-reference.md](docs/api-reference.md) قرار دارد. مسیرهای مهم:

| Endpoint | کاربرد |
|---|---|
| `GET /api/health` | سلامت Worker و D1 |
| `GET /api/menu` | منوی فعال و زمان آماده‌سازی |
| `GET /api/floorplan` | ظرفیت میزها برای زمان انتخابی |
| `POST /api/reservations` | ثبت رزرو و کنترل تداخل |
| `POST /api/orders` | محاسبه قیمت و ثبت سفارش |
| `POST /api/payments/demo` | پرداخت آزمایشی |
| `GET /api/admin/orders` | سفارش‌ها و Ticketها |
| `GET /api/admin/analytics` | گزارش‌های مدیریتی |

## 🧪 GitHub Actions

- **Quality Gate:** بررسی Syntax فایل‌های JS، کامل‌بودن عکس‌های محلی، لینک فایل‌های HTML، اعمال تمام Migrationها روی SQLite موقت و بررسی تعداد منو/میزها.
- **API Monitor:** هر ۳۰ دقیقه Worker Health، تعداد محصولات منو و تعداد میزهای نقشه را بررسی می‌کند.

## ⚙️ راه‌اندازی و انتشار

### 1. GitHub Pages

این پروژه بدون Build و وابستگی اجباری اجرا می‌شود. فایل اصلی `index.html` در ریشه ریپو قرار دارد.

1. محتویات ریپو را روی شاخه `main` نگه دار.
2. از `Settings → Pages` گزینه `Deploy from a branch` را انتخاب کن.
3. Branch را `main` و Folder را `/(root)` قرار بده.
4. Save را بزن.

### 2. Cloudflare D1 و Worker

ابتدا شناسه دیتابیس فعلی NOIR را در `worker/wrangler.toml` حفظ کن. مقدار `REPLACE_WITH_D1_DATABASE_ID` فقط Placeholder مخزن است؛ اگر Worker قبلاً Deploy شده، شناسه دیتابیس واقعی را جایگزین آن کن و دیتابیس تازه نساز.

PowerShell:

```powershell
cd .\worker
npm install
npx wrangler login
npx wrangler d1 migrations list noir-cafe-db --remote
npx wrangler d1 migrations apply noir-cafe-db --remote
npx wrangler secret put ADMIN_KEY
npx wrangler deploy
```

`0001_init.sql` ساختار اولیه و `0002_experience_upgrade.sql` منوی ۵۰ محصول، ۲۰ میز، رزروها، هزینه VIP و زمان‌های آماده‌سازی را اضافه می‌کند. اگر `0001` قبلاً اعمال شده، فقط Migration جدید اعمال خواهد شد.

### 3. اتصال Frontend به API

آدرس Worker در `assets/js/config.js` از قبل به این آدرس تنظیم شده است:

```js
API_BASE_URL: 'https://noir-cafe-api.game-developer-mb.workers.dev'
```

برای حالت کاملاً محلی، این مقدار را خالی کن تا داده‌های نمایشی در `localStorage` همان مرورگر ذخیره شوند.

### 4. Secretهای اختیاری تلگرام

```powershell
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler deploy
```

### 5. CORS

در `worker/wrangler.toml`، مقدار `ALLOWED_ORIGIN` شامل Origin اصلی GitHub Pages و آدرس‌های رایج توسعه محلی است. اگر دامنه Pages تغییر کرد، Origin دقیق جدید را اضافه کن.

## 🔐 امنیت و محدودیت‌های نسخه دانشگاهی

- کلید `ADMIN_KEY` باید فقط در Cloudflare Secret ذخیره شود؛ آن را در `config.js`، GitHub Pages، README یا کد مرورگر قرار نده.
- پنل‌های عملیاتی در این نسخه با همان مجوز مدیریتی محافظت می‌شوند؛ برای استفاده واقعی باید حساب/مجوز مستقل صندوق، بار، آشپزخانه، گارسون و پذیرش تعریف شود.
- پرداخت کاملاً نمایشی است و کارت بانکی واقعی دریافت نمی‌کند.
- Local Demo فقط داده‌های همان مرورگر را نگه می‌دارد.
- قبل از عملیات واقعی، پشتیبان‌گیری D1، قوانین لغو رزرو، محدودسازی درخواست‌ها و سیاست حفظ اطلاعات مشتری نیاز است.

## 📚 مستندات پروژه

- [System Design — Context DFD, Level 1, ERD, Class, Sequence, Activity](docs/system-design.md)
- [API Reference](docs/api-reference.md)
- [Operations Handbook](docs/operations-handbook.md)
- [UI Reference and React Bits inspirations](docs/ui-reference.md)
- [Test Cases](docs/test-cases.md)
- [Changelog](CHANGELOG.md)

## 🧑‍💻 توسعه محلی

از پوشه ریشه پروژه:

```powershell
python -m http.server 8000
```

سپس صفحه را باز کن: `http://localhost:8000`

رمز پیش‌فرض نسخه نمایشی پنل محلی: `2468`.

## 📄 License

این پروژه با مجوز MIT ارائه می‌شود. استفاده از نسخه پرداخت و سفارش صرفاً برای نمایش آموزشی در نظر گرفته شده است.

---

<div align="center">

**NOIR Café** · Crafted for a richer coffee experience ☕

[Website](https://mehrdadmb2.github.io/noir-cafe-management/) · [Repository](https://github.com/mehrdadmb2/noir-cafe-management) · [API Health](https://noir-cafe-api.game-developer-mb.workers.dev/api/health)

</div>
