<div align="center">

# ☕ NOIR Café
### Premium Café Experience · Ordering · Reservations · Operations Suite · v1.7.3

**منوی کامل و تصویری · سفارش و پرداخت نمایشی · نقشه میزها · رزرو VIP · پنل‌های کارکنان · داشبورد تحلیلی · اجرای سبک و موبایل‌محور**

[![GitHub Pages](https://img.shields.io/website?url=https%3A%2F%2Fmehrdadmb2.github.io%2Fnoir-cafe-management%2F&label=GitHub%20Pages&logo=github&style=for-the-badge)](https://mehrdadmb2.github.io/noir-cafe-management/)
[![Worker API](https://img.shields.io/website?url=https%3A%2F%2Fnoir-cafe-api.game-developer-mb.workers.dev%2Fapi%2Fhealth&label=Worker%20%2B%20D1&logo=cloudflare&style=for-the-badge)](https://noir-cafe-api.game-developer-mb.workers.dev/api/health)
[![Quality Gate](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/quality-checks.yml/badge.svg?branch=main)](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/quality-checks.yml)
[![API Monitor](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/api-monitor.yml/badge.svg?branch=main)](https://github.com/mehrdadmb2/noir-cafe-management/actions/workflows/api-monitor.yml)

[![Stars](https://img.shields.io/github/stars/mehrdadmb2/noir-cafe-management?style=social)](https://github.com/mehrdadmb2/noir-cafe-management/stargazers)
[![Forks](https://img.shields.io/github/forks/mehrdadmb2/noir-cafe-management?style=social)](https://github.com/mehrdadmb2/noir-cafe-management/network/members)
[![Issues](https://img.shields.io/github/issues/mehrdadmb2/noir-cafe-management?color=bd8cbe)](https://github.com/mehrdadmb2/noir-cafe-management/issues)
[![Last Commit](https://img.shields.io/github/last-commit/mehrdadmb2/noir-cafe-management?color=8b6bb3)](https://github.com/mehrdadmb2/noir-cafe-management/commits/main)
[![Languages](https://img.shields.io/github/languages/count/mehrdadmb2/noir-cafe-management?color=4aa69e)](https://github.com/mehrdadmb2/noir-cafe-management)
[![Repo Size](https://img.shields.io/github/repo-size/mehrdadmb2/noir-cafe-management?color=cb9d69)](https://github.com/mehrdadmb2/noir-cafe-management)
[![Version](https://img.shields.io/badge/version-v1.7.3-c99be8?style=flat-square)](CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-77bd98?style=flat-square)](LICENSE)

<div align="center"><img src="assets/images/social-preview-v1.7.0.jpg" alt="NOIR Café social preview" width="100%" /></div>

**🌐 Live Website:** [mehrdadmb2.github.io/noir-cafe-management](https://mehrdadmb2.github.io/noir-cafe-management/)  ·  **⚡ API:** [noir-cafe-api.game-developer-mb.workers.dev](https://noir-cafe-api.game-developer-mb.workers.dev)

</div>

---


## 🛒 اصلاح پنجره شخصی‌سازی محصول — v1.7.2

- گزینه‌های شخصی‌سازی محصول (اندازه، دما، شیر، افزودنی‌ها و یادداشت باریستا) اکنون در یک ناحیه اسکرولی مستقل قرار دارند.
- قیمت و دکمه «افزودن به سبد» در Footer ثابت پنجره باقی می‌مانند و با طولانی‌شدن گزینه‌ها از قاب خارج نمی‌شوند.
- ارتفاع پنجره بر اساس `dvh` و Safe Area دستگاه تنظیم شده؛ در موبایل، عرض کم و حالت افقی کوتاه نیز چیدمان جداگانه دارد.
- اسکرول لمسی، اسکرول‌بار ظریف، تمرکز صفحه‌کلید و ناحیه قابل کلیک دکمه بهبود یافته است.
- برای این اصلاح هیچ Migration دیتابیس لازم نیست.

## ✨ یکدست‌سازی نهایی کارت‌ها و چیدمان — v1.7.1

- اضافه‌شدن `assets/css/layout-polish.css` پس از تمام لایه‌های قبلی تا شعاع گوشه‌ها، حاشیه داخلی، فاصله متن‌ها و اندازه کارت‌ها در تمام صفحات یکپارچه شود.
- حذف ظاهر کارت ناخواسته از تیترهای سکشن؛ تیترها دیگر مثل یک کادر مستطیلی بدون Padding رندر نمی‌شوند.
- اصلاح کارت‌های دسترسی سریع، ویژگی‌های خدمات، محصولات منو، داستان کافه، گردش سفارش، پیگیری و Footer با شعاع‌ها و فاصله‌های هماهنگ.
- بازچینی منو برای دسکتاپ، تبلت و موبایل؛ تصاویر با نسبت ثابت، متن محصول با تعداد خط کنترل‌شده و دکمه افزودن با عرض قابل لمس.
- در موبایل، کارت‌های فشرده به یک ستون در عرض‌های بسیار کم تبدیل می‌شوند؛ متن فارسی در وسط کلمه شکسته نمی‌شود و عناصر از قاب صفحه بیرون نمی‌زنند.
- فاصله و Padding فرم‌ها، انتخاب میز، سبد خرید و Modalها افزایش یافته تا نوشته‌ها به لبه‌ها نچسبند.
- نسخه پروژه و Worker به `1.7.1` ارتقا یافت؛ هیچ تغییری در Schema یا Migration دیتابیس وجود ندارد.

**انتشار:** تمام فایل‌های ZIP را در ریشه ریپو جایگزین کن و GitHub Pages را روی `main / root` نگه دار؛ برای این به‌روزرسانی، Migration تازه لازم نیست.

## ✨ به‌روزرسانی نهایی طراحی و تجربه کاربری v1.7.0

- Checkout در حالت Demo اگر Worker یا ساختار D1 به‌روز نباشد، پس از خطای قابل‌بازیابی در همان مرورگر ادامه می‌دهد؛ خطاهای واقعی تعارض میز (409) همچنان به مشتری نمایش داده می‌شوند.
- Health Check اکنون علاوه بر `SELECT 1`، ستون‌های ضروری سفارش، رزرو، میز و Ticket را هم بررسی می‌کند و در صورت ناقص بودن ساختار، وضعیت `schema: not_ready` و راهنمای اجرای Migrationها را برمی‌گرداند.
- لایه‌های گلس‌مورفی متن‌ها و فرم‌ها تقویت شده‌اند؛ Blur تکراری کارت‌ها حذف شده تا هزینه ترکیبی HoloMosaic و backdrop-filter کمتر شود.
- وضعیت رزرو/سفارش محلی همین مرورگر در برابر پاسخ قدیمی «میز آزاد» از API حفظ می‌شود.
- Timeout درخواست‌های API به ۴٫۸ ثانیه کاهش یافته تا در قطعی شبکه، نسخه نمایشی محلی سریع‌تر فعال شود؛ پایش دوره‌ای نیز سلامت Schema دیتابیس را الزام می‌کند.
- متادیتای Open Graph/Twitter کامل‌تر شده و تصویر نسخه‌دار `social-preview-v1.7.0.jpg` برای عبور از Cache پیش‌نمایش لینک استفاده می‌شود.
- فایل `.nojekyll` در ریشه باقی مانده تا Quality Check و GitHub Pages هر دو بدون خطای قبلی اجرا شوند.


## ✨ تغییرات نهایی رابط و تعاملات v1.7.0

- ساعت زنده با تاریخ شمسی در منطقه زمانی `Asia/Tehran` در هدر صفحه مشتری، رزرو، پیگیری و تمام محیط‌های کاری نمایش داده می‌شود.
- میانبر کارکنان در هدر و در یک منوی کم‌حجم قرار گرفته است؛ لینک‌های کارکنان وارد ناوبری اصلی مشتری نشده‌اند.
- کارت‌ها و بخش‌ها هنگام ورود به محدوده دید با حرکت کوتاه و بدون Blur ظاهر می‌شوند؛ در دسکتاپ نور نشانگر فقط روی کارت زیر موس حرکت می‌کند.
- کنترل دسته‌بندی‌ها و انتخاب‌ها از الگوی JellyRadio و RubberSegment، دکمه‌های ثبت از FoldSend، پیام وضعیت عملیات از ThoughtLine، کارت‌ها از MagicBento/GlassSurface و KPIهای عددی از Counter الهام گرفته‌اند؛ همه با Vanilla JS/CSS پیاده‌سازی شده‌اند و نصب React یا Build لازم نیست.
- TimeWheel رزرو با اسکرول/لمس و صفحه‌کلید کار می‌کند و مقدار انتخابی را به فرم و تازه‌سازی نقشه متصل می‌کند.
- چیدمان‌های منو، رزرو، نقشه و پنل‌ها در عرض‌های کوچک اصلاح شده‌اند؛ متن‌ها اجازه شکستن کنترل‌شده دارند و کارت‌ها از محدوده صفحه بیرون نمی‌زنند.
- HoloMosaic تنها پس‌زمینه‌ی متحرک باقی مانده است؛ برای جلوگیری از افت فریم، افکت‌های جدید فقط از تغییر opacity/transform استفاده می‌کنند و حلقه‌ی Canvas/WebGL دیگری اضافه نشده است.
- فایل `.nojekyll` در ریشه قرار دارد و تصویر/متادیتای اشتراک‌گذاری به `social-preview-v1.7.0.jpg` تغییر کرده است.

**بدون Migration جدید:** برای v1.7.0 تغییر ساختار D1 لازم نیست؛ `database_id` واقعی موجود در `worker/wrangler.toml` را حفظ کن.

## ✨ درباره NOIR Café

**NOIR Café** یک سامانه چندصفحه‌ای برای شبیه‌سازی مدیریت یک کافی‌شاپ حرفه‌ای است؛ مشتری می‌تواند منو را مرور کند، هر محصول را شخصی‌سازی کند، سفارش بیرون‌بر یا حضوری بسازد، از روی نقشه میز و صندلی انتخاب کند، فضای VIP رزرو کند و رسید بگیرد. سفارش پس از ثبت، به Ticketهای مستقل صندوق، بار و آشپزخانه تقسیم می‌شود و وضعیت آماده‌سازی تا تحویل به مشتری در صفحه‌های اختصاصی کارکنان دنبال می‌شود.

این پروژه برای ارائه دانشگاهی درس **مهندسی نرم‌افزار ۲** آماده شده و با هدف اجرای رایگان در GitHub Pages و Cloudflare Workers طراحی شده است.

<div align="center">
  <img src="assets/images/cafe-interior.webp" alt="NOIR Café luxury interior with aquarium, windows and bar" width="96%" />
  <br/>
  <sub>فضای سینمایی اختصاصی NOIR Café · تصویر بهینه‌شده WebP</sub>
</div>

| لایه | فناوری / مسئولیت |
|---|---|
| 🌐 Customer & Staff UI | HTML5 · CSS3 · Vanilla JavaScript · Persian RTL |
| 🎨 Visual System | React Bits HoloMosaic · کاشی‌های طیفی و فلزی · WebGL2 محدودشده به FPS/DPR · بدون تصویر پس‌زمینه |
| ⚡ API | Cloudflare Workers · Wrangler |
| 🗄️ Database | Cloudflare D1 · SQLite migrations |
| 🚀 Hosting | GitHub Pages · repository root (`index.html`) |
| 📊 Analytics | SVG charts · operational KPIs · category distribution |
| 🧾 Payment | درگاه کاملاً نمایشی؛ بدون تراکنش واقعی |
| 🤖 Notifications | Telegram Bot API · HTML formatting · inline dashboard shortcuts |
| 📱 Responsive | Desktop · Tablet · Mobile |

## 🧯 عیب‌یابی سفارش، نقشه و اتصال D1

**۱) وضعیت واقعی API و Schema را بررسی کن** — پس از Deploy باید `status: ok`، `database: connected` و `schema: ready` ببینی:

```powershell
Invoke-RestMethod "https://noir-cafe-api.game-developer-mb.workers.dev/api/health"
```

اگر `schema: not_ready` یا HTTP 503 دریافت شد، از پوشه `worker` و با حفظ `database_id` واقعی دیتابیس اجرا کن:

```powershell
npx wrangler d1 migrations list noir-cafe-db --remote
npx wrangler d1 migrations apply noir-cafe-db --remote
npx wrangler deploy
```

**۲) تفاوت سفارش محلی و سروری** — در حالت Demo اگر Worker یا ساختار D1 در دسترس نباشد، Checkout می‌تواند در همان مرورگر سفارش نمایشی محلی بسازد تا جریان ارائه متوقف نشود؛ این سفارش محلی بین دستگاه‌ها همگام نمی‌شود. برای ثبت مشترک، Health باید `schema: ready` نشان دهد.

**۳) نقشه سالن** — نقشه ابتدا از ۲۰ میز محلی ساخته می‌شود و سپس وضعیت سرور را دریافت می‌کند. در صورت قطع API، انتخاب/رزرو محلی در همان مرورگر کار می‌کند؛ برای هماهنگی واقعی رزرو بین چند دستگاه، Worker و D1 باید آماده باشند.

**۴) پیش‌نمایش لینک** — تصویر اشتراک‌گذاری با URL نسخه‌دار منتشر می‌شود. برای درخواست کارت تازه از سرویس‌هایی که پیش‌نمایش URL را Cache می‌کنند، این لینک را هم می‌توانی آزمایش کنی: `https://mehrdadmb2.github.io/noir-cafe-management/?preview=1.7.0`؛ بعضی پیام‌رسان‌ها ممکن است کارت قبلی را تا زمان به‌روزرسانی Cache نگه دارند.

## 🚀 لینک‌های مستقیم

| محیط | لینک |
|---|---|
| صفحه اصلی مشتری | [NOIR Café](https://mehrdadmb2.github.io/noir-cafe-management/) |
| منو | [Menu](https://mehrdadmb2.github.io/noir-cafe-management/menu.html) |
| رزرو و انتخاب گرافیکی میز | [Reserve a Table](https://mehrdadmb2.github.io/noir-cafe-management/reserve.html) |
| پیگیری سفارش | [Order Tracking](https://mehrdadmb2.github.io/noir-cafe-management/track.html) |
| مدیریت مرکزی | [Admin Dashboard](https://mehrdadmb2.github.io/noir-cafe-management/admin.html) |
| صندوق | [Cashier Workspace](https://mehrdadmb2.github.io/noir-cafe-management/cashier.html) |
| بار و باریستا | [Bar Workspace](https://mehrdadmb2.github.io/noir-cafe-management/bar.html) |
| آشپزخانه | [Kitchen Workspace](https://mehrdadmb2.github.io/noir-cafe-management/kitchen.html) |
| گارسون | [Waiter Workspace](https://mehrdadmb2.github.io/noir-cafe-management/waiter.html) |
| پذیرش و مدیریت سالن | [Host Workspace](https://mehrdadmb2.github.io/noir-cafe-management/host.html) |
| سلامت API و D1 | [Worker Health](https://noir-cafe-api.game-developer-mb.workers.dev/api/health) |

صفحه اصلی برای مشتری طراحی شده است؛ مسیرهای کارکنان در بخش جمع‌شونده «دسترسی کارکنان» در انتهای صفحه قرار دارند و در ناوبری اصلی یا محتوای اولیه نمایش داده نمی‌شوند. کارکنان برای دسترسی سریع می‌توانند همان فهرست مخفی را باز کنند.

## ☕ منوی مشتری

**۵۲ محصول فعال در ۱۶ دسته‌بندی**؛ هر محصول دارای تصویر محلی، توضیح، قیمت به تومان، ایستگاه آماده‌سازی و زمان تخمینی است.

| گروه | دسته‌ها و نمونه‌ها |
|---|---|
| ☕ قهوه و اسپرسو | اسپرسو، دبل، ریسترتو، آمریکانو، کاپوچینو، لاته، فلت‌وایت، کورتادو، موکا، کارامل ماکیاتو، اسپانیش لاته |
| 🫗 قهوه دمی | V60، فرنچ پرس |
| 🧊 قهوه سرد | کلدبرو، آیس‌لاته، آیس‌آمریکانو، اسپرسو تونیک |
| 🔥 نوشیدنی گرم | هات‌چاکلت، چای لاته |
| 🍵 چای و دمنوش | ارل‌گری، ماسالا، چای ترش |
| 🍃 ماچا | آیس ماچا، ماچا لاته گرم |
| 🥤 فراپه و اسموتی | فراپه کارامل و موکا، اسموتی بری و انبه، میلک‌شیک وانیل |
| 🍹 ماکتیل | موهیتو بدون الکل، ماکتیل بری |
| 🍰 کیک و شیرینی | براونی، ردولوت، کیک هویج، کیک پسته‌ای |
| 🍮 چیزکیک و دسر | چیزکیک پسته، لوتوس و بلوبری، تیرامیسو، تارت لیمو |
| 🥐 شیرینی و نانوایی | کروسان، رول دارچین، ماکارون |
| 🍳 صبحانه و برانچ | پنکیک میوه‌ای، تست آووکادو |
| 🥪 غذای سبک | پنینی کلاسیک، پنینی مرغ، کروسان بوقلمون، کلاب ساندویچ، سالاد سزار |

تصاویر منو داخل `assets/images/menu/` قرار دارند و برای بارگذاری به میزبان تصویر خارجی وابسته نیستند.

<div align="center"><img src="docs/menu-contact-sheet.jpg" alt="NOIR Café menu photography contact sheet" width="760" /></div>

## 🪑 نقشه سالن، میزها و رزرو VIP

نقشه میزها یک تصویر ثابت نیست؛ میزها و صندلی‌ها از داده‌های `floorplan-data.js` ساخته می‌شوند و در صورت اتصال Worker از D1 به‌روزرسانی می‌شوند.

**۲۰ میز فعال در ۶ فضای کافه:**

- 🛋️ سالن اصلی
- 🌇 کنار پنجره و نمای شهر
- 🐠 کنار آکواریوم
- 🌿 تراس روباز
- ✦ لانژ VIP
- ☕ کانتر بار

مشتری تاریخ، ساعت، تعداد مهمان، مدت حضور، میز و صندلی را انتخاب می‌کند. سیستم ظرفیت میز، رزروهای هم‌پوشان، وضعیت اشغال و هزینه خدمات فضای ویژه را بررسی می‌کند. در حالت محلی نیز نقشه بلافاصله از داده‌های داخلی رندر می‌شود و منتظر API نمی‌ماند.

## 🛍️ چرخه سفارش تا تحویل

1. مشتری محصولات را انتخاب می‌کند و اندازه، دما، نوع شیر، افزودنی و یادداشت هر محصول را تعیین می‌کند.
2. برای سفارش حضوری، انتخاب میز و صندلی از نقشه الزامی است؛ برای بیرون‌بر، میز لازم نیست و آدرس/محل تحویل اختیاری است.
3. Worker قیمت محصولات، هزینه افزودنی‌ها، سرویس و هزینه میز VIP را از D1 دوباره محاسبه می‌کند.
4. سفارش به Ticketهای مستقل صندوق، بار و آشپزخانه تقسیم می‌شود.
5. هر ایستگاه زمان هدف، زمان سپری‌شده و دکمه شروع/تکمیل مستقل دارد.
6. پس از تکمیل Ticketهای تولید، سفارش برای تحویل گارسون یا پیشخوان آماده می‌شود.
7. مشتری رسید قابل چاپ دریافت می‌کند و می‌تواند وضعیت سفارش را با شماره سفارش و تلفن پیگیری کند.

```mermaid
flowchart TD
  A[Customer Menu] --> B[Cart & Customization]
  B --> C{Fulfillment}
  C -->|Dine In| D[Interactive Table & Seat Map]
  C -->|Takeaway| E[Pickup / Delivery Details]
  D --> F[Server Price & Capacity Validation]
  E --> F
  F --> G[Demo Payment]
  G --> H[Order + Customer Receipt]
  H --> I[Cashier Ticket]
  H --> J[Bar Ticket]
  H --> K[Kitchen Ticket]
  J --> L[Production Updates]
  K --> L
  L --> M[Ready for Handoff]
  M --> N[Waiter / Counter]
  N --> O[Served]
```

**زمان‌بندی:** برای هر محصول `prep_minutes` ذخیره می‌شود؛ زمان بار و آشپزخانه جداگانه محاسبه می‌شود و ETA سفارش بر مبنای ایستگاه کندتر به‌علاوه زمان هماهنگی برآورد می‌شود. گذشت زمان به‌تنهایی Ticket را تکمیل نمی‌کند؛ کارکنان باید انجام کار را ثبت کنند.

## 🧑‍🍳 محیط‌های اختصاصی کارکنان

| صفحه | ابزارهای اصلی |
|---|---|
| `admin.html` | KPI، فروش، میانگین فاکتور، ترکیب دسته‌ها، محصولات محبوب، سفارش‌های اخیر، ظرفیت میز و رزرو |
| `cashier.html` | پرداخت‌های در انتظار، تسویه، رسید و وضعیت تراکنش |
| `bar.html` | نوشیدنی‌های گرم/سرد، سفارشی‌سازی، تایمر و Ticket باریستا |
| `kitchen.html` | کیک، شیرینی، دسر، صبحانه و غذای سبک |
| `waiter.html` | سفارش آماده، میز/صندلی و ثبت تحویل |
| `host.html` | رزروها، پذیرش مهمان، ظرفیت و مدیریت سالن |

### 🔓 حالت نمایشی بدون رمز

در نسخه دانشگاهی، `DEMO_MODE=true` است؛ پنل‌ها بدون رمز باز می‌شوند و Worker نیز مسیرهای مدیریتی را در حالت نمایشی می‌پذیرد. **این حالت عمومی و فاقد احراز هویت است؛ از اطلاعات واقعی مشتری، شماره تماس واقعی یا تراکنش واقعی استفاده نکن.** برای استفاده عملیاتی باید `DEMO_MODE=false` شود، `ADMIN_KEY` به‌صورت Cloudflare Secret تنظیم گردد و مجوز هر نقش به‌صورت جداگانه پیاده‌سازی شود.

## 📊 داشبورد مدیریتی

الگوی چیدمان از نمونه داشبورد ارسالی الهام گرفته شده است: سایدبار ثابت، هدر فیلتر/وضعیت، کارت‌های KPI، نمودار روند فروش، نمودار دونات دسته‌ها، محصولات برتر، جدول سفارش‌های اخیر، عملکرد ایستگاه‌ها و ظرفیت سالن.

- فروش پرداخت‌شده و میانگین فاکتور از سفارش‌های واقعی D1 محاسبه می‌شوند.
- سهم دسته‌ها از اقلام ثبت‌شده در سفارش‌ها استخراج می‌شود.
- برآورد سود با فرض هزینه عملیاتی ۳۸٪ فقط برای نمایش آموزشی است و داده حسابداری واقعی نیست.
- در صورت قطعی API، پنل به داده‌های محلی همین مرورگر برمی‌گردد و هشدار «LOCAL DEMO» نشان می‌دهد.

## ✨ سیستم بصری و عملکرد

پس‌زمینه‌ی تمام صفحات مشتری و کارکنان فقط از افکت **HoloMosaic از React Bits** ساخته شده است: کاشی‌های فلزی، شکست نور طیفی، درخشش و واکنش ملایم به نشانگر در صفحات مشتری؛ هیچ عکس، ویدئو، ذره‌پاشی، پرده‌ی CSS یا لایه‌ی Ambient دیگری پشت محتوا قرار نمی‌گیرد. برای حفظ روانی پنل‌ها، صفحات کارکنان همان HoloMosaic را با پروفایل کم‌هزینه اجرا می‌کنند: ۶ فریم در ثانیه، DPR حداکثر ۰٫۲۶ و بدون تعامل نشانگر/کلیک.

- **HoloMosaic:** پورت مستقیم منطق Shader به Vanilla JS/WebGL2؛ بدون React runtime و بدون Build. فایل‌های پیاده‌سازی: `assets/js/holo-mosaic.js` و `assets/css/holo-mosaic.css`؛ تنظیمات رنگ، متریال، طیف، کاشی و تعامل از پرامپت ارائه‌شده پیروی می‌کنند؛ صفحات کارکنان با پروفایل رندر کم‌هزینه اجرا می‌شوند.
- **Performance Guard:** حداکثر ۱۶ FPS دسکتاپ و ۱۰ FPS موبایل برای صفحات مشتری؛ ۶ FPS و DPR حداکثر ۰٫۲۶ برای صفحات کارکنان؛ زمان‌بندی محدودشده، DPR تطبیقی و توقف در تب مخفی.
- **Fallback:** در مرورگر فاقد WebGL2، زمینه‌ی تاریک با شبکه‌ی سرامیکی ثابت و بدون تصویر نمایش داده می‌شود.
- **Glass Panels:** پنل‌های محدود و بدون `backdrop-filter` سنگین.
- **Activity Ribbon / Time Selector:** نمودار SVG و انتخابگر زمان سبک.
- **Reduced Motion:** احترام به `prefers-reduced-motion`.

تصاویر کافه و منو فقط در بخش‌های محتوایی و کارت محصولات دیده می‌شوند؛ نه به‌عنوان پس‌زمینه‌ی صفحه.

## 📲 تلگرام: اعلان‌های جزئیات‌دار

با تنظیم Secret توکن و فهرست چندگیرنده، هر اعلان سفارش، رزرو و پرداخت به تمام چت‌های تنظیم‌شده ارسال می‌شود:

- اطلاعات مشتری، تلفن قابل کپی و کد سفارش در `monospace`
- روش دریافت، میز، صندلی، فضای سالن و آدرس بیرون‌بر
- تمام اقلام، تعداد، اندازه، دما، نوع شیر، افزودنی‌ها و یادداشت هر محصول
- جمع اقلام، هزینه سرویس، هزینه فضای VIP و مبلغ نهایی در بلوک `pre`
- توضیحات مشتری در قالب `blockquote`
- زمان آماده‌سازی، وضعیت پرداخت و دکمه‌های میانبر داشبورد/صندوق/بار/آشپزخانه

پیام با `parse_mode=HTML` ساخته می‌شود و ورودی مشتری قبل از درج در HTML تلگرام Escape می‌شود.

## 🧰 معماری فنی

```text
Customer / Staff Browser
          │
          ▼
GitHub Pages (Static HTML/CSS/JS)
          │ HTTPS + CORS
          ▼
Cloudflare Worker (Wrangler)
       ┌──┴───────────┐
       ▼              ▼
Cloudflare D1     Telegram Bot API
(SQLite)          (Optional)
```

### جداول D1

`menu_items` · `cafe_tables` · `reservations` · `orders` · `order_items` · `tickets` · `payments` · `order_events`

Migration `0006_order_service_window.sql` زمان سرو داخل کافه (`service_date`, `service_time`, `occupancy_minutes`) را به سفارش اضافه می‌کند؛ آزاد/رزرو/اشغال بودن میز بر اساس هم‌پوشانی همین بازه با رزرو و سفارش فعال محاسبه می‌شود، نه بر اساس صرفاً زمان ایجاد رکورد. سفارش آنلاینِ پرداخت‌نشده فقط ۱۰ دقیقه نگهداری موقت دارد؛ پرداخت دیرهنگام پیش از تأیید دوباره وضعیت میز را کنترل می‌کند تا دو سفارش روی یک میز ثبت نشوند.

### API

| Endpoint | کاربرد |
|---|---|
| `GET /api/health` | سلامت Worker و اتصال واقعی D1 با `SELECT 1` |
| `GET /api/menu` | منوی فعال و قیمت‌ها |
| `GET /api/floorplan?date=...&time=...&party=...` | وضعیت میزها، ظرفیت، رزرو و اشغال |
| `POST /api/reservations` | ثبت رزرو و کنترل هم‌پوشانی |
| `POST /api/orders` | قیمت‌گذاری سمت سرور و ساخت سفارش/Ticket |
| `POST /api/payments/demo` | شبیه‌سازی موفق/ناموفق بودن پرداخت |
| `GET /api/orders/{number}?phone=...` | پیگیری مشتری |
| `GET /api/admin/orders` | سفارش‌ها و Ticketها |
| `GET /api/admin/reservations` | رزروها |
| `GET /api/admin/analytics` | KPI و داده‌های نمودار |
| `PATCH /api/admin/orders/{id}` | تغییر وضعیت سفارش/پرداخت |
| `PATCH /api/admin/tickets/{id}` | شروع یا تکمیل Ticket |
| `PATCH /api/admin/reservations/{id}` | تغییر وضعیت رزرو |

شرح درخواست/پاسخ‌ها در [docs/api-reference.md](docs/api-reference.md) آمده است.

## 🧪 تست و CI

### Quality Gate

Workflow در `.github/workflows/quality-checks.yml` با هر Push، Pull Request و به‌صورت روزانه موارد زیر را بررسی می‌کند:

- Syntax همه فایل‌های JavaScript و Moduleهای Worker
- وجود تمام صفحه‌ها، تصاویر منو و ارجاع‌های محلی HTML
- یکتایی ۵۲ محصول و اتصال تصویر هر محصول
- اجرای زنجیره کامل Migrationهای D1 در SQLite موقت
- تعداد ۲۰ میز، ۱۶ دسته و ستون `delivery_address`
- تنظیم URL واقعی API و حالت نمایشی

### API Monitor

Workflow در `.github/workflows/api-monitor.yml` هر ۳۰ دقیقه سلامت Worker/D1، تعداد محصولات API و تعداد میزهای Floorplan را بررسی می‌کند.

اجرای دستی تست‌ها در محیط توسعه:

```powershell
node scripts/check-project.mjs
python scripts/check-database.py
cd worker
npm run check
```

## ⚙️ راه‌اندازی و انتشار

### 1) GitHub Pages

`index.html` در ریشه پروژه قرار دارد؛ Build لازم نیست.

1. تمام محتویات ZIP را در ریشه شاخه `main` قرار بده.
2. به `Settings → Pages` برو.
3. `Deploy from a branch` را انتخاب کن.
4. Branch: `main` و Folder: `/(root)` را تنظیم کن.
5. Save را بزن.

### 2) Cloudflare D1 و Worker

**مهم:** اگر Worker فعلی Deploy شده، شناسه واقعی D1 را حفظ کن. Placeholder `REPLACE_WITH_D1_DATABASE_ID` در نسخه عمومی مخزن باید با شناسه موجود حساب تو جایگزین شده باشد؛ دیتابیس جدید نساز و داده‌های قبلی را حذف نکن.

```powershell
cd .\worker
npm install
npx wrangler login
npx wrangler d1 migrations list noir-cafe-db --remote
npx wrangler d1 migrations apply noir-cafe-db --remote
npx wrangler deploy
```

در نسخه ۱.۵.۱ تغییر ساختاری جدیدی در D1 لازم نیست؛ این زنجیره از قبل نصب شده است: `0003_delivery_contact.sql` (اطلاعات تماس/آدرس بیرون‌بر)، `0004_order_idempotency.sql` (جلوگیری از سفارش تکراری)، `0005_reservation_idempotency.sql` (جلوگیری از رزرو تکراری) و `0006_order_service_window.sql` (بازه زمانی اشغال میز). برای این نسخه فقط Worker را Deploy کن و دیتابیس فعلی را نگه دار.

### 3) تنظیم Secretهای تلگرام (اختیاری)

```powershell
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_IDS
npx wrangler deploy
```

هنگام اجرای دستور دوم، این مقدار نمونه را در ورودی Secret قرار بده (شناسه‌های خودت را جایگزین کن):

```text
123456789,-1001234567890,987654321
```

`TELEGRAM_CHAT_IDS` بر Secret قدیمی `TELEGRAM_CHAT_ID` اولویت دارد؛ اگر فهرست جدید تنظیم شده باشد، فقط مقصدهای داخل همان فهرست اعلان می‌گیرند. اگر فهرست جدید خالی/تعریف‌نشده باشد، Secret قدیمی تک‌گیرنده همچنان کار می‌کند.

### 4) Originهای مجاز

در `worker/wrangler.toml` مقدار `ALLOWED_ORIGIN` شامل Origin اصلی GitHub Pages و آدرس‌های رایج توسعه محلی است. برای دامنه سفارشی، Origin دقیق را اضافه کن.

## 🔐 مرزهای نسخه نمایشی

- پرداخت صرفاً شبیه‌سازی است؛ هیچ PSP یا بانک واقعی متصل نیست.
- حالت بدون رمز برای دمو عمومی است و نباید برای داده مشتری واقعی استفاده شود.
- fallback محلی فقط در همان مرورگر/دستگاه قابل مشاهده است و با D1 همگام نیست.
- اعلان تلگرام فقط زمانی ارسال می‌شود که Worker در دسترس باشد و `TELEGRAM_BOT_TOKEN` و دست‌کم یک مقصد معتبر در `TELEGRAM_CHAT_IDS` (یا در صورت تعریف‌نشدن آن، Secret قدیمی `TELEGRAM_CHAT_ID`) تنظیم شده باشند.
- برای تولید واقعی: احراز هویت چندنقشی، محدودیت نرخ، سیاست حریم خصوصی، بکاپ D1، اعتبارسنجی ضدتقلب و درگاه پرداخت رسمی لازم است.

## 📚 مستندات

- [معماری و نمودارهای مهندسی نرم‌افزار](docs/system-design.md)
- [مرجع API](docs/api-reference.md)
- [راهنمای عملیات ایستگاه‌ها](docs/operations-handbook.md)
- [سناریوهای تست](docs/test-cases.md)
- [تاریخچه نسخه‌ها](CHANGELOG.md)

## 📄 مجوز

این پروژه تحت مجوز [MIT](LICENSE) منتشر شده است.

<div align="center">

**NOIR Café — Coffee · Slow Down · Repeat** ☕

ساخته‌شده برای تجربه‌ای فراتر از یک فنجان قهوه.

</div>


## 💳 Checkout / Payment Fix — v1.7.3

- Add the missing `#toastRegion` mount to the customer homepage.
- Lazily create a toast mount if a page template does not include one. A notification rendering failure can no longer interrupt checkout, local-demo fallback, payment confirmation, or receipt display.
- Guard the reservation page toast helper against a missing mount as well.
- Cache-bust the updated checkout script.
