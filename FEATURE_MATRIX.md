# ماتریس قابلیت‌ها

| بخش | وضعیت | امکانات موجود و فایل‌ها | ناقص/ساخته‌نشده یا راستی‌آزمایی |
|---|---|---|---|
| پایه و معماری | PARTIAL | Next App Router، React، TS، Prisma | production topology NOT VERIFIED |
| DB و migration | PARTIAL | ۱۵ model، migration؛ Prisma schema validate و guarded local curriculum integration tests موفق | deployment/backup/restore NOT VERIFIED؛ migration status جاری جداگانه query نشد |
| صفحات Frontend | PARTIAL | ۱۲ route page و components | browser QA دو viewport/دو زبان انجام نشد |
| مسیر CEFR | PARTIAL | A1–C2، path versions/modules/units/placements | کیفیت/پوشش pedagogic مستقل ارزیابی نشد |
| پنل مدیریت | MISSING | helperهای curriculum در `src/lib/curriculum-management.ts` | UI/API/roles ندارد |
| درس و تمرین | PARTIAL | suffix، word order، multiple choice؛ سرور تصحیح می‌کند | اجرای E2E در audit انجام نشد |
| ثبت‌نام/ورود | PARTIAL | email/password، session cookie | MFA، SSO و rate limit تأییدشده ندارد |
| مجوزها | PARTIAL | مالکیت progress از نشست | role/permission admin MISSING |
| پیشرفت شخصی | PARTIAL | progress، level، XP، Kabul streak | تحلیل پیشرفته محدود |
| تشخیص ضعف | PARTIAL | grammar/vocab/sentence از history | مدل هوشمند/شنیداری کامل نیست |
| مهمان | PARTIAL | localStorage + merge endpoint | ریسک از دست‌رفتن قبل از sync |
| مرور SRS | PARTIAL | صف واژه، ratingهای again/good/easy و interval/ease در `UserVocabSRS`; پیش‌نویس محصول در `SRS_PRODUCT_SPECIFICATION.md` | مرور گرامر، event history، correctness/time، offline queue و version-aware review هنوز پیاده نشده؛ طبق spec PLANNED |
| تولید زبان | PARTIAL | ترتیب کلمه و تمرین گفتار/مکالمه موجود است | تولید آزاد جمله تایپی و rubric گفتار کامل نیست؛ PLANNED با اولویت محصول بالا |
| آزمایشگاه تلفظ ترکی | PARTIAL | `SpeakButton`, `PronunciationPractice`, alphabet speech | flow یکپارچه شنیدن/مقایسه و پوشش هدفمند `ı, ö, ü, ğ, ş, ç` PLANNED؛ browser QA لازم |
| ارزیابی ارتباطی CEFR | PARTIAL | CEFR path و enum `LearningSkill` چهارمهارتی | mastery ارتباطی مستند و قابل سنجش نیست؛ rubric چهار مهارت PLANNED با اولویت متوسط |
| آزمون آزمایشی ترکی | PLANNED | `PlacementTest` فعلی کوتاه و تشخیصی است، نه آزمون TÖMER | قالب و اهداف TÖMER/آزمون‌های معتبر هنوز تعریف یا ساخته نشده؛ گواهی رسمی ندارد |
| آزمون تعیین سطح | PARTIAL | quiz کوتاه در `PlacementTest` | آزمون رسمی/استاندارد و گواهی ندارد |
| بازی و انگیزش | PARTIAL | دو بازی، XP/streak | badge/achievement ندارد؛ high score local |
| گزارش/داشبورد | PARTIAL | خلاصه‌های خانه و progress | `/dashboard` redirect است؛ گزارش مدیریتی ندارد |
| صوت/گفتار | PARTIAL | Web Speech APIs | پشتیبانی مرورگر/کیفیت صدا NOT VERIFIED؛ provider خارجی ندارد |
| سرویس خارجی | NOT VERIFIED | وابستگی اجرایی PostgreSQL و browser APIs | deployment provider زنده اثبات نشد |
| امنیت | PARTIAL | scrypt، hashed session، input checks | review نفوذی، CSRF/rate-limit و retention اثبات نشده |
| تست‌ها | PARTIAL | پنج test file؛ baseline: ۳۴ pass، صفر fail؛ typecheck/lint/build/schema validate موفق | integration آزمون محلی rollback-only بود؛ browser QA/E2E موجود نیست؛ `npm test` تعریف نشده |
| CI/CD و استقرار | NOT VERIFIED | `DEPLOYMENT.md` راهنما | workflow و deployment واقعی پیدا/تأیید نشد |
| گواهی | MISSING | — | مدل و صدور گواهی ندارد |

**تعریف:** `PLANNED` فقط برای برنامه صریحِ مستند استفاده می‌شود؛ این ممیزی موردی را که صرفاً ممکن است بعداً ساخته شود PLANNED نمی‌نامد.

**منشأ برنامه‌های PLANNED جدید:** جهت‌گیری محصولی ارائه‌شده توسط کاربر در تاریخ به‌روزرسانی. این وضعیت به معنی پیاده‌سازی یا آماده‌بودن acceptance criteria نیست.
