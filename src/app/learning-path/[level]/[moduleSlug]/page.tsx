import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { calculateRequiredProgress, getCompletedLessonIds, resolvePathVersion } from '@/lib/curriculum';
import { getAppLanguage } from '@/lib/language';
import { isLearningLevel, learningLevelCopy } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

export const instant = false;

export default async function LearningModulePage({ params }: { params: Promise<{ level: string; moduleSlug: string }> }) {
  const { level: rawLevel, moduleSlug } = await params;
  if (!isLearningLevel(rawLevel)) notFound();

  const [path, user, lang] = await Promise.all([
    prisma.learningPath.findUnique({ where: { level_track: { level: rawLevel, track: 'standard' } } }),
    getCurrentUser(false),
    getAppLanguage(),
  ]);
  if (!path) notFound();

  const version = await resolvePathVersion(path.id, user?.id, undefined, user?.selectedLevel === rawLevel);
  if (!version || version.status === 'DRAFT') notFound();
  const curriculumModule = await prisma.learningModule.findFirst({
    where: { pathVersionId: version.id, slug: moduleSlug },
    include: {
      units: {
        orderBy: { position: 'asc' },
        include: {
          placements: {
            orderBy: { position: 'asc' },
            include: {
            lesson: { select: { id: true, order: true, level: true, titleFa: true, titlePrs: true, titleTr: true } },
            requires: { include: { prerequisite: { select: { lessonId: true } } } },
            },
          },
        },
      },
    },
  });
  if (!curriculumModule) notFound();

  const isDari = lang === 'prs';
  const placements = curriculumModule.units.flatMap((unit) => unit.placements);
  const allRelevantLessonIds = placements.flatMap((placement) => [
    placement.lessonId,
    ...placement.requires.map(({ prerequisite }) => prerequisite.lessonId),
  ]);
  const completedIds = await getCompletedLessonIds(user?.id, allRelevantLessonIds);
  const moduleProgress = calculateRequiredProgress(placements, completedIds);

  return (
    <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF9F6] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <nav aria-label={isDari ? 'مسیر راهنما' : 'Breadcrumb'} className="mb-6 text-sm">
          <Link href="/learning-paths" className="font-bold text-blue-700 hover:text-blue-900">{isDari ? 'مسیرها' : 'Paths'}</Link>
          <span className="mx-2 text-stone-400">/</span>
          <Link href={`/learning-path/${rawLevel}`} className="font-bold text-blue-700 hover:text-blue-900">{rawLevel} · {learningLevelCopy[rawLevel][isDari ? 'prs' : 'en']}</Link>
        </nav>

        <header className="mb-6 rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-6 text-white sm:p-8">
          <p className="text-xs font-bold tracking-widest text-blue-200">{isDari ? `ماژول ${curriculumModule.position}` : `MODULE ${curriculumModule.position}`}</p>
          <h1 className="mt-2 text-3xl font-black">{isDari ? curriculumModule.titlePrs : curriculumModule.titleEn}</h1>
          <p dir="ltr" className="mt-2 text-sm text-blue-100">{curriculumModule.titleTr}</p>
          {user && moduleProgress.percent !== null && <p className="mt-4 text-sm text-blue-100">{isDari ? 'پیشرفت الزامی:' : 'Required progress:'} {moduleProgress.completed}/{moduleProgress.total} · {moduleProgress.percent}%</p>}
        </header>

        {curriculumModule.units.map((unit) => {
          const unitProgress = calculateRequiredProgress(unit.placements, completedIds);
          return (
            <section key={unit.id} className="mb-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-blue-700">{isDari ? `بخش ${unit.position}` : `UNIT ${unit.position}`}</p>
                  <h2 className="mt-1 text-xl font-black">{isDari ? unit.titlePrs : unit.titleEn}</h2>
                  <p dir="ltr" className="mt-1 text-sm text-stone-500">{unit.titleTr}</p>
                </div>
                {user && unitProgress.percent !== null && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">{unitProgress.completed}/{unitProgress.total} · {unitProgress.percent}%</span>}
              </div>
              {unit.placements.length ? (
                <ol className="space-y-3">
                  {unit.placements.map((placement) => {
                    const complete = completedIds.has(placement.lessonId);
                    const locked = Boolean(user && placement.requires.some(({ prerequisite }) => !completedIds.has(prerequisite.lessonId)));
                    return <li key={placement.id}>
                      {locked
                        ? <div aria-disabled="true" className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-slate-50 p-4 text-slate-500">
                          <div className="flex min-w-0 items-center gap-3">
                            <span dir="ltr" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-sm font-bold">{placement.position}</span>
                            <div className="min-w-0">
                              <h3 className="font-bold">{isDari ? placement.lesson.titlePrs || placement.lesson.titleFa : placement.lesson.titleTr}</h3>
                              <p className="mt-1 text-xs">{isDari ? 'پس از تکمیل پیش‌نیازها باز می‌شود' : 'Complete prerequisites to unlock'}</p>
                            </div>
                          </div>
                          <span aria-hidden="true">🔒</span>
                        </div>
                        : <Link href={`/lesson/${placement.lesson.id}?pathVersion=${version.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 p-4 transition hover:border-blue-400 hover:bg-blue-50/40">
                        <div className="flex min-w-0 items-center gap-3">
                          <span dir="ltr" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${complete ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`}>{complete ? '✓' : placement.position}</span>
                          <div className="min-w-0">
                            <h3 className="font-bold">{isDari ? placement.lesson.titlePrs || placement.lesson.titleFa : placement.lesson.titleTr}</h3>
                            <p dir="ltr" className="mt-1 text-xs text-stone-500">{placement.isRequired ? (isDari ? 'الزامی' : 'Required') : (isDari ? 'اختیاری' : 'Optional')} · {placement.lesson.level}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-blue-700">{complete ? (isDari ? 'مرور' : 'Review') : (isDari ? 'شروع' : 'Start')} {isDari ? '←' : '→'}</span>
                      </Link>}
                    </li>;
                  })}
                </ol>
              ) : <p className="text-sm text-slate-500">{isDari ? 'در این بخش هنوز درسی منتشر نشده است.' : 'No lessons have been published in this unit yet.'}</p>}
            </section>
          );
        })}
      </div>
    </main>
  );
}
