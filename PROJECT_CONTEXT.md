# زمینه پروژه

## مخزن و ابزارها

- نام بسته: `turkce-plus`، خصوصی، نسخه `0.1.0`.
- Next.js `16.5.3`، React/React DOM `19.3.1`، TypeScript 5، Tailwind CSS 4، Prisma Client/CLI `6.19.3`، PostgreSQL، Geist.
- مسیرهای اصلی: `src/app` (صفحات، API و actions)، `src/components`، `src/lib`، `prisma` (schema، migrations، seed)، `public` و `artifacts`.
- دستورات package: `dev`, `build`, `start`, `lint`, `typecheck`, `db:seed`. اسکریپت `test` وجود ندارد.
- `.env.example` نمونه متغیر دیتابیس دارد. فایل `.env` محلی از خواندن/نمایش مستندات مستثنا شده تا رازها افشا نشوند.

## فایل‌های ریشه و وضعیت نگهداری

`README.md` هنوز متن راه‌اندازی create-next-app دارد و بخشی از rollout مسیر درسی را هم شرح می‌دهد؛ مرجع کامل وضعیت نیست. `DEPLOYMENT.md` چک‌لیست Vercel/PostgreSQL است و اجرای واقعی استقرار را اثبات نمی‌کند. `schema-temp.prisma` و `.tmp-generated-client/` آثار جانبی/کمکی موجود در checkout هستند؛ مالکیت و کاربرد جاری آن‌ها NOT VERIFIED است.

## داده‌های محلی و محیط

در بررسی قبلی همین کار، اتصال محلی PostgreSQL و migrationهای اعمال‌شده بررسی و seed اجرا شده بود؛ مقدار اتصال یا مشخصات حساب در این سند درج نمی‌شود. این نتیجه به محیط محلی محدود است، نه production. ریز شواهد و محدودیت‌ها در [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

## راهنمای وضعیت

`COMPLETE` یعنی شواهد کد و اعتبارسنجی متناسب با ادعا موجود؛ `PARTIAL` یعنی بخشی پیاده‌سازی شده؛ `MISSING` یعنی پیاده‌سازی‌ای پیدا نشد؛ `BROKEN` یعنی خرابی بازتولیدشده؛ `PLANNED` فقط وقتی برنامه‌ریزی صریحی ثبت شده؛ `NOT VERIFIED` یعنی شواهد کافی یا دسترسی/اجرای لازم وجود ندارد. وجود تست بدون اجرای آن، تست‌شده محسوب نمی‌شود.
