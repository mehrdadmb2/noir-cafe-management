# NOIR Café Worker API

این پوشه API سمت سرور و Migration دیتابیس D1 را نگه می‌دارد. راهنمای کامل استقرار، Secrets، CORS و اتصال به GitHub Pages در فایل [`../README.md`](../README.md) قرار دارد.

## اجرای محلی Worker

```powershell
cd .\worker
npm install
npx wrangler d1 migrations apply noir-cafe-db --local
npx wrangler dev
```

Worker محلی معمولاً روی `http://127.0.0.1:8787` اجرا می‌شود. برای اجرای رابط وب در کنار آن، سایت را با یک static server اجرا کنید و مقدار `API_BASE_URL` در `assets/js/config.js` را موقتاً روی همان آدرس قرار دهید. برای تست endpoint سلامت از مسیر `/api/health` استفاده کنید.

## Secretها

- `ADMIN_KEY` — الزامی برای endpointهای مدیریتی در محیط آنلاین
- `TELEGRAM_BOT_TOKEN` — اختیاری
- `TELEGRAM_CHAT_ID` — اختیاری

هیچ‌کدام را در `wrangler.toml` یا فایل‌های عمومی فرانت‌اند ننویسید.
