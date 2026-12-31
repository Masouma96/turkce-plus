# معماری

## لایه‌ها

1. **App Router:** صفحات و layout در `src/app`; مسیرهای سرور و متادیتا.
2. **رابط:** `src/components`; سرور برای واکشی اولیه و Client Component برای فرم‌ها، تمرین‌ها، بازی و مرور.
3. **منطق دامنه:** `src/lib/auth.ts`, `curriculum.ts`, `curriculum-validation.ts`, `lesson-progress.ts`, `guest-progress.ts`, `skill-diagnosis.ts`, `learning-level*.ts`, `language.ts`.
4. **دسترسی داده:** Prisma singleton در `src/lib/prisma.ts`; PostgreSQL از طریق Prisma؛ برخی تراکنش‌های حساس پیشرفت از SQL پارامتری Prisma استفاده می‌کنند.
5. **محتوا و نسخه‌ها:** `prisma/schema.prisma`, ۱۸ migration directory، `prisma/seed.ts`.

## الگوی درخواست

صفحه سروری session و داده را می‌خواند و props را به کامپوننت می‌دهد. تعامل کاربر از Client Component با Route Handler یا Server Action انجام می‌شود. مجوز کاربر معمولاً با `getCurrentUser` کنترل می‌شود. منطق پاسخ تمرین در سرور با snapshot ذخیره‌شده تطبیق می‌شود، نه با صرفاً امتیاز ارسالی مرورگر.

## محتوای درسی نسخه‌دار

`LearningPath → PathVersion → LearningModule → LearningUnit → LessonPlacement → Lesson`; پیش‌نیاز placementها در `LessonPrerequisite` و مهارت درس در `LessonSkill`. پیشرفت کاربر به نسخه انتخاب‌شده مسیر متصل می‌شود. محتوا و تمرین درس در فیلدهای JSON مدل `Lesson` قرار دارد و snapshot آن هنگام ثبت progress نگهداری می‌شود.

## مرزهای اعتماد و زیرساخت

رمز و session در سرور، cookie HttpOnly، دیتابیس PostgreSQL. صدای تلفظ از API مرورگر است. هیچ سرویس auth، پرداخت، تحلیل‌گر خارجی، مدل AI یا فراهم‌کننده صوتی مستقل در وابستگی‌ها/سورس بررسی‌شده شناسایی نشد. میزبانی Vercel در سند توصیه شده، اما deployment واقعی NOT VERIFIED.

## وضعیت معماری

| موضوع | وضعیت | توضیح |
|---|---|---|
| جداسازی app/domain/data | PARTIAL | منطق دامنه در lib هست، ولی برخی منطق‌ها در route/page/action هستند |
| نسخه‌بندی مسیر و snapshot درس | COMPLETE | schema، migration و منطق resolve/snapshot وجود دارد؛ آزمون جاری این ممیزی اجرا نشد |
| تفکیک API عمومی مستند | PARTIAL | ۶ route و Server Actions؛ قرارداد مرکزی/OpenAPI پیدا نشد |
| چندمستاجری/نقش مدیریتی | MISSING | نقش و tenancy در مدل‌ها پیدا نشد |
