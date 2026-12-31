# گزارش اعتبارسنجی فنی

## محدوده و قاعده گزارش

این گزارش نتایج اجرای baseline در 2026-12-31 را ثبت می‌کند. مقدارهای محرمانه فایل `.env` در گزارش چاپ یا ثبت نشده‌اند. چند فرمان در sandbox عادی به‌دلیل محدودیت spawn/شبکه شکست اولیه داشتند؛ همان بررسی‌ها در محیط مجازشده یا با engine محلی موجود دوباره اجرا شدند.

## نتیجه‌ها

| بررسی | نتیجه مستند | وضعیت فعلی | محدوده |
|---|---|---|---|
| `npm run typecheck` | اجرا شد؛ exit code 0 | COMPLETE برای این اجرا | checkout جاری؛ `tsc --noEmit` |
| `npm run lint` | اجرا شد؛ exit code 0 | COMPLETE برای این اجرا | ESLint بدون خطا |
| `npm run build` | sandbox اول EPERM؛ اجرای مجازشده موفق و exit code 0 | COMPLETE برای این اجرا | build و static page generation موفق |
| `npx prisma validate` | schema engine محلی مشخص شد؛ schema معتبر، exit code 0 | COMPLETE برای این اجرا | درخواست اولیه به علت مسدودبودن شبکه برای دانلود engine شکست خورد |
| `npx prisma generate` معمولی | خطای EPERM تاریخی در جابه‌جایی query engine گزارش شده | NOT VERIFIED در این مرحله | generate اجرا نشد؛ build جاری موفق است |
| DB محلی و migrationها | integration test به localhost وصل شد و testهایش موفق شدند | PARTIAL | migration status فعلی جداگانه query نشد؛ نتیجه‌ای درباره production ندارد |
| `npm run db:seed` | اجرا نشد | NOT VERIFIED | seed داده را تغییر می‌دهد و برای baseline لازم نبود |
| تست‌های unit/integration | ۵ فایل اجرا شدند؛ ۳۴ pass، صفر fail | COMPLETE برای تست‌های موجود | چهار فایل unit (۲۱ تست) و integration محافظ دیتابیس (۱۳ تست)؛ بدون script `test` |
| browser QA | قبلاً مستند نشده | NOT VERIFIED | 1440×900 و 390×844 در prs/en اجرا نشده |
| production/deployment | مدرکی از اجرا در دسترس نیست | NOT VERIFIED | Vercel، DB تولید، CI و لاگ‌ها تأیید نشده‌اند |

## پوشش تست‌های موجود

فایل‌های شناسایی‌شده و اجراشده: `src/lib/curriculum.test.ts`, `turkish-alphabet.test.ts`, `learning-level-policy.test.ts`, `curriculum-validation.test.ts` (۲۱ مورد) و `curriculum-management.integration.test.ts` (۱۳ مورد). integration فقط با `CURRICULUM_SAFEGUARD_TESTS=1` و localhost اجرا شد؛ کد تست تغییرات را داخل transaction rollback کرد. این پوشش، تست HTTP/E2E یا QA بصری نیست.

## شمارش ساختاری ثبت‌شده

۱۵ مدل Prisma و ۱۵ جدول برنامه‌ای در migration SQL؛ ۱۸ پوشه migration؛ شش Route Handler؛ پنج Server Action؛ دوازده فایل `page.tsx`. این شمارش تحلیل ساختار است، نه تست عملکرد endpointها.

## نتیجه baseline

P0 baseline فنی تکمیل شد: typecheck، lint، Prisma validation، build و تست‌های موجود موفق‌اند. تست integration شامل guardهای curriculum و یکپارچگی transaction بود. هیچ migration یا seed اجرا نشد.

## دروازه اعتبارسنجی پیش از توسعه/انتشار

پیش از انتشار، smoke test رابط را در دو زبان و دو viewport انجام دهید. پیش از production، migration، backup/restore و auth را جداگانه اعتبارسنجی کنید؛ این موارد هنوز NOT VERIFIED هستند.
