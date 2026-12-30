import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import type { ComponentProps } from 'react';
import { prisma } from '@/lib/prisma';
import LessonClient from '@/components/LessonClient';
import type { LessonExercise } from '@/components/ExerciseRunner';
import { getCurrentUser } from '@/lib/auth';
import { getCompletedLessonIds, resolvePathVersion } from '@/lib/curriculum';
import { isLearningLevel } from '@/lib/learning-level';
import type { ExerciseProgressSnapshot } from '@/lib/lesson-progress';

const demo = { id: 'a1-01', level: 'A1', order: 1, titleFa: 'سلام، خداحافظی و معرفی خود', titleTr: 'Selamlaşma ve Tanışma', dialogues: [{ trFormal: 'Merhaba! Benim adım Emre. Senin adın ne?', trSpoken: 'Meraba! Benim adım Emre. Senin adın ne?', fa: 'سلام! اسم من امره است. اسم تو چیست؟' }, { trFormal: 'Merhaba Emre! Benim adım Sara. Memnun oldum.', trSpoken: 'Meraba Emre! Benim adım Sara. Memnun oldum.', fa: 'سلام امره! اسم من سارا است. از آشنایی خوشبختم.' }], grammarNotes: { titleFa: 'هماهنگی اصوات در جمع بستن', descriptionFa: 'اگر آخرین حرف صدادار ضخیم باشد پسوند -lar و اگر ظریف باشد پسوند -ler می‌گیرد.' }, exercises: [{ id: 'ex-1', type: 'fill_suffix', instructionFa: 'پسوند جمع مناسب را برای «شب» انتخاب کنید:', stem: 'Akşam', meaningFa: 'شب‌ها / عصرها', audioUrl: '', options: [{ text: 'lar', vowelType: 'back', isCorrect: true }, { text: 'ler', vowelType: 'front', isCorrect: false }], explanationFa: 'آخرین حرف صدادار Akşam، حرف ضخیم a است؛ پس -lar می‌گیرد.' }, { id: 'ex-2', type: 'word_order', instructionFa: 'کلمات را مرتب کنید:', promptFa: 'اسم من سارا است', words: ['Sara', 'adım', 'Benim'], answer: 'Benim adım Sara', explanationFa: 'ترتیب جمله: Benim adım Sara.' }] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function LessonContent({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pathVersion?: string | string[]; skill?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const preferredVersionId = typeof query.pathVersion === 'string' ? query.pathVersion : undefined;
  const focusSkill = typeof query.skill === 'string' ? query.skill.toUpperCase() : undefined;
  let lesson = null;
  try {
    lesson = await prisma.lesson.findUnique({ where: { id }, include: { vocabularies: true } });
  } catch { /* Demo content stays available without PostgreSQL. */ }
  const content = lesson ?? (id === demo.id ? demo : null);
  if (!content) notFound();
  let titleFa = content.titleFa;
  let titlePrs = 'titlePrs' in content ? content.titlePrs : undefined;
  let titleTr = content.titleTr;
  let grammarSource: unknown = content.grammarNotes;
  let dialoguesSource: unknown = content.dialogues;
  const exercises = Array.isArray(content.exercises) ? content.exercises as unknown as LessonExercise[] : [];
  const applyExercisePresentation = (items: LessonExercise[]) => items.map((exercise) => id === 'a1-01' && exercise.type === 'fill_suffix' && (exercise.id === 'a1-01-ex1' || exercise.stem === 'Akşam')
    ? {
        ...exercise,
        options: exercise.options.filter((option) => option.text !== 'lor'),
        explanationFa: 'آخرین واکه‌ی Akşam حرف ضخیم «a» است؛ پس پسوند آبی -lar می‌گیرد.',
        contrastExample: { stem: 'Ev', suffix: 'ler', result: 'Evler', explanationFa: 'آخرین واکه‌ی Ev حرف ظریف «e» است؛ پس پسوند نارنجی -ler می‌گیرد.' },
      }
    : exercise);
  let lessonExercises = applyExercisePresentation(exercises);
  let authenticated = false;
  let initialExerciseIndex = 0;
  let initialEarnedXp = 0;
  let initialCompleted = false;
  let initialProgress: ExerciseProgressSnapshot[] = [];
  let user = null as Awaited<ReturnType<typeof getCurrentUser>> | null;
  try {
    user = await getCurrentUser(false);
    authenticated = Boolean(user);
    if (user) {
      const progressRows = await prisma.$queryRaw<Array<{ currentExerciseIndex: number; earnedExerciseXp: number; score: number; isCompleted: boolean; exerciseProgress: unknown; exerciseSnapshot: unknown; lessonContentSnapshot: unknown }>>`SELECT "currentExerciseIndex", "earnedExerciseXp", "score", "isCompleted", "exerciseProgress", "exerciseSnapshot", "lessonContentSnapshot" FROM "UserLessonProgress" WHERE "userId" = ${user.id} AND "lessonId" = ${id} LIMIT 1`;
      const saved = progressRows[0];
      if (saved) {
        if (!saved.isCompleted) {
          if (Array.isArray(saved.exerciseSnapshot) && saved.exerciseSnapshot.length > 0) {
            lessonExercises = applyExercisePresentation(saved.exerciseSnapshot as unknown as LessonExercise[]);
          }
          if (isRecord(saved.lessonContentSnapshot)) {
            if (typeof saved.lessonContentSnapshot.titleFa === 'string') titleFa = saved.lessonContentSnapshot.titleFa;
            if (typeof saved.lessonContentSnapshot.titlePrs === 'string') titlePrs = saved.lessonContentSnapshot.titlePrs;
            if (typeof saved.lessonContentSnapshot.titleTr === 'string') titleTr = saved.lessonContentSnapshot.titleTr;
            if ('dialogues' in saved.lessonContentSnapshot) dialoguesSource = saved.lessonContentSnapshot.dialogues;
            if ('grammarNotes' in saved.lessonContentSnapshot) grammarSource = saved.lessonContentSnapshot.grammarNotes;
          }
        }
        initialExerciseIndex = saved.isCompleted ? lessonExercises.length : saved.currentExerciseIndex;
        initialEarnedXp = saved.earnedExerciseXp || saved.score;
        initialCompleted = saved.isCompleted;
        if (Array.isArray(saved.exerciseProgress)) {
          initialProgress = saved.exerciseProgress.flatMap((entry) => {
            if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return [];
            const state = entry as Record<string, unknown>;
            if (typeof state.exerciseId !== 'string' || typeof state.selectedAnswer !== 'string'
              || typeof state.attemptsCount !== 'number' || typeof state.isCompleted !== 'boolean'
              || typeof state.bestScore !== 'number' || typeof state.earnedXp !== 'number') return [];
            return [{ exerciseId: state.exerciseId, selectedAnswer: state.selectedAnswer, attemptsCount: state.attemptsCount, isCompleted: state.isCompleted, bestScore: state.bestScore, earnedXp: state.earnedXp }];
          });
        }
      }
    }
  } catch (error) {
    console.error('Loading saved lesson progress failed:', error);
  }
  if (focusSkill && focusSkill !== 'SPEAKING') {
    const preferredIndex = lessonExercises.findIndex((exercise) => {
      if (focusSkill === 'WRITING') return exercise.type === 'word_order';
      if (focusSkill === 'READING') return exercise.type === 'multiple_choice' || exercise.type === 'word_order';
      if (focusSkill === 'LISTENING') return exercise.type === 'fill_suffix' || exercise.type === 'multiple_choice';
      return false;
    });
    if (preferredIndex >= 0) initialExerciseIndex = preferredIndex;
  }
  const grammar = grammarSource as { titleFa?: string; descriptionFa?: string; titleEn?: string; descriptionEn?: string } | null;
  const dialogues = Array.isArray(dialoguesSource) ? dialoguesSource as Array<{ speaker?: string; trFormal: string; trSpoken?: string; fa: string; en?: string }> : [];
  const lessonView = { ...content, titleFa, titlePrs, titleTr };
  let navigation: ComponentProps<typeof LessonClient>['navigation'] = null;
  let blockedHref: string | null = null;
  if (isLearningLevel(content.level)) {
    try {
      const path = await prisma.learningPath.findUnique({
        where: { level_track: { level: content.level, track: 'standard' } },
      });
      if (path) {
        const version = await resolvePathVersion(path.id, user?.id, preferredVersionId, user?.selectedLevel === content.level);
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
                    include: {
                      lesson: { select: { id: true } },
                      requires: { include: { prerequisite: { select: { lessonId: true } } } },
                    },
                  },
                },
              },
            },
          });
          const routePlacements = modules.flatMap((module) => module.units.flatMap((unit) => unit.placements.map((placement) => ({
            ...placement,
            module,
          }))));
          const currentIndex = routePlacements.findIndex((placement) => placement.lessonId === id);
          if (currentIndex >= 0) {
            const completedIds = await getCompletedLessonIds(user?.id, routePlacements.map(({ lessonId }) => lessonId));
            const current = routePlacements[currentIndex];
            const previous = routePlacements[currentIndex - 1];
            const next = routePlacements[currentIndex + 1];
            const prerequisitesMet = current.requires.every((item) => completedIds.has(item.prerequisite.lessonId));
            if (user && !completedIds.has(id) && !prerequisitesMet) {
              blockedHref = `/learning-path/${content.level}/${current.module.slug}`;
            }
            const canOpenNext = next?.requires.every((item) => completedIds.has(item.prerequisite.lessonId)) ?? false;
            const lessonHref = (lessonId: string) => `/lesson/${lessonId}?pathVersion=${version.id}`;
            navigation = {
              pathHref: `/learning-path/${content.level}`,
              moduleHref: `/learning-path/${content.level}/${current.module.slug}`,
              moduleTitleFa: current.module.titleFa,
              moduleTitlePrs: current.module.titlePrs,
              moduleTitleEn: current.module.titleEn,
              moduleTitleTr: current.module.titleTr,
              lessonNumber: currentIndex + 1,
              previousHref: previous ? lessonHref(previous.lessonId) : null,
              nextHref: next && canOpenNext ? lessonHref(next.lessonId) : null,
            };
          }
        }
      }
    } catch (error) {
      console.error('Loading lesson curriculum navigation failed:', error);
    }
  }
  if (blockedHref) redirect(blockedHref);
  return <LessonClient lesson={lessonView} navigation={navigation} dialogues={dialogues} grammar={grammar} exercises={lessonExercises} authenticated={authenticated} initialExerciseIndex={initialExerciseIndex} initialEarnedXp={initialEarnedXp} initialProgress={initialProgress} initialCompleted={initialCompleted} focusSkill={focusSkill === 'LISTENING' || focusSkill === 'SPEAKING' || focusSkill === 'READING' || focusSkill === 'WRITING' ? focusSkill : null} />;
}
export default function LessonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pathVersion?: string | string[]; skill?: string | string[] }> }) { return <Suspense fallback={<main className="flex min-h-[50vh] items-center justify-center"><div role="status" aria-label="Loading" className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" /></main>}><LessonContent params={params} searchParams={searchParams} /></Suspense>; }
