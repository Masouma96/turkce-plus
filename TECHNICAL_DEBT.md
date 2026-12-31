# بدهی فنی و ریسک‌ها

مرتب‌شده بر اساس اثر عملیاتی و اعتماد به محصول؛ پیشنهادها برنامه اجرایی‌اند، نه ادعای اینکه در roadmap ثبت شده‌اند.

| اولویت | موضوع و شواهد | اثر | وضعیت |
|---|---|---|---|
| P0 | دسترسی مدیر و نقش‌ها وجود ندارد؛ helper انتشار curriculum در lib هست | محتوا/عملیات بدون workflow امن قابل مدیریت نیست | MISSING |
| P0 | استقرار، DB تولید، CI و backup از کد محلی اثبات نمی‌شوند | ریسک عرضه و بازیابی | NOT VERIFIED |
| P1 | `/dashboard` به خانه redirect می‌کند | لینک/انتظار کاربر نامنطبق؛ داشبورد مستقل وجود ندارد | PARTIAL |
| P1 | rate limit، CSRF defense مستقل و MFA شواهد ندارند | abuse و account takeover؛ نیاز به threat review | NOT VERIFIED/MISSING |
| P1 | تست‌ها اجرا نشده و script آزمون package نیست | regressionها ممکن است بی‌خبر بمانند | PARTIAL |
| P1 | `prisma generate` عادی با EPERM گزارش شده؛ `.tmp-generated-client` و `schema-temp.prisma` حاضرند | تولید client و پاکیزگی مخزن مبهم | NOT VERIFIED |
| P2 | README هنوز boilerplate create-next-app و rollout قدیمی است | onboarding ناقص و مرجعیت وضعیت ضعیف | PARTIAL |
| P2 | تمرین و محتوای درس JSON است | query/validation و ویرایش محتوا سخت‌تر از داده نرمال | انتخاب فعلی؛ محدودیت مقیاس NOT VERIFIED |
| P2 | SRS فقط واژگان دارد؛ بازی high score محلی است | شخصی‌سازی و پایداری انگیزش محدود | PARTIAL |
| P2 | audioUrl در schema ولی صوت بیرونی/فایل واقعی تأیید نشده | تجربه صوت به API مرورگر/داده وابسته است | NOT VERIFIED |
| P3 | مسیرهای localization چند فیلد legacy Fa/Prs دارند | نگهداری چندزبانه پیچیده‌تر | PARTIAL |

## مسیر رسیدگی پیشنهادی

1. تکمیل تصمیم production: محیط، secret، migration، backup/restore، logging و CI.
2. تست اجرای موجود: unit/integration و browser smoke در زبان‌ها/viewportها؛ تعیین قرارداد و افزودن تست‌ها پس از مجوز توسعه جداگانه.
3. تصمیم محصول برای داشبورد واقعی و workflow مدیریت curriculum/role.
4. بررسی امنیتی auth و حفاظت endpointها.
5. استانداردسازی محتوای JSON، localization و سیاست audio؛ سپس گواهی/achievement فقط در صورت نیاز محصول.

هیچ‌یک از موارد بالا در این کار پیاده‌سازی نشده؛ این کار مستندسازی فقط‌خواندنی است.
