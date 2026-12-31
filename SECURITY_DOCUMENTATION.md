# امنیت و حفاظت اطلاعات

## کنترل‌های موجود

- رمز با `node:crypto` scrypt و salt در `src/lib/auth.ts` هش می‌شود؛ مقدار خام ذخیره نمی‌شود.
- token نشست تصادفی و hash آن در `AuthSession` نگهداری می‌شود؛ cookie دارای HttpOnly، SameSite=Lax، Secure در production و انقضای ۳۰روزه است.
- APIها ورودی را بررسی می‌کنند؛ ایمیل/رمز محدودیت دارند؛ progress و جواب تمرین در سرور اعتبارسنجی می‌شوند.
- queryهای خام حساس از template tagged Prisma استفاده می‌کنند و پارامتری‌اند.
- `.env` در این ممیزی باز/درج نشده. `.env.example` تنها placeholder مستند دارد.

## خلأها و وضعیت

| موضوع | وضعیت | شواهد/محدودیت |
|---|---|---|
| رمزگذاری رمز و نشست | PARTIAL | پیاده‌سازی دیده شد؛ آزمون امنیتی مستقل نشد |
| نقش/دسترسی مدیر | MISSING | role/admin route ندارد |
| محدودسازی درخواست login/register | NOT VERIFIED | middleware یا limit مشخصی در مسیر بررسی‌شده دیده نشد |
| MFA/SSO | MISSING | ارائه‌دهنده/جریان پیدا نشد |
| سیاست حریم خصوصی/حذف حساب | NOT VERIFIED | در scope سورس بررسی‌شده سند/جریان کامل پیدا نشد |
| حفاظت CSRF | NOT VERIFIED | SameSite=Lax موجود؛ دفاع مستقل/آزمون CSRF اثبات نشد |
| مدیریت secret تولید | NOT VERIFIED | پیکربندی provider production در دسترس/اثبات نبود |

## توصیه عملی

قبل از عرضه عمومی، rate limit و مانیتورینگ تلاش ورود، فرایند حذف/دریافت داده کاربر، بازبینی CSRF/CORS و سیاست backup/retention را با threat model واقعی ارزیابی کنید. این موارد نتیجه ممیزی امنیتی نفوذی نیستند.
