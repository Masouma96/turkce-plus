import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { calculateRequiredProgress, getCompletedLessonIds, resolvePathVersion } from '@/lib/curriculum';
import { getAppLanguage } from '@/lib/language';
import { isLearningLevel, learningLevelCopy } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

export const instant = false;

export default async function LearningPathPage({ params }: { params: Promise<{ level: string }> }) {
  const { level: rawLevel } = await params;
  if (!isLearningLevel(rawLevel)) notFound();

  const [path, user, lang] = await Promise.all([
    prisma.learningPath.findUnique({ where: { level_track: { level: rawLevel, track: 'standard' } } }),
    getCurrentUser(false),
    getAppLanguage(),
  ]);
  const isDari = lang === 'prs';
  if (!path) return <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF9F6] px-4 py-10 text-slate-900 sm:px-6"><div className="mx-auto max-w-3xl rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-9"><p dir="ltr" className="text-sm font-bold text-blue-800">{rawLevel} · {learningLevelCopy[rawLevel][isDari ? 'prs' : 'en']}</p><h1 className="mt-2 text-2xl font-black">{isDari ? 'محتوای این سطح در حال آماده‌سازی است' : 'This level is being prepared'}</h1><p className="mt-3 text-sm leading-6 text-slate-700">{isDari ? 'هنوز مسیر ترکی منتشرشده‌ای برای این سطح نداریم. سطح انتخاب‌شدهٔ شما تغییر نمی‌کند و می‌توانید مسیرهای دیگر را بررسی کنید.' : 'There is no published Turkish path at this level yet. Your selected level stays unchanged; you can explore the other paths.'}</p><Link href="/learning-paths" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{isDari ? 'دیدن همهٔ مسیرها' : 'Explore all paths'}</Link></div></main>;

  const version = await resolvePathVersion(path.id, user?.id, undefined, user?.selectedLevel === rawLevel);
  const modules = version && version.status !== 'DRAFT'
    ? await prisma.learningModule.findMany({
        where: { pathVersionId: version.id },
        orderBy: { position: 'asc' },
        include: {
          units: {
            orderBy: { position: 'asc' },
            include: {
              placements: {
                orderBy: { position: 'asc' },
                include: {
                  lesson: { select: { id: true, order: true, level: true, titleFa: true, titlePrs: true, titleTr: true } },
                  requires: { select: { prerequisite: { select: { lessonId: true } } } },
                },
              },
            },
          },
        },
      })
    : [];
  const placements = modules.flatMap((module) => module.units.flatMap((unit) => unit.placements));
  const relevantLessonIds = placements.flatMap((placement) => [placement.lessonId, ...placement.requires.map(({ prerequisite }) => prerequisite.lessonId)]);
  const completedIds = await getCompletedLessonIds(user?.id, relevantLessonIds);
  const pathProgress = calculateRequiredProgress(placements, completedIds);
  const nextLesson = placements.find((placement) => placement.isRequired && !completedIds.has(placement.lessonId)
    && placement.requires.every(({ prerequisite }) => completedIds.has(prerequisite.lessonId)));

  return (
    <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF9F6] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/learning-paths" className="text-sm font-bold text-blue-700 hover:text-blue-900">{isDari ? 'همهٔ مسیرها →' : '← All paths'}</Link>
            <p dir="ltr" className="mt-4 text-sm font-bold text-blue-700">{rawLevel} · {learningLevelCopy[rawLevel][isDari ? 'prs' : 'en']}</p>
            <h1 className="mt-1 text-3xl font-black">{isDari ? path.titlePrs : path.titleEn}</h1>
            <p dir="ltr" className="mt-1 text-sm text-stone-500">{path.titleTr}</p>
          </div>
          <Link href={user ? '/dashboard' : '/'} className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-blue-400">
            {isDari ? (user ? 'داشبورد' : 'صفحهٔ اصلی') : (user ? 'Dashboard' : 'Home')}
          </Link>
        </header>

        {user && pathProgress.percent !== null && (
          <section aria-label={isDari ? 'پیشرفت مسیر' : 'Path progress'} className="mb-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-black">{isDari ? 'پیشرفت درس‌های الزامی' : 'Required lesson progress'}</h2>
                <p className="mt-1 text-sm text-slate-600">{pathProgress.completed} / {pathProgress.total} · {pathProgress.percent}%</p>
              </div>
              {nextLesson && <Link href={`/lesson/${nextLesson.lessonId}?pathVersion=${version?.id}`} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800">{isDari ? 'ادامهٔ یادگیری' : 'Continue learning'}</Link>}
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pathProgress.percent}>
              <div className="h-full rounded-full bg-blue-700" style={{ width: `${pathProgress.percent}%` }} />
            </div>
          </section>
        )}

        {pathProgress.total === 0 && (
          <p role="status" className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            {isDari ? `محتوای منتشرشدهٔ ${rawLevel} هنوز آماده نیست. انتخاب سطح شما تغییر نکرده است؛ می‌توانید مسیرهای آماده را ببینید.` : `${rawLevel} has no published required lessons yet. Your selected level is unchanged; you can explore paths that are ready.`}
            <Link href="/learning-paths" className="ms-2 font-bold text-blue-800 underline">{isDari ? 'دیدن مسیرهای آماده' : 'Browse paths'}</Link>
          </p>
        )}
        {pathProgress.total > 0 && !user && <p role="status" className="mb-5 rounded-2xl border border-blue-100 bg-white p-4 text-sm text-slate-600">{isDari ? 'برای ثبت و مشاهدهٔ پیشرفت شخصی، وارد حساب شوید.' : 'Sign in to save and view personal progress.'}</p>}

        {modules.length > 0 ? (
          <section className="space-y-4" aria-label={isDari ? 'ماژول‌ها' : 'Modules'}>
            {modules.map((module) => {
              const modulePlacements = module.units.flatMap((unit) => unit.placements);
              const progress = calculateRequiredProgress(modulePlacements, completedIds);
              return (
                <article key={module.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-blue-700">{isDari ? `ماژول ${module.position}` : `MODULE ${module.position}`}</p>
                      <h2 className="mt-1 text-xl font-black">{isDari ? module.titlePrs : module.titleEn}</h2>
                      <p dir="ltr" className="mt-1 text-sm text-stone-500">{module.titleTr}</p>
                    </div>
                    {user && progress.percent !== null && <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">{progress.completed}/{progress.total} · {progress.percent}%</span>}
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {module.units.map((unit) => {
                      const unitProgress = calculateRequiredProgress(unit.placements, completedIds);
                      return <Link key={unit.id} href={`/learning-path/${rawLevel}/${module.slug}`} className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 hover:border-blue-400">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-bold">{isDari ? unit.titlePrs : unit.titleEn}</h3>
                          {user && unitProgress.percent !== null && <span className="text-xs font-bold text-blue-800">{unitProgress.completed}/{unitProgress.total}</span>}
                        </div>
                        <p dir="ltr" className="mt-1 text-xs text-stone-500">{unit.titleTr}</p>
                      </Link>;
                    })}
                  </div>
                  <Link href={`/learning-path/${rawLevel}/${module.slug}`} className="mt-4 inline-flex text-sm font-bold text-blue-700 hover:text-blue-900">{isDari ? 'جزئیات ماژول ←' : 'View module details →'}</Link>
                </article>
              );
            })}
          </section>
        ) : pathProgress.total === 0 ? null : (
          <p role="status" className="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-slate-600">{isDari ? 'این نسخهٔ مسیر هنوز ماژولی ندارد.' : 'This path version does not contain modules yet.'}</p>
        )}
      </div>
    </main>
  );
}
