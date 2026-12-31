# مستندات استقرار

## وضعیت فعلی

**NOT VERIFIED** — فایل راهنمای `DEPLOYMENT.md` استقرار Vercel و PostgreSQL مدیریت‌شده را پیشنهاد می‌کند، اما از کد و فایل‌های این checkout نمی‌توان وجود deployment زنده، پروژه Vercel، CI workflow، تنظیمات preview یا health checks را تأیید کرد. این سند راهنما را جایگزین نمی‌کند؛ وضعیتش را ثبت می‌کند.

## اجرای محلی

دستورات تعریف‌شده در `package.json`:

- `npm run dev`: توسعه
- `npm run build`: build
- `npm run start`: اجرای build
- `npm run lint`: ESLint
- `npm run typecheck`: TypeScript بدون emit
- `npm run db:seed`: اجرای `prisma/seed.ts`

تنظیم دیتابیس از `DATABASE_URL` خوانده می‌شود. `.env.example` برای توسعه placeholder دارد. مقدار واقعی و رازها در این سند درج نمی‌شوند.

## ترتیب پیشنهادی انتشار

1. محیط‌های preview و production را با دیتابیس جدا آماده کنید.
2. secretها را در secret store میزبان تنظیم کنید.
3. `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build` را در release اجرا کنید.
4. با `npx prisma migrate deploy` migrationها را پیش از ترافیک اعمال کنید.
5. seed را فقط برای دیتابیس تازه و پس از بازبینی اجرا کنید.
6. مسیرهای اصلی auth، lesson، guest merge، review و RTL/LTR را smoke-test کنید.
7. logها، اتصال DB و rollback/backup را بررسی کنید.

این مراحل توصیه‌اند، نه شواهد اجرای production.

## وضعیت شواهد فنی

- در یادداشت audit قبلی، migrateهای دیتابیس محلی اعمال‌شده و seed verification موفق ثبت شده بود؛ به production تعمیم داده نمی‌شود.
- در همان یادداشت، typecheck/lint/build/prisma validate موفق گزارش شده، اما این نوبت تکرار نشده است.
- اجرای معمول `prisma generate` قبلاً به EPERM در جابه‌جایی query engine خورده؛ `--no-engine` موفق شده بود. علت/اثر روی CI **NOT VERIFIED**.
- مسیر `.tmp-generated-client/` و `prisma/schema-temp.prisma` در ریشه دیده شدند؛ تولیدکننده و نیاز جاری‌شان **NOT VERIFIED**.
- test script در package نیست؛ پنج فایل test وجود دارند و اجرای آن‌ها در این ممیزی انجام نشد.

## کارهای عملیاتی که هنوز مدرک ندارند

CI/CD، health endpoint، migration rollback policy، backup/restore test، alerting، log retention، CDN/cache strategy، domain/TLS و disaster recovery همگی **NOT VERIFIED**.
