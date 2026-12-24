# ☕ NOIR Café — Cloudflare Worker API

Worker عمومی پروژه: https://noir-cafe-api.game-developer-mb.workers.dev

ریپو: https://github.com/mehrdadmb2/noir-cafe-management

این پوشه API سمت سرور، تنظیمات Wrangler و Migrationهای Cloudflare D1 را نگه می‌دارد. راهنمای کامل در [README اصلی](../README.md) است.

## اجرای محلی

```powershell
cd .\worker
npm install
npm run check
npx wrangler d1 migrations apply noir-cafe-db --local
npx wrangler dev
```

Worker محلی معمولاً در `http://127.0.0.1:8787` در دسترس است. برای اتصال رابط وب محلی، آدرس محلی را موقتاً در `assets/js/config.js` قرار دهید و Origin میزبان Static را به `ALLOWED_ORIGIN` اضافه کنید.

## به‌روزرسانی Worker موجود

```powershell
npx wrangler login
npx wrangler whoami
npm run check
npx wrangler d1 migrations list noir-cafe-db --remote
npx wrangler deploy
```

**قبل از Deploy:** مقدار واقعی `database_id` مربوط به D1 فعلی را در `wrangler.toml` نگه دارید. جای‌نگهدار `REPLACE_WITH_D1_DATABASE_ID` نباید برای Deploy واقعی باقی بماند؛ دیتابیس جدید نسازید مگر آنکه عمداً قصد مهاجرت داده‌ها را داشته باشید.

## مسیرهای سلامت

- `GET /` معرفی کوتاه سرویس و مسیرهای اصلی API را نمایش می‌دهد.
- `GET /api/health` با اجرای `SELECT 1` اتصال واقعی D1 را بررسی می‌کند؛ در صورت آماده نبودن دیتابیس با HTTP 503 پاسخ می‌دهد.
- `GET /api/menu` فهرست منوی فعال را از D1 می‌خواند.

## Secrets

- `ADMIN_KEY` — کلید الزامی برای مسیرهای مدیریتی آنلاین
- `TELEGRAM_BOT_TOKEN` — اختیاری برای اعلان تلگرام
- `TELEGRAM_CHAT_ID` — اختیاری برای مقصد اعلان

هیچ‌یک از Secretها را در `wrangler.toml`، کد Frontend یا ریپوی عمومی قرار ندهید.
