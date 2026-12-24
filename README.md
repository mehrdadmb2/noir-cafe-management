# NOIR Café — Smart Coffee Shop Management

سامانه‌ی تعاملی مدیریت کافی‌شاپ برای پروژه‌ی درس **مهندسی نرم‌افزار ۲**؛ شامل وب‌سایت مشتری، منوی قابل جست‌وجو و شخصی‌سازی‌شونده، سبد خرید، پرداخت شبیه‌سازی‌شده، صدور رسیدهای چندایستگاهی و پنل مدیریت سفارش‌ها.

## مشخصات ریپو

- **Repository name:** `noir-cafe-management`
- **Short description:** سامانه تعاملی مدیریت کافی‌شاپ؛ منوی مشتری، سفارش و پرداخت آزمایشی، رسیدهای صندوق/بار/آشپزخانه و پنل مدیریت با GitHub Pages و Cloudflare Workers.
- **Entry point:** `index.html` در ریشه‌ی مخزن
- **Front end:** HTML5 + CSS3 + Vanilla JavaScript؛ بدون فرآیند Build و بدون وابستگی اجباری
- **Optional backend:** Cloudflare Workers + D1 + Wrangler
- **Currency:** تومان (قیمت‌ها نمونه و قابل ویرایش‌اند)

## قابلیت‌ها

### تجربه مشتری
- طراحی فارسی و RTL، ریسپانسیو برای موبایل، تبلت و دسکتاپ
- تم تیره‌ی گرم، شیشه‌گرایی، نورهای محیطی، انیمیشن ورود، افکت حرکت نشانگر و کارت‌های تعاملی
- منوی دسته‌بندی‌شده با جست‌وجو و ۱۵ محصول نمونه
- ۹ تصویر اختصاصی و بهینه‌شده‌ی WebP برای آیتم‌های منو (با برگه‌ی پیش‌نمایش در `docs/menu-contact-sheet.jpg`)
- شخصی‌سازی سایز، دمای سرو، نوع شیر، افزودنی و یادداشت باریستا
- سبد خرید با افزایش/کاهش تعداد، حذف آیتم و محاسبه‌ی مبلغ
- انتخاب سرو داخل کافه یا بیرون‌بر؛ در حالت داخل کافه شماره میز و صندلی ثبت می‌شود
- پرداخت آنلاین کاملاً آزمایشی یا پرداخت در صندوق
- رسید مشتری و نسخه‌های صندوق، بار و آشپزخانه؛ هر نسخه قابلیت چاپ دارد
- پیگیری وضعیت سفارش با شماره سفارش و شماره تماس

### عملیات کافه
- ورود به پنل مدیریت
- مشاهده سفارش‌ها و شاخص‌های روز
- فیلتر سفارش‌ها بر اساس وضعیت
- تغییر وضعیت کلی سفارش
- کنترل مستقل وضعیت رسید بار و آشپزخانه: در صف، در حال انجام، انجام‌شده
- تبدیل خودکار سفارش به «آماده تحویل» پس از تکمیل رسیدهای کاری بار/آشپزخانه
- اعلان اختیاری تلگرام هنگام ثبت سفارش، پرداخت یا تغییر وضعیت

### حالت اجرا

| حالت | نیازمندی | محل نگهداری اطلاعات |
|---|---|---|
| دمو محلی | فقط مرورگر | `localStorage` همان مرورگر |
| آنلاین با Worker | GitHub Pages + Cloudflare Worker + D1 | دیتابیس D1؛ قابل مشاهده از دستگاه‌های مختلف |

> **مهم:** درگاه پرداخت این پروژه واقعی نیست. هیچ شماره کارت، رمز پویا، CVV یا داده‌ی بانکی دریافت نمی‌شود و هیچ پولی جابه‌جا نمی‌شود. این قابلیت فقط برای نمایش جریان پرداخت در پروژه‌ی دانشگاهی است. قیمت‌ها، مالیات و هزینه سرویس نیز نمونه‌اند، نه تعرفه‌ی واقعی یک کسب‌وکار.

---

## ۱) اجرای سریع محلی

1. پوشه‌ی پروژه را دانلود یا Clone کنید.
2. فایل `index.html` را مستقیماً در مرورگر باز کنید.
3. محصولی به سبد اضافه کنید، سفارش را ثبت کنید و در صفحه‌ی درگاه، «تأیید پرداخت آزمایشی» را بزنید.
4. برای ورود به پنل مدیریت محلی، دکمه‌ی آیکون کاربر در هدر را بزنید.

**رمز پیش‌فرض پنل محلی:** `2468`

در این حالت سفارش‌ها فقط در همان مرورگر و همان دستگاه ذخیره می‌شوند؛ برای همگام‌سازی واقعی بین دستگاه‌ها، بخش Worker را راه‌اندازی کنید.

![پیش‌نمایش تصاویر اختصاصی منو](docs/menu-contact-sheet.jpg)

## ۲) انتشار مستقیم روی GitHub Pages

ساختار پروژه عمداً طوری چیده شده که `index.html` در ریشه‌ی ریپو قرار دارد؛ بنابراین نیازی به انتقال فایل‌ها به پوشه‌ی `docs` یا اجرای Build نیست.

1. یک ریپو با نام `noir-cafe-management` بسازید. برای استفاده‌ی رایگان GitHub Pages در GitHub Free، مخزن را Public قرار دهید.
2. **تمام محتویات داخل این پوشه** را در ریشه‌ی ریپو آپلود کنید؛ خود پوشه‌ی بیرونی را به‌عنوان یک زیرپوشه‌ی اضافی آپلود نکنید.
3. به مسیر **Settings → Pages** بروید.
4. در قسمت **Build and deployment** گزینه‌ی **Deploy from a branch** را انتخاب کنید.
5. شاخه‌ی `main` و پوشه‌ی `/(root)` را انتخاب و ذخیره کنید.
6. پس از انتشار، لینک GitHub Pages در همان بخش نمایش داده می‌شود.

در صورت انتخاب روش Branch، فایل ورودی باید در بالاترین سطح منبع انتشار باشد. مستند رسمی: [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## ۳) راه‌اندازی Backend رایگان با Cloudflare Workers و D1

این بخش اختیاری است. بدون آن هم سایت و تمام جریان دمو در یک مرورگر قابل اجراست. با راه‌اندازی آن، سفارش‌ها در D1 ذخیره می‌شوند و پنل مدیریت/پیگیری می‌تواند از دستگاه‌های مختلف به همان داده‌ها دسترسی داشته باشد.

### سهمیه رایگان و محدودیت‌ها

در زمان تهیه‌ی این پروژه، مستندات Cloudflare برای Workers Free سقف ۱۰۰٬۰۰۰ درخواست در روز و ۱۰ میلی‌ثانیه CPU برای هر درخواست را اعلام می‌کنند. برای D1 در Free سقف ۵ میلیون ردیف خوانده‌شده در روز، ۱۰۰٬۰۰۰ ردیف نوشته‌شده در روز، ۵۰۰ مگابایت برای هر دیتابیس و ۵ گیگابایت ذخیره‌سازی مجموع حساب درج شده است. این سهمیه‌ها نامحدود نیستند و با عبور از سقف روزانه، درخواست‌های D1 تا زمان بازنشانی سهمیه ممکن است خطا بدهند؛ محدودیت‌ها و قیمت‌ها ممکن است در آینده تغییر کنند.

### پیش‌نیاز

- حساب Cloudflare
- نصب Node.js و npm
- دسترسی ترمینال به پوشه‌ی `worker`

### مراحل در Windows PowerShell

```powershell
cd .\worker
npm install
npx wrangler login
npx wrangler d1 create noir-cafe-db
```

دستور آخر یک شناسه‌ی دیتابیس (`database_id`) چاپ می‌کند. آن مقدار را در فایل `worker/wrangler.toml` به‌جای `REPLACE_WITH_D1_DATABASE_ID` قرار دهید:

```toml
[[d1_databases]]
binding = "DB"
database_name = "noir-cafe-db"
database_id = "شناسه واقعی دیتابیس شما"
migrations_dir = "migrations"
```

سپس Migration اولیه را روی دیتابیس ابری اجرا کنید:

```powershell
npx wrangler d1 migrations apply noir-cafe-db --remote
```

### تعریف کلید مدیریت و Deploy

یک کلید تصادفی طولانی بسازید (خروجی دستور را نگه دارید و در اختیار دیگران نگذارید):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

کلید را به‌عنوان Secret ثبت کنید؛ Wrangler هنگام اجرای دستور از شما مقدار را می‌پرسد:

```powershell
npx wrangler secret put ADMIN_KEY
```

اکنون Worker را منتشر کنید:

```powershell
npx wrangler deploy
```

در خروجی، یک آدرس شبیه `https://noir-cafe-api.<your-subdomain>.workers.dev` دریافت می‌کنید. آن را در فایل `assets/js/config.js` قرار دهید:

```js
window.NOIR_CONFIG = Object.freeze({
  API_BASE_URL: 'https://noir-cafe-api.YOUR-SUBDOMAIN.workers.dev',
  CAFE_NAME: 'NOIR Café',
  CURRENCY: 'تومان',
  SERVICE_FEE_PERCENT: 5,
  LOCAL_DEMO_ADMIN_PIN: '2468'
});
```

از این پس سایت از Worker استفاده می‌کند. برای ورود به پنل مدیریت، همان کلید `ADMIN_KEY` را در فرم ورود وارد کنید؛ کلید در فایل‌های سایت قرار نمی‌گیرد و فقط در `sessionStorage` همان نشست مرورگر نگهداری می‌شود.

### تنظیم CORS

در فایل `worker/wrangler.toml` مقدار `ALLOWED_ORIGIN` به‌صورت پیش‌فرض `*` است تا راه‌اندازی اولیه ساده باشد. برای محدودکردن درخواست مرورگر به سایت خود، آن را به Origin واقعی GitHub Pages تغییر دهید، مثلاً:

```toml
[vars]
ALLOWED_ORIGIN = "https://YOUR-USERNAME.github.io"
```

اگر از دامنه‌ی سفارشی استفاده می‌کنید، Origin همان دامنه را وارد کنید. بعد از تغییر تنظیمات، دوباره `npx wrangler deploy` را اجرا کنید.

### اعلان تلگرام (اختیاری)

اگر می‌خواهید هنگام ثبت سفارش یا تغییر وضعیت، پیام به تلگرام ارسال شود:

1. با `@BotFather` یک ربات بسازید و Token آن را دریافت کنید.
2. ربات را به گروه/کانال موردنظر اضافه کنید یا یک گفت‌وگوی شخصی با آن آغاز کنید.
3. شناسه‌ی عددی Chat را از ابزار/روش مورد اعتماد خودتان به‌دست آورید.
4. در پوشه‌ی `worker` این دو Secret را تعریف کنید:

```powershell
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler deploy
```

Token و Chat ID را در `config.js`، فایل‌های ریپو یا کد سمت مرورگر قرار ندهید. اگر این دو Secret تعریف نشوند، Worker بدون اعلان تلگرام هم کار می‌کند.

---

### اجرای Worker به‌صورت محلی

برای تست API پیش از انتشار: در پوشه‌ی `worker` فرمان `npx wrangler d1 migrations apply noir-cafe-db --local` و سپس `npx wrangler dev` را اجرا کنید. آدرس پیش‌فرض Worker محلی `http://127.0.0.1:8787` است؛ در `config.js` آن را موقتاً در `API_BASE_URL` قرار دهید و رابط وب را از یک static server محلی اجرا کنید.

## ۴) مسیرها و API

| Method | Endpoint | کاربرد | دسترسی |
|---|---|---|---|
| `GET` | `/api/health` | سلامت سرویس | عمومی |
| `GET` | `/api/menu` | دریافت منوی فعال از D1 | عمومی |
| `POST` | `/api/orders` | ثبت سفارش و تولید Ticketها | عمومی، همراه اعتبارسنجی |
| `POST` | `/api/payments/demo` | ثبت نتیجه پرداخت آزمایشی | عمومی، فقط دمو |
| `GET` | `/api/orders/:number?phone=...` | پیگیری سفارش | تطبیق شماره و تلفن |
| `GET` | `/api/admin/orders` | فهرست سفارش‌ها | `X-Admin-Key` |
| `PATCH` | `/api/admin/orders/:id` | تغییر وضعیت سفارش | `X-Admin-Key` |
| `PATCH` | `/api/admin/tickets/:id` | تغییر وضعیت رسید ایستگاه | `X-Admin-Key` |

### وضعیت‌های اصلی سفارش

`received` ← ثبت شده · `preparing` ← در حال آماده‌سازی · `ready` ← آماده تحویل · `served` ← تحویل داده شد · `cancelled` ← لغو شده

### وضعیت Ticketهای کاری

`queued` ← در صف · `in_progress` ← در حال انجام · `done` ← انجام شده

## ۵) ساختار فایل‌ها

```text
noir-cafe-management/
├── index.html                    # ورودی مستقیم GitHub Pages
├── README.md
├── LICENSE
├── assets/
│   ├── css/styles.css
│   ├── js/config.js               # آدرس API و تنظیمات عمومی فرانت‌اند
│   ├── js/menu.js                 # منوی نمونه و قیمت‌ها
│   ├── js/app.js                  # تعاملات مشتری، سبد، رسید و پنل مدیریت
│   └── images/
│       ├── logo.svg
│       ├── hero-cappuccino.webp
│       └── menu/*.webp
├── docs/system-design.md          # نمودارها و طراحی سیستم
│   └── test-cases.md              # سناریوهای آزمون و معیار پذیرش
└── worker/
    ├── wrangler.toml
    ├── package.json
    ├── migrations/0001_init.sql
    └── src/index.js
```

## ۶) نکات توسعه و تحویل دانشگاهی

- قیمت و فهرست محصولات در حالت آنلاین از جدول `menu_items` در D1 خوانده می‌شود و مبلغ سفارش در Worker مجدداً محاسبه می‌شود؛ مبلغ ارسالی مرورگر مرجع قیمت سرور نیست.
- اگر محصولی اضافه/ویرایش می‌کنید، `assets/js/menu.js` را برای تجربه محلی و یک Migration جدید SQL را برای D1 به‌روزرسانی کنید؛ Migration اعمال‌شده‌ی قبلی را برای تغییرات بعدی بازنویسی نکنید.
- هنگام ثبت سفارش، رکورد سفارش، اقلام، رویداد و رسیدهای ایستگاه‌ها ذخیره می‌شوند.
- نسخه‌ی مشتری و صندوق همه‌ی اقلام را دارند؛ رسید بار فقط نوشیدنی‌ها و رسید آشپزخانه فقط خوراکی/دسرهای مربوط را شامل می‌شود.
- `ADMIN_KEY` یک Secret سمت Worker است؛ آن را در GitHub Pages یا مخزن عمومی قرار ندهید.
- PIN محلی `2468` صرفاً برای ارائه‌ی پروژه در حالت بدون Backend است و امنیت واقعی ایجاد نمی‌کند.
- قبل از استفاده‌ی واقعی در یک کسب‌وکار، احراز هویت کارکنان، کنترل دسترسی دقیق، محدودسازی نرخ درخواست، پشتیبان‌گیری، سیاست حریم خصوصی، ثبت حسابداری و اتصال به PSP رسمی باید طراحی و پیاده‌سازی شوند.

## منابع فنی

- [GitHub Pages — publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Cloudflare D1 — Getting started](https://developers.cloudflare.com/d1/get-started/)
- [Cloudflare Wrangler — D1 commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/)
- [Cloudflare D1 — Pricing and Free limits](https://developers.cloudflare.com/d1/platform/pricing/)
- [React Bits](https://reactbits.dev/) — الهام‌گیری بصری از نمونه‌های ParticleRays، GlassSurface، GooeyNav، PixelCard، ChromaGrid و MagicBento که در پیوست‌های پروژه فرستاده شده‌اند.

---

**NOIR Café** — A university demo of a modern coffee shop ordering and operations system.
