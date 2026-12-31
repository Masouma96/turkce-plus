# مستندات دیتابیس

**موتور:** PostgreSQL؛ schema در `prisma/schema.prisma`؛ ۱۸ پوشه migration در checkout؛ ۱۵ مدل و ۱۵ جدول برنامه در SQL migrationها. `_prisma_migrations` جدول داخلی Prisma است و در مدل‌ها نیست.

## مدل‌ها، فیلدها و روابط

| مدل | فیلدهای مهم (به‌علاوه id/زمان‌ها) | رابطه/قید |
|---|---|---|
| `User` | email, passwordHash?, name?, xp, streakDays, lastActivityAt?, preferredLang | یک‌به‌یک profile؛ یک‌به‌چند session/progress/review/pathProgress؛ email یکتا |
| `UserLearningProfile` | userId, selectedLevel, selectionReason? | یک‌به‌یک User، userId یکتا، cascade |
| `AuthSession` | tokenHash, userId, expiresAt | متعلق به User؛ tokenHash یکتا؛ index user/expiry و expiry |
| `Lesson` | level, order, contentVersion, titleFa/Prs/En/Tr, objectiveFa/Prs/En/Tr, dialogues/grammarNotes/exercises JSON | یکتایی level+order؛ vocabulary/progress/placement/skills |
| `LearningPath` | level, track, slug, titleFa/Prs/En/Tr | slug یکتا؛ level+track یکتا |
| `PathVersion` | pathId, version, status, publishedAt? | path؛ pathId+version و id+pathId یکتا |
| `LearningModule` | pathVersionId, slug, position, titleFa/Prs/En/Tr | یکتایی slug و position در نسخه؛ cascade |
| `LearningUnit` | moduleId, slug, position, titleFa/Prs/En/Tr | یکتایی slug و position در ماژول؛ cascade |
| `LessonPlacement` | unitId, lessonId, position, isRequired | unit/lesson؛ یکتایی unit+lesson و unit+position؛ index lesson |
| `LessonPrerequisite` | placementId, prerequisitePlacementId | کلید مرکب؛ دو رابطه placement با cascade |
| `UserPathProgress` | userId, pathId, pathVersionId, startedAt/updatedAt | یکتایی user+path؛ نسخه باید متعلق به همان path باشد؛ index version |
| `LessonSkill` | lessonId, skill | کلید مرکب lesson+skill؛ cascade |
| `Vocabulary` | lessonId, wordTr, spokenTr?, meaningFa/Prs/En, vowelType, audioUrl | متعلق به Lesson؛ reviewها |
| `UserLessonProgress` | userId, lessonId, contentVersion, exerciseSnapshot JSON, lessonContentSnapshot JSON, isCompleted, score, currentExerciseIndex, earnedExerciseXp, exerciseProgress JSON, completedAt/updatedAt | یکتایی user+lesson؛ index user+completion؛ cascade |
| `UserVocabSRS` | userId, vocabId, repetitionCount, intervalDays, easeFactor, nextReviewDate | یکتایی user+vocab؛ index user+date؛ cascade |

Enumها: `LearningLevel` (A1–C2)، `PathVersionStatus` (DRAFT/PUBLISHED/RETIRED)، `LearningSkill` (LISTENING/SPEAKING/READING/WRITING). فهرست کامل فیلدهای default و نوع‌ها مرجع schema است.

## نکات داده‌ای

- تمرین‌ها، مکالمه‌ها و نکات دستور JSON هستند؛ جدول جداگانه برای exercise وجود ندارد.
- محتوای locale قدیمی و جدید (`titleFa`, `titlePrs`, `titleEn`, `titleTr`) هم‌زمان نگهداری می‌شود.
- در seed محلی بررسی‌شده ۲۶ درس و ۶ مسیر منتشرشده/قابل‌استفاده وجود داشت: A1 شش درس و هر سطح A2 تا C2 چهار درس. این شمارش، snapshot همان DB محلی است؛ production NOT VERIFIED.
- `Vocabulary.audioUrl` وجود دارد، ولی URL صوتی واقعی/پر بودن همه ردیف‌ها اثبات نشده.

## وضعیت

**PARTIAL** برای پوشش عملیاتی دیتابیس: مدل و migration موجود است، اما backup/restore، retention و production schema access در این ممیزی بررسی نشد.
