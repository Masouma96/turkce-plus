# سیستم یادگیری

## محتوا و سطح‌بندی

سطوح CEFR به‌صورت enum A1 تا C2 تعریف شده‌اند. مسیر دارای version، ماژول، واحد، placement درس و prerequisite است. `resolvePathVersion` نسخه منتشرشده را برمی‌گزیند/نسخه کاربر را pin می‌کند. validation انتشار سطح/عنوان، slug و position تکراری، پیش‌نیاز هم‌مسیر و بدون چرخه و وجود درس لازم را بررسی می‌کند (`src/lib/curriculum*.ts`). seed محلی ۲۶ درس دارد: A1=6 و A2–C2 هر کدام 4. محتوای آموزشی از نظر کیفیت تخصصی مستقل ارزیابی نشده است.

## درس و تصحیح

انواع داده‌شده در runner: `fill_suffix`, `word_order`, `multiple_choice`. پاسخ از سرور و snapshot تمرین تصحیح می‌شود: گزینه درست در دو نوع انتخابی و نرمال‌سازی فاصله/حروف ترکی در ترتیب کلمه. progress و attemptها ذخیره می‌شوند؛ پاسخ تکراری با attemptId تکراری دوباره XP نمی‌دهد. نرخ XP کد: ۱۵ پاسخ درست بار اول و ۱۰ در تلاش بعدی؛ XP کاربر پس از تکمیل درس افزوده/به‌روزرسانی می‌شود. **PARTIAL**؛ پوشش تمرینات و اجرای آزمون یکپارچه در این ممیزی انجام نشد.

## شخصی‌سازی و پیشرفت

سطح انتخابی در `UserLearningProfile`; progress درس، XP و streak در User/`UserLessonProgress`; progress مسیر نسخه‌مند در `UserPathProgress`. `skill-diagnosis.ts` از پاسخ‌های ذخیره‌شده ضعف نسبی grammar/vocab/sentence را تخمین می‌زند؛ سیستم مدل ML نیست و پوشش listening محدود/وجود ندارد. مهمان progress را در localStorage نگه می‌دارد و بعد از ورود به endpoint merge می‌فرستد؛ سرور داده را دوباره اعتبارسنجی می‌کند.

## مرور فاصله‌دار

مدل `UserVocabSRS` واژه را با repetition، interval، ease و nextReviewDate نگه می‌دارد. تکمیل درس واژگانش را وارد صف می‌کند؛ game می‌تواند واژه خطادار را زودتر صف کند. ratingهای again/good/easy به کیفیت 1/4/5 نگاشت می‌شوند و فرمول SM-2-like با کف ease=1.3 و intervalهای آغازین 1 و 6 روز محاسبه می‌شود. فقط واژگان؛ مرور گرامر **MISSING**.

## آزمون، بازی و گواهی

`PlacementTest` آزمون کوتاه تشخیصی است؛ استاندارد رسمی CEFR یا مدرک نیست. بازی فعال: سازنده پسوند زمان‌دار و شکار واژه؛ چالش‌های پسوند ثابت‌اند. high score بازی localStorage است. badge/achievement، آزمون جامع/نمره‌بندی رسمی، گزارش پیشرفت رسمی، صدور/اعتبارسنجی گواهی **MISSING**.

## صوت و تمرین گفتار

`SpeakButton` و الفبا از `speechSynthesis` مرورگر استفاده می‌کنند؛ `PronunciationPractice` از `SpeechRecognition` در مرورگرهای پشتیبان بهره می‌برد و fallback دارد. فایل صوتی ضبط‌شده یا API speech خارجی پیدا نشد؛ تجربه صوتی در همه مرورگرها **NOT VERIFIED**.
