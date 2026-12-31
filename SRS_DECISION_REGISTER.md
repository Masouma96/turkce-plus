# دفتر ثبت تصمیم‌های SRS

`APPROVED` یعنی کاربر آن تصمیم را صریحاً تأیید کرده است. تأیید محصولی به معنی تصویب جزئیات schema/API یا اجرای migration نیست.

## APPROVED — تصمیم‌های محصولی کاربر

| شناسه | تصمیم نهایی | دامنه/تفسیر اجرایی |
|---|---|---|
| A-01 | الگوریتم فعلی زمان‌بندی واژگان در V1 حفظ شود. | تغییر الگوریتم در V1 انجام نشود؛ نسخه الگوریتم برای eventهای جدید ثبت شود. |
| A-02 | response time در V1 بر زمان‌بندی اثر نگذارد. | ثبت آن در V1 فقط telemetry/گزارش است؛ ورودی scheduler یا معیار mastery مصوب نیست و correctness از پاسخ تصحیح‌شده می‌آید. |
| A-03 | Mastery با ۳ پاسخ صحیح متوالی و حداقل ۷ روز فاصله از اولین تا سومین پاسخ صحیح تعیین شود. | تفسیر فنی پیش‌فرض: span زمانی first→third موفق حداقل ۷ روز است؛ با cadence فعلی ۱ و ۶ روز هم‌ساز است. |
| A-04 | سقف مرور ۲۵ کارت در هر نشست باشد. | سقف روی تعداد کارت ارائه‌شده در نشست است؛ موارد باقی‌مانده due می‌مانند و موعدشان به‌خاطر cap جابه‌جا نمی‌شود. |
| A-05 | آیتم‌های Grammar authored و versioned و هماهنگ با نسخه‌بندی مسیر باشند. | آیتم منتشرشده immutable است؛ اصلاح محتوا نسخه جدید می‌سازد. اتصال دقیق به Lesson/PathVersion در طراحی فنی تعریف می‌شود. |
| A-06 | offline sync در MVP پیاده‌سازی نشود. | فقط eventهای server-acknowledged پایدارند؛ تلاش بدون اتصال ثبت نمی‌شود و UI باید خطا/نیاز به retry را نشان دهد. |
| A-07 | پیش از هر تغییر DB، backup خودکار روزانه فعال باشد. | Gate عملیاتی برای هر migration/backfill؛ فعال‌بودن آن در محیط هدف هنوز باید با مدرک تأیید شود. |
| A-08 | migration مخرب بدون تأیید صریح اجرا نشود. | هیچ drop/overwrite غیرقابل‌بازگشت در طرح یا اجرا مجاز نیست؛ rollback plan لازم است. |
| D-01 | SRS واژه و گرامر را پشتیبانی کند. | grammar در V1 با محتوای authored و versioned تعریف شده است. |
| D-02 | SRS از `UserLessonProgress` مستقل باشد. | آن مدل مرجع تکمیل درس باقی می‌ماند. |
| D-03 | مرور SRS XP تکمیل درس را دوباره ندهد. | تغییر score/progress درس از مسیر مرور ممنوع است. |
| D-04 | تغییر سطح CEFR تاریخچه SRS را پاک نکند. | state مرور در سطح user و مستقل از selectedLevel نگهداری شود. |
| D-05 | داده مرور با نسخه محتوای مبدأ سازگار بماند. | مدل/version pin و snapshot در technical design آمده است. |
| D-06 | correctness، پاسخ غلط و زمان پاسخ قابل ثبت باشند. | response time در V1 از scheduling جداست. |
| D-07 | پاسخ درست فاصله را افزایش دهد و غلط/فراموشی مرور زودتر بیاورد. | با algorithm فعلی، بدون ساخت algorithm موازی. |
| D-08 | تکرار همان review request سابقه/schedule را دوباره اعمال نکند. | نیازمندی idempotency؛ سازوکار پیشنهادی unique attempt ID. |
| D-09 | واژه مجاز پس از یادگیری وارد صف شود؛ مورد غیرفعال/حذف‌شده وارد صف جدید نشود. | enqueue باید idempotent و فقط برای محتوای فعال باشد. |

## PROPOSED — جزئیات فنی برای review

| شناسه | پیشنهاد | دلیل | تأیید لازم پیش از اعمال |
|---|---|---|---|
| P-01 | state عمومی مرور و event history مشترک برای vocab/grammar؛ حفظ `UserVocabSRS` تا backfill و cutover اثبات شود. | نیازهای correctness/history/version در جدول فعلی جا نمی‌شوند؛ مسیر افزایشی rollback-friendly می‌ماند. | بله؛ schema/data rollout است. |
| P-02 | `ReviewItem` پایدار + نسخه immutable محتوا که `PathVersion` و در واژه‌ها `Lesson.contentVersion` را ثبت کند. | محتوای منتشرشده و پاسخ هر کوشش باید قابل بازسازی باشد. | بله؛ سیاست pin و archive را ببینید. |
| P-03 | `ReviewState` برای snapshot جاری و `ReviewAttempt` append-only با unique `(userId, attemptId)`. | نگهداری state سریع و جلوگیری از دوباره‌کاری در retry. | بله؛ مدل دیتابیس است. |
| P-04 | Vocab state از ردیف‌های `UserVocabSRS` backfill شود و جدول قدیمی در مهاجرت اولیه حذف نشود. | بدون حذف داده موجود؛ امکان مقایسه و rollback. | بله؛ backup روزانه باید ثابت شود. |
| P-05 | due ordering: قدیمی‌ترین `nextReviewAt` اول؛ سقف ۲۵ کارت در نشست با session marker در مرورگر. | cap را بدون دست‌کاری due date اجرا می‌کند. | جزئیات session marker باید review شود. |
| P-06 | Again/Good/Easy به الگوریتم فعلی map شود؛ پاسخ غلط فقط Again؛ Good پیش‌فرض درست و Easy خودارزیابی پس از پاسخ درست. | حفظ منطق موجود و رفتار روشن. | معنای rating در UX بررسی شود. |
| P-07 | correctness از rubric سرور بیاید؛ زمان پاسخ اندازه‌گیری/ذخیره شود ولی scheduler آن را نخواند. | جلوگیری از اعتماد به client و رعایت تصمیم عدم اثر زمان. | bounds/privacy در review فنی. |
| P-08 | GrammarReviewItem نسخه‌دار به PathVersion وصل شود؛ user state و event از vocab جداگانه فیزیکی یا با generic type-safe key نگهداری شود. | گرامر authored/versioned و history مستقل را فراهم می‌کند. | انتخاب generic مقابل جداگانه پیش از migration. |
| P-09 | offline در MVP نیست؛ در failure کارت از UI تا پایان همان صفحه برداشته نشود و retry دستی ممکن باشد. | خطای شبکه را شفاف می‌کند بدون ادعای offline sync. | پس از reload آفلاین فقط server state تضمین می‌شود. |

## NEEDS_USER_APPROVAL — جزئیات باقی‌مانده

| شناسه | موضوع | چرا تأیید لازم است |
|---|---|---|
| U-01 | retention متن/history پس از حذف یا archive | با privacy، FK و حذف داده مرتبط است. |
| U-02 | pin کردن کاربر به نسخه آیتم در برابر انتقال به نسخه جدید | رفتار محتوای جاری و migration تاریخچه را تعیین می‌کند. |
| U-03 | dual-write در دوره cutover یا backfill+compare و سپس cutover | بر rollback و پیچیدگی عملیاتی اثر دارد. |
| U-04 | تعریف شروع/پایان review session برای سقف مصوب ۲۵ کارت | sessionStorage همان tab/refresh فعلاً پیشنهاد فنی است؛ reset، resume و رفتار چند tab هنوز تصمیم/معیار نهایی ندارند. |

هیچ موردی که اثر schema، data retention یا rollout داشته باشد با برچسب APPROVED نهایی نشده، مگر اصول محصولی صریح جدول اول.
