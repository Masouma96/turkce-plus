# SRS Technical Design — V1 پیشنهادی

**وضعیت:** طرح فنی آماده review، نه migration یا implementation. نیازهای محصول APPROVED در [SRS_DECISION_REGISTER.md](SRS_DECISION_REGISTER.md) آمده‌اند. موارد باقی‌مانده در [SRS_OPEN_QUESTIONS.md](SRS_OPEN_QUESTIONS.md) باید پیش از cutover/migration حل شوند.

## 1. مبنای موجود

- `UserVocabSRS` یک state جاری به‌ازای `userId + vocabId` دارد: repetition count، interval، ease factor و next review date.
- `/review` واژگان due/future را از همین مدل می‌خواند. `reviewVocabulary` الگوریتم فعلی again/good/easy را اجرا می‌کند. تکمیل درس واژگان را با `createMany(skipDuplicates)` وارد صف می‌کند.
- `Vocabulary` به `Lesson` وصل است و `Lesson.contentVersion` دارد؛ SRS state تاریخچه event یا snapshot واژه ندارد.
- grammar notes در `Lesson.grammarNotes` JSON هستند و محتوای authored/versioned گرامر برای مرور وجود ندارد.
- فلش‌کارت معنی را در client بررسی می‌کند و Server Action rating را می‌گیرد؛ correctness و response time به شکل event ذخیره نمی‌شوند.
- `UserLessonProgress` snapshot درس/تمرین و XP خودش را دارد؛ SRS نباید آن را بنویسد.

## 2. اصل معماری

مدل موجود منبع رفتار و داده فعلی است؛ migration آن باید افزایشی باشد. برای event history، correctness، content version و grammar، طراحی پیشنهادی یک مدل عمومی و type-safe است. `UserVocabSRS` در مهاجرت اول حذف یا overwrite نمی‌شود. انتخاب نهایی cutover و archive در پرسش‌های باز است.

## 3. مدل داده پیشنهادی

### `ReviewItem` — هویت پایدار

- `id`, `kind` (`VOCABULARY | GRAMMAR`), active/archive status.
- reference به واژه/درس منبع در صورت کاربرد؛ هر item به یک scope محتوایی مشخص وصل باشد.
- هویت item با تغییر متن عوض نشود؛ آیتم تازه از محتوای قدیمی قابل تشخیص باشد.

### `ReviewItemVersion` — محتوای immutable

- `id`, `reviewItemId`, version, prompt/answer/rubric payload, publish/archive timestamps.
- برای گرامر: `PathVersion` اجباری و lesson/content version منبع ثبت شود؛ منتشرشده overwrite نشود.
- برای واژه: snapshot نوشتار/معنا و منبع `Vocabulary.id`, `Lesson.id`, `Lesson.contentVersion`; تغییر محتوا version جدید بسازد.
- constraint یکتای `(reviewItemId, version)` و validation سروری payload/rubric.

### `UserReviewState` — زمان‌بندی جاری

- یک رکورد به‌ازای `(userId, reviewItemVersionId)` با `repetitionCount`, `intervalDays`, `easeFactor`, `nextReviewAt`, `consecutiveCorrect`, `lastReviewedAt`, `status`, `algorithmVersion`.
- مستقل از selected CEFR و `UserLessonProgress`؛ تغییر سطح فقط مسیر نمایش را عوض کند.
- itemهای inactive وارد query جدید نمی‌شوند. state نسخه‌ای که کاربر با آن شروع کرده تا تصمیم انتقال/آرشیو حفظ می‌شود.

### `ReviewAttempt` — event append-only

- user، state/item version، `attemptId`, normalized/submitted answer, server-derived correctness، rating، responseTimeMs، زمان server، موعد قبل/بعد و algorithm version.
- unique `(userId, attemptId)`؛ تکرار همان attempt نتیجه ثبت قبلی را برمی‌گرداند و schedule را دوباره اعمال نمی‌کند.
- correctness از client پذیرفته نمی‌شود. متن پاسخ حداقلی ذخیره شود؛ logها متن خام را چاپ نکنند.

نام نهایی مدل/ستون‌ها در schema review قابل اصلاح‌اند. این سند مجوز ساخت آن‌ها نیست.

## 4. الگوریتم و state transitions

- **Vocab V1:** همان فرمول فعلی `reviewVocabulary` حفظ شود؛ responseTime در محاسبه ease/interval استفاده نشود. algorithm version در state/attempt نگهداری شود.
- **Again/Good/Easy:** حفظ map فعلی؛ پاسخ server-corrected غلط به Again، پاسخ درست Good به‌عنوان مسیر عادی و Easy فقط rating کاربر پس از پاسخ درست. همان event دوباره پردازش نمی‌شود.
- **Mastery:** سه correctness موفق پیاپی لازم است؛ span از timestamp اولین تا سومین event موفق باید حداقل ۷ روز باشد. این تفسیر با cadence فعلی واژه (۱ روز، سپس ۶ روز) سازگار است. timestamp سرور مبنا و شرط با test ثابت شود.
- **غلط/فراموشی:** streak متوالی صفر؛ current schedule طبق الگوریتم موجود Again و موعد زودتر می‌گیرد.
- **پاسخ ناقص:** فقط rubric نوع exercise می‌تواند partial را تعریف کند؛ در V1 برای rubric انتخابی/known-answer، پاسخ غیرخالی نامنطبق incorrect محسوب شود. پاسخ خالی/abandon، attempt نیست.
- **Difficulty:** جدا از interval algorithm باشد. V1 می‌تواند mode را ثبت کند، اما mode ladder کامل (recall آزاد ↔ scaffolded) پیش از grammar/open answer نیازمند rubric و approval است؛ از ایجاد الگوریتم schedule دوم پرهیز شود.
- **Response time:** با زمان شروع/ارسال اندازه‌گیری و مقدار خارج از حد فنی رد/clip شود؛ فقط telemetry V1، بی‌اثر بر scheduling/mastery.

## 5. صف روزانه و cap نشست

- فقط state مربوط به item active با `nextReviewAt <= now` واجد due است؛ sort با قدیمی‌ترین موعد، سپس tie-break پایدار.
- حداکثر ۲۵ کارت در هر review session ارائه شود. باقی موارد due می‌مانند؛ due date به‌خاطر cap تغییر نمی‌کند.
- پیشنهاد: `sessionStorage` یک `reviewSessionId` و شمار ارائه را برای همان tab/refresh نگه دارد؛ «پایان نشست» شمار را reset کند. این شمارش تجربه کاربری است، نه سابقه یادگیری.
- شمار overdue کل، شمار نمایش‌داده‌شده و future به‌صورت جدا گزارش شوند. تعریف lifespan نشست اگر محصول با این پیش‌فرض موافق نباشد در سؤال باز است.

## 6. جریان server/client

1. بعد از موفقیت `saveLessonProgress`، سرویس enqueue واژه‌های فعال را idempotent ایجاد کند؛ تغییرات در تراکنش مستقل/همان تراکنش قابل اتمیک‌بودن بررسی شود. هیچ XP جدیدی از enqueue یا review صادر نشود.
2. Server Component صفحه review، summary و حداکثر ۲۵ مورد session را می‌خواند.
3. Client نشانگر timer per-question نگه می‌دارد؛ submit شامل itemVersionId، answer، rating، attemptId و responseTime است.
4. Server Action با `getCurrentUser`, validation و rubric نسخه‌دار correctness را می‌سنجد و attempt + state update را در transaction قفل‌شده ثبت می‌کند.
5. success response صف client را جلو می‌برد. failure کارت را حفظ می‌کند، خطای اتصال/ذخیره را می‌گوید و همان `attemptId` را برای retry نگه می‌دارد.
6. refresh پس از پاسخ server-acknowledged صف را از DB بازیابی می‌کند. چون offline sync در MVP نیست، event کاملاً ثبت‌نشده در قطع اینترنت تضمین بازیابی پس از refresh ندارد؛ UI باید صریح باشد.

از Route Handler جدید اجتناب شود مگر Server Action موجود برای محدودیت فنی پاسخ‌گو نباشد. `reviewVocabulary` و `queueVocabularyForReview` باید wrapper/consumer سرویس دامنه باشند تا API دوم نسازیم.

## 7. مهاجرت افزایشی و rollout

**Gate پیش از هر DB change:** backup خودکار روزانه باید در محیط هدف فعال باشد و مدرک، retention، مالک و restore test موجود باشد. در وضعیت فعلی این شرط هنوز NOT VERIFIED است.

1. فقط در staging و با backup تأییدشده، مدل‌ها/indexهای افزایشی اضافه شوند.
2. هر `Vocabulary` فعال به ReviewItem/Version تبدیل و هر `UserVocabSRS` به state backfill شود؛ interval/ease/repetition/nextReviewDate حفظ شوند.
3. گزارش تعداد/نمونه تطبیق قدیم و جدید، orphan/duplicate و fail-fast تولید شود.
4. اجرای تست‌ها و compare خواندن schedule؛ سپس cutover کنترل‌شده.
5. مدل/جدول قدیمی در این فاز drop نشود. هیچ progress درس به‌روزرسانی یا پاک نشود.
6. rollback ابتدا به read path قدیم برگردد؛ state جدید حذف نشود.

Dual-write در دوره انتقال در برابر backfill + dual-read/compare هنوز تصمیم باز است. migration مخرب بدون تأیید صریح کاربر ممنوع است.

## 8. گرامر و نسخه محتوا

Grammar Item باید authored باشد، نه از prose `grammarNotes` به‌طور حدسی استخراج شود. هر نسخه منتشرشده به `PathVersion` و lesson/content revision متصل شود؛ prompt، answer key و rubric immutable باشند. کاربر/attempt به همان version متصل می‌ماند. سیاست این‌که با publish نسخه تازه، state قدیمی ادامه یابد یا migrate شود قبل از migration نیازمند پاسخ کاربر است.

## 9. تست‌های پذیرش فنی

- pure unit: پاسخ درست/غلط، Again/Good/Easy فعلی، response time بی‌اثر، mastery streak و فاصله ۷روزه.
- service integration: idempotent attempt، transaction atomicity، owner isolation، enqueue تکراری، active/inactive content، schedule cap.
- regression: complete lesson همچنان همان XP و progress را ثبت کند؛ review هیچ mutationی به `UserLessonProgress` یا User XP ندهد.
- migration: backfill state exact، event version references، unknown/orphan handling و rollback روی snapshot ساختگی.
- UI: ۲۵ کارت در نشست، refresh بعد از ack، retry شبکه، level switch history، prs/en و keyboard/RTL.
- production acceptance: backup/restore، observable counts، بدون destructive migration.

## 10. موارد نیازمند جواب قبل از نهایی‌شدن طرح اجرایی

سه مورد در [SRS_OPEN_QUESTIONS.md](SRS_OPEN_QUESTIONS.md) مانده‌اند: history پس از deletion/retention؛ pin یا انتقال state هنگام content version جدید؛ و dual-write در برابر backfill/compare. همچنین backup روزانه مصوب است ولی وجود عملیاتی آن باید اثبات شود. قاعده Mastery برای design این نسخه به‌صورت سه پاسخ صحیح و span حداقل ۷ روز از اول تا سوم تفسیر شده است.
