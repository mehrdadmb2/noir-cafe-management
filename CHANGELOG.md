# Changelog

## [1.1.0] - 2026-12-24

### Added
- اتصال Frontend به Worker واقعی `noir-cafe-api.game-developer-mb.workers.dev`.
- صفحه معرفی API در مسیر ریشه `/`.
- Health check واقعی D1 با `SELECT 1` و پاسخ HTTP 503 در حالت آماده‌نبودن دیتابیس.
- CORS allowlist چند-Origin برای GitHub Pages و محیط‌های توسعه محلی.
- نشانگرهای پویا برای Repository، GitHub Pages، Worker و GitHub Actions در README.
- GitHub Actions برای بررسی کیفیت فایل‌ها و پایش دوره‌ای API.
- اسکریپت بررسی فایل‌ها، Syntax جاوااسکریپت و Migration دیتابیس.
- پیش‌نمایش موبایل در مستندات.

### Changed
- بازنویسی README با راهنمای عملیاتی، معماری، جریان سفارش و مرجع API.
- به‌روزرسانی راهنمای Worker و نکات حفظ شناسه دیتابیس D1.
