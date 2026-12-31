# وضعیت توسعه و شواهد

## عملیاتی‌سازی ممیزی

این snapshot مبنای roadmap است، نه ادعای شروع پیاده‌سازی قابلیت جدید. نتایج اعتبارسنجی جاری در [VALIDATION_REPORT.md](VALIDATION_REPORT.md) آمده‌اند. ترتیب پیشنهادی کار در [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) و [IMPLEMENTATION_PRIORITIES.md](IMPLEMENTATION_PRIORITIES.md) است.

### مرحله پیشنهادی بعد

**P0 baseline / COMPLETE:** typecheck، lint، Prisma validate و build موفق شدند؛ پنج فایل تست در مجموع ۳۴ pass و صفر fail (شامل integration محلی rollback-only). نتایج در [VALIDATION_REPORT.md](VALIDATION_REPORT.md) ثبت شده‌اند. P0 بعدی، آمادگی عملیاتی، به اطلاعات و دسترسی staging/production نیاز دارد و **BLOCKED / NOT VERIFIED** است. داشبورد مستقل، پنل مدیریت، گواهی و badge هنوز قابلیت‌های موجود نیستند.

## جهت‌گیری محصول ثبت‌شده

کاربر اولویت‌های محصولی را مشخص کرده است: Adaptive SRS، تولید زبان و آزمایشگاه تلفظ در اولویت بالا؛ ارزیابی ارتباطی CEFR در اولویت متوسط. route تمرینی `/exam` هم در کد پیاده شده، اما آزمون یا برآورد آن CEFR-validated نیست و آزمون رسمی TÖMER/YDS محسوب نمی‌شود. وجود route یا اسناد طراحی به معنی تکمیل اعتبارسنجی یا پیاده‌سازی SRS نیست. جزئیات در [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).

### مشخصات SRS

تصمیم‌های اصلی محصول SRS و طرح فنی پیشنهادی ثبت شده‌اند؛ Adaptive SRS، مدل‌های جدید، migration و پیاده‌سازی انجام نشده‌اند. سه تصمیم داده‌ای دربارهٔ retention محتوای حذف‌شده، رفتار نسخهٔ جدید و راهبرد cutover بازند. سقف ۲۵ کارت مصوب است ولی مرز شروع/پایان نشست تعریف نشده. زمان پاسخ در V1 فقط telemetry است و ورودی scheduling یا معیار mastery نیست. offline sync در MVP نیست. gate بکاپ/restore برای هر DB change همچنان عملیاتی و NOT VERIFIED است.

## بررسی‌شده

- سورس `src/app`, `src/components`, `src/lib`, schema، migrationها، seed، package scripts، README و deployment checklist.
- شمارش: ۱۵ Prisma model؛ ۶ route handler؛ ۱۳ page files (شامل `/exam`). تعداد `CREATE TABLE`های اولیه معیار تعداد مدل فعلی نیست.
- ۱۷ migration directory و فایل SQL tracked در checkout. وضعیت اعمال آن‌ها در محیط مقصد از روی checkout قابل استنتاج نیست؛ migration status جاری در این ممیزی query نشد.
- baseline قبلی پنج test file داشت و ۳۴ pass ثبت کرده است. در این اصلاح `exam-content.test.ts` نیز اضافه شد و تست مستقل آن ۱ pass داشت؛ کل تست‌های ثبت‌شده اکنون شش فایل‌اند. package همچنان test script ندارد.

## اعتبارسنجی قبلی در همین کار

در اجرای جاری `npm run typecheck`, `npm run lint`, `npm run build` و `npx prisma validate` با schema engine محلی موفق شدند. build و test ابتدا در sandbox به spawn EPERM خوردند و پس از اجرای مجازشده موفق شدند؛ Prisma validate ابتدا به دانلود مسدودشده برخورد کرد و با engine موجود محلی موفق شد. test integration با localhost و guard روشن اجرا شد و transactionهایش rollback شدند. seed و migration اجرا نشدند. اجرای معمول `prisma generate` دوباره انجام نشد؛ خطای EPERM قبلی برای آن همچنان جداگانه NOT VERIFIED است. نتایج فقط به checkout و DB محلی اشاره می‌کنند، نه production.

## پوشش‌نیافته

- browser QA (1440×900 و 390×844، prs/en)، از جمله جریان کامل `/exam`، اجرا نشده؛ تست‌های خودکار موجود آن را پوشش نمی‌دهند.
- production database، Vercel، CI/CD، logs، backup و restore بررسی نشد.
- محتوای واقعی فایل‌های `.env` عمداً افشا/مستندسازی نشد.
- کیفیت آموزشی/درستی ترجمه و CEFR توسط متخصص ارزیابی نشد.

## وضعیت کلی

محصول یک vertical slice کاربردی برای آموزش، progress و SRS دارد اما دسترسی مدیریت، گواهی/دستاورد، عملیات production و پوشش آزمون اجرایی کامل اثبات نشده‌اند. برای تفصیل قابلیت‌ها: [FEATURE_MATRIX.md](FEATURE_MATRIX.md).
