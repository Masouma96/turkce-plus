# مستندات Frontend

## مسیرها (۱۲ فایل صفحه)

| مسیر | پیاده‌سازی/رفتار |
|---|---|
| `/` | `src/app/page.tsx` → `LearningLandingPage`، تجربه خانه |
| `/alphabet` | الفبا، فیلترها و تمرین تلفظ |
| `/game` | `GameHub` و دو بازی فعال |
| `/dashboard` | نیازمند ورود؛ سپس redirect به `/` |
| `/learn` | `LearningLandingPage` در حالت learn |
| `/learning-paths` | فهرست شش سطح/مسیر |
| `/learning-path/[level]` | نسخه منتشرشده، ماژول‌ها، پیشرفت و پیش‌نیازها |
| `/learning-path/[level]/[moduleSlug]` | واحدها و درس‌های ماژول |
| `/lesson/[id]` | محتوای درس و `LessonClient` |
| `/login` | فرم ورود/ثبت‌نام |
| `/placement` | آزمون تعیین سطح کوتاه |
| `/review` | صف مرور واژگان و فلش‌کارت |

## گروه‌های کامپوننت

- chrome و زبان: `SiteChrome`, `LanguageProvider`, `LanguageSwitcher`, `AccountMenu`.
- خانه و مسیر: `LearningLandingPage`, `LandingClient`, `HomepageExperience`, `LearningLevelPicker`, `LearningLevelSettings`, `LevelSwitcher`.
- درس و ارزیابی: `LessonClient`, `ExerciseRunner`, `SuffixExercise`, `WordOrderExercise`, `MultipleChoiceExercise`, `ConversationPractice`, `PlacementTest`, `PronunciationPractice`.
- مرور/بازی: `ReviewClient`, `FlashcardDeck`, `GameHub`, `SuffixBuilderGame`, `VocabularyHuntGame`, `SuffixSpeedGame` (وجود دارد؛ فعال بودن آن در GameHub تأیید نشد).
- محتوای تکمیلی: `PersianSpeakerInsight`, `RealLifeScenarioPreview`, `SpeakButton`, `GuestProgressSync`, `AuthForm`.

## زبان و دسترس‌پذیری

پشتیبانی منطقی `prs` و `en` و جهت RTL/LTR در layout/صفحات پیاده شده است؛ داده‌های ترکی غالباً با `dir="ltr"` نمایش می‌شوند. الفبا دارای grid، فیلتر همه/خاص/واکه و راهنمای واکه است. وجود screenshotهای viewport در `artifacts/responsive` ثبت شده، اما اعتبار آن‌ها نسبت به کد فعلی NOT VERIFIED. آزمایش دستی 1440×900 و 390×844 در هر دو زبان این ممیزی انجام نشد.

## نکته مسیرها

`/dashboard` صفحه داشبورد مستقل نیست و redirect می‌کند؛ این مسئله در UI لینک‌های «Dashboard» می‌تواند مسیر را به خانه ببرد. ظاهر/رفتار اجرایی همه حالات صفحه NOT VERIFIED.
