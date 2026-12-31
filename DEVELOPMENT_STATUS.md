# وضعیت توسعه و شواهد

## عملیاتی‌سازی ممیزی

این snapshot مبنای roadmap است، نه ادعای شروع پیاده‌سازی قابلیت جدید. نتایج اعتبارسنجی جاری در [VALIDATION_REPORT.md](VALIDATION_REPORT.md) آمده‌اند. ترتیب پیشنهادی کار در [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) و [IMPLEMENTATION_PRIORITIES.md](IMPLEMENTATION_PRIORITIES.md) است.

### مرحله پیشنهادی بعد

**P0 baseline / COMPLETE:** typecheck، lint، Prisma validate و build موفق شدند؛ پنج فایل تست در مجموع ۳۴ pass و صفر fail (شامل integration محلی rollback-only). نتایج در [VALIDATION_REPORT.md](VALIDATION_REPORT.md) ثبت شده‌اند. P0 بعدی، آمادگی عملیاتی، به اطلاعات و دسترسی staging/production نیاز دارد و **BLOCKED / NOT VERIFIED** است. داشبورد مستقل، پنل مدیریت، گواهی و badge هنوز قابلیت‌های موجود نیستند.

## جهت‌گیری محصول ثبت‌شده

کاربر ترتیب محصولی بعد از P0 را مشخص کرد: اولویت بالا برای SRS تطبیقی، تمرین تولید زبان و آزمایشگاه تلفظ ترکی؛ اولویت متوسط برای ارزیابی ارتباطی CEFR؛ و مرحله بعد برای آزمون آزمایشی متناسب با TÖMER. این موارد برنامه محصول‌اند، نه قابلیت تکمیل‌شده. معماری CEFR فعلی باید حفظ شود؛ برای SRS، صوت و مهارت‌ها ابتدا از مدل‌ها/کامپوننت‌های موجود استفاده شود. جزئیات در [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).

### مشخصات SRS

پیش‌نویس [SRS_PRODUCT_SPECIFICATION.md](SRS_PRODUCT_SPECIFICATION.md) تدوین شده است؛ شامل واژه، گرامر، زمان‌بندی تطبیقی، عملکرد کاربر، دشواری و داشبورد به‌علاوه استقلال از progress درس. تصمیم‌های threshold، offline، grammar rubric، زمان پاسخ و حذف محتوا باز هستند. طرح فنی، migration و پیاده‌سازی هنوز انجام نشده‌اند؛ P0 عملیاتی همچنان gate پیش از پیاده‌سازی است.

## بررسی‌شده

- سورس `src/app`, `src/components`, `src/lib`, schema، migrationها، seed، package scripts، README و deployment checklist.
- شمارش: ۱۵ Prisma model؛ ۱۵ `CREATE TABLE` برنامه‌ای در migrationها؛ ۶ route handler؛ ۵ server actions؛ ۱۲ page files.
- ۱۸ migration directory در checkout. یادداشت قبلی همین کار ثبت کرده که migrationهای محلی اعمال شده بودند و seed محلی اجرا شد؛ نتیجه production قابل استنتاج نیست.
- پنج فایل test (`curriculum.test.ts`, `turkish-alphabet.test.ts`, `learning-level-policy.test.ts`, `curriculum-validation.test.ts`, `curriculum-management.integration.test.ts`): اکنون اجرا شده‌اند؛ ۳۴ pass، صفر fail. package همچنان test script ندارد.

## اعتبارسنجی قبلی در همین کار

در اجرای جاری `npm run typecheck`, `npm run lint`, `npm run build` و `npx prisma validate` با schema engine محلی موفق شدند. build و test ابتدا در sandbox به spawn EPERM خوردند و پس از اجرای مجازشده موفق شدند؛ Prisma validate ابتدا به دانلود مسدودشده برخورد کرد و با engine موجود محلی موفق شد. test integration با localhost و guard روشن اجرا شد و transactionهایش rollback شدند. seed و migration اجرا نشدند. اجرای معمول `prisma generate` دوباره انجام نشد؛ خطای EPERM قبلی برای آن همچنان جداگانه NOT VERIFIED است. نتایج فقط به checkout و DB محلی اشاره می‌کنند، نه production.

## پوشش‌نیافته

- browser QA (1440×900 و 390×844، prs/en) اجرا نشد.
- browser QA (1440×900 و 390×844، prs/en) هنوز اجرا نشده؛ تست‌های خودکار آن را پوشش نمی‌دهند.
- production database، Vercel، CI/CD، logs، backup و restore بررسی نشد.
- محتوای واقعی فایل‌های `.env` عمداً افشا/مستندسازی نشد.
- کیفیت آموزشی/درستی ترجمه و CEFR توسط متخصص ارزیابی نشد.

## وضعیت کلی

محصول یک vertical slice کاربردی برای آموزش، progress و SRS دارد اما دسترسی مدیریت، گواهی/دستاورد، عملیات production و پوشش آزمون اجرایی کامل اثبات نشده‌اند. برای تفصیل قابلیت‌ها: [FEATURE_MATRIX.md](FEATURE_MATRIX.md).
