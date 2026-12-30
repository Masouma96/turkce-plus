import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getAppLanguage } from '@/lib/language';
import { learningLevelCopy, learningLevels } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

export const instant = false;

export default async function LearningPathsPage() {
  const [user, lang, paths] = await Promise.all([
    getCurrentUser(false),
    getAppLanguage(),
    prisma.learningPath.findMany({
      orderBy: { level: 'asc' },
      include: {
        versions: {
          where: { status: 'PUBLISHED' },
          orderBy: { version: 'desc' },
          take: 1,
          include: {
            modules: {
              include: {
                units: {
                  include: {
                    placements: { where: { isRequired: true }, select: { lessonId: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
  ]);
  const isDari = lang === 'prs';

  return (
    <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF9F6] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">{isDari ? 'مسیرهای آموزشی' : 'LEARNING PATHS'}</p>
            <h1 className="mt-1 text-3xl font-black">{isDari ? 'مسیرت را انتخاب کن' : 'Explore learning paths'}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              {isDari
                ? `سطح انتخابی شما ${user?.selectedLevel ?? 'A1'} فقط مسیر پیش‌فرض است. مشاهدهٔ مسیر دیگر، انتخاب سطح را تغییر نمی‌دهد.`
                : `Your selected level (${user?.selectedLevel ?? 'A1'}) is only the default path. Exploring another path will not change it.`}
            </p>
          </div>
          <Link href={user ? '/dashboard' : '/'} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-blue-400">
            {isDari ? 'بازگشت' : 'Back'}
          </Link>
        </header>

        <section aria-label={isDari ? 'سطح‌های آموزشی' : 'CEFR levels'} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {learningLevels.map((level) => {
            const path = paths.find((item) => item.level === level);
            if (!path) return <article key={level} className="flex min-h-52 flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><div><p dir="ltr" className="text-sm font-bold text-blue-700">{level} · {learningLevelCopy[level][isDari ? 'prs' : 'en']}</p><h2 className="mt-2 text-xl font-black">{isDari ? 'ترکی عمومی' : 'General Turkish'}</h2><p className="mt-1 text-sm text-slate-700">{isDari ? 'محتوای منتشرشده‌ای هنوز در دسترس نیست.' : 'Published content is not available yet.'}</p></div><div className="mt-auto flex items-end justify-between gap-3 pt-5"><p className="text-xs font-semibold text-amber-900">{isDari ? 'محتوا در حال آماده‌سازی' : 'Content in preparation'}</p><Link href={`/learning-path/${level}`} className="inline-flex min-h-11 items-center rounded-xl border border-blue-300 px-4 py-2 text-sm font-bold text-blue-900 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{isDari ? 'جزئیات' : 'Details'}</Link></div></article>;
            const version = path.versions[0];
            const requiredCount = new Set(version?.modules.flatMap((module) => module.units.flatMap((unit) => unit.placements.map((placement) => placement.lessonId))) ?? []).size;
            const available = Boolean(version && requiredCount > 0);
            return (
              <article key={path.id} className="flex min-h-52 flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p dir="ltr" className="text-sm font-bold text-blue-700">{path.level} · {learningLevelCopy[path.level][isDari ? 'prs' : 'en']}</p>
                    <h2 className="mt-2 text-xl font-black">{isDari ? path.titlePrs : path.titleEn}</h2>
                    <p dir="ltr" className="mt-1 text-sm text-stone-500">{path.titleTr}</p>
                  </div>
                  {user?.selectedLevel === path.level && <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-800">{isDari ? 'پیش‌فرض' : 'Default'}</span>}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <p className={`text-xs font-semibold ${available ? 'text-emerald-700' : 'text-amber-800'}`}>
                    {available
                      ? (isDari ? `${requiredCount} درس الزامی آماده` : `${requiredCount} required lessons available`)
                      : (isDari ? 'محتوا در حال آماده‌سازی' : 'Content in preparation')}
                  </p>
                  <Link href={`/learning-path/${path.level}`} className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800">
                    {isDari ? 'مشاهدهٔ مسیر' : 'View path'}
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
