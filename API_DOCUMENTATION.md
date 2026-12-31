# مستندات API

۶ فایل Route Handler شناسایی شد. قرارداد OpenAPI وجود ندارد. همه پاسخ‌ها JSON هستند مگر خطاهای framework. Server Actions نیز در پایان فهرست شده‌اند؛ آن‌ها HTTP endpoint مستقل و عمومی نیستند.

| متد و مسیر | درخواست/احراز | پاسخ و خطاهای شاخص | پیاده‌سازی |
|---|---|---|---|
| POST `/api/auth/register` | JSON: email, password, name اختیاری, level, selectionReason | 201 `{user}`؛ 400 ورودی؛ 409 ایمیل تکراری؛ 500 | `src/app/api/auth/register/route.ts` |
| POST `/api/auth/login` | JSON ایمیل/رمز و در صورت تغییر level دلیل/level | `{user}`؛ 400 ورودی/دلیل؛ 401 اعتبارنامه؛ 409 نیاز به انتخاب سطح | `src/app/api/auth/login/route.ts` |
| POST `/api/auth/logout` | session cookie | `{ok:true}` و پاک‌کردن نشست | `src/app/api/auth/logout/route.ts` |
| GET `/api/auth/session` | session cookie اختیاری | `{user: public user|null}` | `src/app/api/auth/session/route.ts` |
| PATCH `/api/user/learning-level` | احراز لازم؛ JSON سطح و دلیل انتخاب | `{selectedLevel}`؛ 400 ورودی؛ 401؛ 500 | `src/app/api/user/learning-level/route.ts` |
| POST `/api/user/guest-progress` | احراز لازم؛ progress مهمان از body | `{ok, imported, xpAdded?}`؛ 400 payload؛ 401؛ 500 | `src/app/api/user/guest-progress/route.ts` |

### Server Actions

- `setAppLanguage(value)` در `src/app/actions/language.ts`: `prs|en`, cookie و ترجیح حساب؛ زبان نامعتبر به prs محدود می‌شود.
- `saveExerciseAttempt(lessonId, exerciseIndex, selectedAnswer, attemptId)`: تصحیح سروری، idempotency با attemptId، وضعیت‌های reason در خروجی.
- `saveLessonProgress(lessonId)`: فقط پس از کامل شدن تمرین‌ها نهایی می‌کند، XP/streak را به‌روز و واژگان درس را وارد SRS می‌کند.
- `reviewVocabulary(vocabId, rating)`: rating از again/good/easy؛ تاریخ مرور بعدی را می‌نویسد.
- `queueVocabularyForReview(vocabId)`: واژه را برای مرور فوری وارد/به‌روزرسانی می‌کند.

چهار action آخر در `src/app/lesson/actions.ts` هستند. پاسخ دقیق هر action unionهای TypeScript همان فایل است. هیچ API مدیریت/گواهی پیدا نشد.

**شمارش:** ۶ مسیر Route Handler، ۵ Server Action. این شمارش فایل/تابع است، نه تضمین سلامت عملیاتی. قراردادهای body و خطاها با تست HTTP انتها‌به‌انتها در این ممیزی تأیید نشده‌اند (**PARTIAL**).
