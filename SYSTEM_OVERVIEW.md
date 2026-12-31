# Türkçe Plus — نمای کلی سیستم

**وضعیت ممیزی:** بررسی ایستا از سورس و تنظیمات ردیابی‌شده؛ اجرای کامل همه جریان‌ها انجام نشده است. برای معنای وضعیت‌ها به [FEATURE_MATRIX.md](FEATURE_MATRIX.md) مراجعه کنید.

## معرفی

Türkçe Plus یک برنامه وب آموزش ترکی با رابط دری و انگلیسی است. مسیر آموزشی CEFR از A1 تا C2، درس‌های تعاملی، ثبت پیشرفت، مرور واژگان، آزمون تعیین سطح، صفحه الفبا و دو بازی در کد دیده می‌شود. بخش عمده رابط و محتوای آموزشی از داده‌های PostgreSQL و seed بارگذاری می‌شود.

## وضعیت قابلیت‌ها

| قابلیت | وضعیت | شواهد اصلی |
|---|---|---|
| رابط وب و صفحات اصلی | PARTIAL | `src/app`, `src/components`; ۱۲ فایل صفحه |
| مسیرهای CEFR و نسخه‌بندی | PARTIAL | `src/lib/curriculum*.ts`, `prisma/schema.prisma` |
| درس و سه نوع تمرین | PARTIAL | `LessonClient.tsx`, `ExerciseRunner.tsx`, `src/app/lesson/actions.ts` |
| حساب و نشست | PARTIAL | `src/lib/auth.ts`, `src/app/api/auth/*` |
| پیشرفت و XP | PARTIAL | `lesson/actions.ts`, `UserLessonProgress` |
| مرور فاصله‌دار واژگان | PARTIAL | `UserVocabSRS`, `reviewVocabulary` |
| پنل مدیریت | MISSING | مسیر، نقش و رابط مدیریت پیدا نشد |
| گواهی، نشان و دستاورد | MISSING | مدل و جریان اجرایی پیدا نشد |
| استقرار زنده | NOT VERIFIED | فقط چک‌لیست استقرار موجود است |

## نمای معماری

Next.js App Router (نسخه 16.5.3) با React 19 و TypeScript در سمت وب، Server Components برای صفحات داده‌محور، Client Components برای تعامل‌ها، Server Actions برای ذخیره برخی عملیات و شش Route Handler برای HTTP. Prisma 6 به PostgreSQL وصل می‌شود. جزئیات: [ARCHITECTURE.md](ARCHITECTURE.md).

## شمارش در سورس

- ۱۵ مدل Prisma و ۱۵ جدول ساخته‌شده در SQL migrationها؛ جدول داخلی `_prisma_migrations` جدا از مدل‌های برنامه است.
- ۶ فایل Route Handler با متدهای HTTP؛ ۵ تابع Server Action.
- ۱۲ فایل `page.tsx` در `src/app`.
- تست خودکار در package script تعریف نشده؛ پنج فایل تست در `src/lib` دیده می‌شود و در این ممیزی اجرا نشد.

## محدودیت مهم

کد وجود قابلیت را نشان می‌دهد، اما بدون اجرای آزمون انتها‌به‌انتها نمی‌توان رفتار تمام صفحات و حالت‌های خطا را COMPLETE دانست. وضعیت دیتابیس و build قبلی در [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) با محدوده شواهد آمده است.
