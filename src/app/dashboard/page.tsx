import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getCurrentUser } from '@/lib/auth';
import { calculateRequiredProgress, resolvePathVersion } from '@/lib/curriculum';
import { prisma } from '@/lib/prisma';
import { getAppLanguage } from '@/lib/language';
import { learningLevelCopy } from '@/lib/learning-level';
import { parseLearningLevelQuery } from '@/lib/learning-level-policy';
import LevelSwitcher from '@/components/LevelSwitcher';
import GuestProgressSync from '@/components/GuestProgressSync';

export const instant = false;

async function DashboardContent({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  const user = await getCurrentUser(false);
  if (!user) redirect('/login');
  const query = await searchParams;
  const parsedLevel = parseLearningLevelQuery(query.level);
  if (!parsedLevel.valid) redirect('/dashboard');
  const activeLevel = parsedLevel.level ?? user.selectedLevel;
  const lang = await getAppLanguage();
  const isDari = lang === 'prs';
  const now = new Date();

  let lessons: Array<{ id: string; level: string; order: number; titleTr: string; titlePrs: string; titleFa: string; isRequired: boolean; pathVersionId: string }> = [];
  let curriculumModules: Array<{
    id: string;
    slug: string;
    position: number;
    titleFa: string;
    titlePrs: string;
    titleEn: string;
    titleTr: string;
    units: Array<{
      id: string;
      slug: string;
      position: number;
      titleFa: string;
      titlePrs: string;
      titleEn: string;
      titleTr: string;
      lessons: typeof lessons;
    }>;
  }> = [];
  let completed: Array<{ lessonId: string; score: number; completedAt: Date; lesson: { id: string; level: string; order: number; titleTr: string; titlePrs: string; titleFa: string } }> = [];
  let dueCount = 0;
  let dataUnavailable = false;
  try {
    const [pathRows, progressRows, dueRows] = await Promise.all([
      prisma.learningPath.findMany({
        include: {
          versions: {
            where: { status: 'PUBLISHED' },
            orderBy: { version: 'desc' },
            take: 1,
            include: {
              modules: {
                include: {
                  units: {
                    include: { placements: { where: { isRequired: true }, select: { id: true } } },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.userLessonProgress.findMany({ where: { userId: user.id, isCompleted: true }, orderBy: { completedAt: 'desc' }, select: { lessonId: true, score: true, completedAt: true, lesson: { select: { id: true, level: true, order: true, titleTr: true, titlePrs: true, titleFa: true } } } }),
      prisma.userVocabSRS.count({ where: { userId: user.id, nextReviewDate: { lte: now } } }),
    ]);
    completed = progressRows;
    dueCount = dueRows;

    const selectedPath = pathRows.find((path) => path.level === activeLevel && path.track === 'standard');
    const version = selectedPath ? await resolvePathVersion(selectedPath.id, user.id) : null;
    if (version && version.status !== 'DRAFT') {
      const modules = await prisma.learningModule.findMany({
        where: { pathVersionId: version.id },
        orderBy: { position: 'asc' },
        include: {
          units: {
            orderBy: { position: 'asc' },
            include: {
              placements: {
                orderBy: { position: 'asc' },
                include: { lesson: { select: { id: true, level: true, order: true, titleTr: true, titlePrs: true, titleFa: true } } },
              },
            },
          },
        },
      });
      let lessonNumber = 0;
      curriculumModules = modules.map((module) => ({
        id: module.id,
        slug: module.slug,
        position: module.position,
        titleFa: module.titleFa,
        titlePrs: module.titlePrs,
        titleEn: module.titleEn,
        titleTr: module.titleTr,
        units: module.units.map((unit) => ({
          id: unit.id,
          slug: unit.slug,
          position: unit.position,
          titleFa: unit.titleFa,
          titlePrs: unit.titlePrs,
          titleEn: unit.titleEn,
          titleTr: unit.titleTr,
          lessons: unit.placements.map((placement) => ({
            ...placement.lesson,
            order: ++lessonNumber,
            isRequired: placement.isRequired,
            pathVersionId: version.id,
          })),
        })),
      }));
      lessons = modules.flatMap((module) => module.units.flatMap((unit) => unit.placements.map((placement) => ({
        ...placement.lesson,
        order: ++lessonNumber,
        isRequired: placement.isRequired,
        pathVersionId: version.id,
      }))));
    }
  } catch (error) {
    console.error('Loading learner dashboard failed:', error);
    dataUnavailable = true;
  }

  const completedIds = new Set(completed.filter((item) => item.lesson.level === activeLevel).map((item) => item.lessonId));
  const nextLesson = lessons.find((lesson) => lesson.isRequired && !completedIds.has(lesson.id));
  const pathProgress = calculateRequiredProgress(lessons.map(({ id, isRequired }) => ({ lessonId: id, isRequired })), completedIds);
  const progressPercent = pathProgress.percent;
  const selectedLevelLabel = learningLevelCopy[activeLevel][isDari ? 'prs' : 'en'];
  const displayName = user.name?.trim() || user.email.split('@')[0];
  const nextLessonHref = nextLesson ? `/lesson/${nextLesson.id}?pathVersion=${nextLesson.pathVersionId}` : null;
  const primaryHref = nextLessonHref ?? (dueCount ? '/review' : `/learning-path/${activeLevel}`);
  const primaryLabel = nextLesson
    ? (isDari ? 'ادامهٔ یادگیری' : 'Continue learning')
    : dueCount
      ? (isDari ? 'شروع مرور امروز' : 'Start today’s review')
      : (isDari ? 'دیدن مسیر یادگیری' : 'View learning path');

  return <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF9F6] px-4 py-6 text-slate-900 sm:px-6 sm:py-9">
    <GuestProgressSync />
    <div className="mx-auto max-w-5xl">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-3" aria-label="Türkçe Plus home">
          <span dir="ltr" className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 font-black text-white">T+</span>
          <span dir="ltr" className="font-extrabold tracking-tight">Türkçe Plus</span>
        </Link>
        <div className="flex items-center gap-2 text-xs font-bold">
          <LevelSwitcher key={activeLevel} selectedLevel={activeLevel} compact />
          <span className="rounded-xl border border-stone-200 bg-white px-3 py-2">{displayName}</span>
          <Link href="/learning-paths" className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-slate-600 hover:border-blue-400 hover:text-blue-800">{isDari ? 'همهٔ مسیرها' : 'All paths'}</Link>
          <Link href="/" className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-slate-600 hover:border-blue-400 hover:text-blue-800">{isDari ? 'صفحهٔ اصلی' : 'Home'}</Link>
        </div>
      </header>

      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-6 text-white shadow-lg sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200">{isDari ? 'داشبورد یادگیری من' : 'MY LEARNING DASHBOARD'}</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">{isDari ? `سلام ${displayName}، آماده‌ای؟` : `Hi ${displayName}, ready to learn?`}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">{isDari ? `سطح انتخابی: ${activeLevel} · ${selectedLevelLabel}. این انتخاب تعیین سطح آزمون‌شده نیست.` : `Selected level: ${activeLevel} · ${selectedLevelLabel}. This is your choice, not a verified assessment.`}</p>
            {nextLesson && <div className="mt-5 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
              <p className="text-xs font-bold text-blue-200">{isDari ? 'درس بعدی شما' : 'YOUR NEXT LESSON'}</p>
              <p className="mt-1 text-xl font-black">{isDari ? nextLesson.titlePrs || nextLesson.titleFa : nextLesson.titleTr}</p>
            </div>}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            <span className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-bold">⭐ {user.xp.toLocaleString(isDari ? 'fa-AF' : 'en-US')} XP</span>
            <span className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-bold">🔥 {user.streakDays.toLocaleString(isDari ? 'fa-AF' : 'en-US')} {isDari ? 'روز' : 'days'}</span>
          </div>
          <Link href={primaryHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-black text-blue-900 transition hover:bg-blue-50">{primaryLabel}<span className="ms-2" aria-hidden="true">{isDari ? '←' : '→'}</span></Link>
        </div>
      </section>
      <section aria-label={isDari ? 'ابزارهای تمرین سریع' : 'Quick practice tools'} className="mt-5 grid gap-3 sm:grid-cols-3">
        <Link href="/review" className="flex min-h-24 items-center justify-between rounded-2xl border border-blue-100 bg-white p-4 text-slate-900 shadow-sm transition hover:border-blue-400">
          <div><p className="text-xs font-bold text-blue-700">SRS</p><h2 className="mt-1 font-black">{isDari ? 'مرور واژگان' : 'Vocabulary review'}</h2><p className="mt-1 text-xs text-slate-500">{dueCount} {isDari ? 'واژه موعددار' : 'due words'}</p></div><span aria-hidden="true" className="text-2xl">🧠</span>
        </Link>
        <Link href="/game" className="flex min-h-24 items-center justify-between rounded-2xl border border-orange-100 bg-white p-4 text-slate-900 shadow-sm transition hover:border-orange-400">
          <div><p className="text-xs font-bold text-orange-700">{isDari ? 'تمرین روزانه' : 'DAILY PRACTICE'}</p><h2 className="mt-1 font-black">{isDari ? 'بازی پسوندها' : 'Suffix game'}</h2></div><span aria-hidden="true" className="text-2xl">⚡</span>
        </Link>
        <Link href="/#speaking-practice" className="flex min-h-24 items-center justify-between rounded-2xl border border-emerald-100 bg-white p-4 text-slate-900 shadow-sm transition hover:border-emerald-400">
          <div><p className="text-xs font-bold text-emerald-700">{isDari ? 'گفتاری / شنیداری' : 'SPEAKING / LISTENING'}</p><h2 className="mt-1 font-black">{isDari ? 'تمرین مکالمه' : 'Conversation practice'}</h2></div><span aria-hidden="true" className="text-2xl">🎙️</span>
        </Link>
      </section>

      {dataUnavailable && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{isDari ? 'اطلاعات پیشرفت فعلاً بارگذاری نشد. لطفاً کمی بعد دوباره تلاش کنید.' : 'Your learning data could not be loaded right now. Please try again shortly.'}</p>}


      <section className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]" aria-label={isDari ? 'نقشه مسیر و برنامه روزانه' : 'Learning map and daily plan'}>
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-bold text-blue-700">{activeLevel} · {isDari ? 'مسیر فعال' : 'ACTIVE PATH'}</p><h2 className="mt-1 text-2xl font-black">{isDari ? 'نقشهٔ درس‌های این سطح' : 'Lessons at this level'}</h2></div>
            {progressPercent !== null && <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-800">{progressPercent}%</span>}
          </div>
          {progressPercent !== null && <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={isDari ? 'پیشرفت مسیر' : 'Learning path progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent}><div className="h-full rounded-full bg-blue-600" style={{ width: `${progressPercent}%` }} /></div>}
          {curriculumModules.length ? curriculumModules.map((module) => (
            <article key={module.id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-4"><p className="text-xs font-bold text-slate-500">{isDari ? `ماژول ${module.position}` : `MODULE ${module.position}`}</p><h3 className="mt-1 text-xl font-black">{isDari ? module.titlePrs || module.titleFa : module.titleEn || module.titleTr}</h3></div>
              <div className="grid gap-3">
                {module.units.map((unit) => (
                  <section key={unit.id} className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
                    <p className="text-xs font-bold text-slate-500">{isDari ? `واحد ${unit.position}` : `UNIT ${unit.position}`}</p>
                    <h4 className="mt-1 font-extrabold">{isDari ? unit.titlePrs || unit.titleFa : unit.titleEn || unit.titleTr}</h4>
                    <div className="mt-3 grid gap-2">
                      {unit.lessons.map((lesson) => {
                        const isCompleted = completedIds.has(lesson.id);
                        const isCurrent = lesson.id === nextLesson?.id;
                        return <Link key={lesson.id} href={`/lesson/${lesson.id}?pathVersion=${lesson.pathVersionId}`} className={`flex min-h-14 items-center gap-3 rounded-xl border bg-white px-3 py-3 transition ${isCurrent ? 'border-blue-400 ring-2 ring-blue-100' : 'border-stone-200 hover:border-blue-300'}`}>
                          <span dir="ltr" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-black ${isCompleted ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`}>{isCompleted ? '✓' : lesson.order}</span>
                          <span className="min-w-0 flex-1 text-sm font-bold">{isDari ? lesson.titlePrs || lesson.titleFa : lesson.titleTr}</span>
                          <span className="hidden text-[11px] font-bold text-slate-500 sm:inline">🎧 🗣️ 📖 ✍️</span>
                        </Link>;
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </article>
          )) : <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">{isDari ? `درس منتشرشده‌ای برای سطح ${activeLevel} هنوز آماده نیست.` : `No published lessons are available for ${activeLevel} yet.`}</p>}
        </div>
        <aside className="lg:sticky lg:top-24">
          <article className="rounded-3xl border border-orange-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-orange-700">{isDari ? 'برنامهٔ امروز' : 'TODAY’S PLAN'}</p>
            <h2 className="mt-1 text-lg font-black">{isDari ? 'قدم‌های کوتاه، پیشرفت واقعی' : 'Small steps, real progress'}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-3"><span>{isDari ? 'مرور واژگان' : 'Vocabulary review'}</span><Link href="/review" className="font-bold text-blue-700">{dueCount || '✓'}</Link></li>
              <li className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-3"><span>{isDari ? 'یک درس تازه' : 'One new lesson'}</span>{nextLessonHref ? <Link href={nextLessonHref} className="font-bold text-blue-700">{isDari ? 'شروع' : 'Start'}</Link> : <span>✓</span>}</li>
              <li className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-3"><span>{isDari ? 'تمرین گفتاری' : 'Speaking practice'}</span><Link href="/#speaking-practice" className="font-bold text-blue-700">{isDari ? 'شروع' : 'Start'}</Link></li>
            </ul>
          </article>
        </aside>
      </section>

      <section className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-bold text-slate-500">{isDari ? 'فعالیت‌های اخیر' : 'RECENT ACTIVITY'}</p><h2 className="mt-1 text-xl font-black">{isDari ? 'درس‌های تکمیل‌شده' : 'Completed lessons'}</h2></div><Link href="/" className="text-xs font-bold text-blue-700 hover:text-blue-900">{isDari ? 'همهٔ درس‌ها ←' : 'All lessons →'}</Link></div>
        {completed.length ? <ul className="divide-y divide-stone-100">{completed.slice(0, 4).map((item) => <li key={item.lessonId} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-700">✓</span><div><p className="text-sm font-bold">{isDari ? item.lesson.titlePrs || item.lesson.titleFa : item.lesson.titleTr}</p><p className="mt-0.5 text-xs text-stone-500">{item.lesson.level} · {new Intl.DateTimeFormat(isDari ? 'fa-AF' : 'en-US', { dateStyle: 'medium' }).format(item.completedAt)}</p></div></div><span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">{item.score} XP</span></li>)}</ul> : <div className="rounded-2xl bg-[#FAF9F6] p-5 text-sm text-stone-600">{pathProgress.total
          ? <>{isDari ? 'هنوز درسی تکمیل نکرده‌ای. با اولین درس الزامی شروع کن؛ پیشرفتت اینجا ثبت می‌شود.' : 'No required lessons completed yet. Start the first one and progress will appear here.'}{nextLessonHref && <Link href={nextLessonHref} className="ms-2 font-bold text-blue-700">{isDari ? 'شروع درس ←' : 'Start a lesson →'}</Link>}</>
          : <>{isDari ? 'هنوز محتوای الزامی منتشرشده‌ای در این سطح وجود ندارد. مسیرهای آماده را ببینید.' : 'There are no published required lessons at this level yet. Browse the available paths.'}<Link href="/learning-paths" className="ms-2 font-bold text-blue-700">{isDari ? 'دیدن مسیرها ←' : 'Browse paths →'}</Link></>}</div>}
      </section>
    </div>
  </main>;
}

export default function DashboardPage({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  return <Suspense fallback={<main className="grid min-h-[60vh] place-items-center bg-[#FAF9F6]"><div role="status" aria-label="Loading dashboard" className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" /></main>}><DashboardContent searchParams={searchParams} /></Suspense>;
}
