import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import LandingClient from '@/components/LandingClient';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { LearningLevel } from '@/lib/learning-level';
import { parseLearningLevelQuery } from '@/lib/learning-level-policy';
import { resolvePathVersion } from '@/lib/curriculum';

interface LandingLesson {
  id: string;
  level: string;
  order: number;
  titleFa: string;
  titlePrs: string;
  titleTr: string;
  exerciseCount: number;
  isRequired: boolean;
}

interface LandingUnit {
  id: string;
  titleFa: string;
  titlePrs: string;
  titleEn: string;
  titleTr: string;
  lessons: LandingLesson[];
}

interface LandingModule {
  id: string;
  titleFa: string;
  titlePrs: string;
  titleEn: string;
  titleTr: string;
  units: LandingUnit[];
}

interface Props {
  searchParams: Promise<{ level?: string | string[] }>;
  mode?: 'landing' | 'learn';
}

export default async function LearningLandingPage({ searchParams, mode = 'landing' }: Props) {
  await connection();
  const query = await searchParams;
  const parsedLevel = parseLearningLevelQuery(query.level);
  if (!parsedLevel.valid) redirect(mode === 'learn' ? '/learn' : '/');

  let user: Awaited<ReturnType<typeof getCurrentUser>> = null;
  let dataUnavailable = false;
  let vocabCount: number | null = null;
  let reviewDueCount: number | null = null;
  let pathTitle: { titlePrs: string; titleEn: string } | null = null;
  let pathVersionId: string | null = null;
  let modules: LandingModule[] = [];
  let currentExerciseIndex = 0;
  let currentExerciseCount = 0;

  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error('Loading the current learner failed:', error);
    dataUnavailable = true;
  }

  const selectedLevel: LearningLevel = parsedLevel.level
    ? parsedLevel.level
    : user?.selectedLevel ?? 'A1';

  if (mode === 'learn' && user) {
    redirect(`/dashboard?level=${selectedLevel}`);
  }

  const completedLessonIds = user?.completedLessonIds ?? [];

  try {
    const [path, availableVocabCount, dueVocabCount] = await Promise.all([
      prisma.learningPath.findUnique({
        where: { level_track: { level: selectedLevel, track: 'standard' } },
        select: { id: true, titlePrs: true, titleEn: true },
      }),
      prisma.vocabulary.count(),
      user
        ? prisma.userVocabSRS.count({ where: { userId: user.id, nextReviewDate: { lte: new Date() } } })
        : Promise.resolve(null),
    ]);

    vocabCount = availableVocabCount;
    reviewDueCount = dueVocabCount;
    pathTitle = path ? { titlePrs: path.titlePrs, titleEn: path.titleEn } : null;

    const version = path ? await resolvePathVersion(path.id, user?.id) : null;
    if (version && version.status !== 'DRAFT') {
      pathVersionId = version.id;
      const pathModules = await prisma.learningModule.findMany({
        where: { pathVersionId: version.id },
        orderBy: { position: 'asc' },
        include: {
          units: {
            orderBy: { position: 'asc' },
            include: {
              placements: {
                orderBy: { position: 'asc' },
                include: {
                  lesson: {
                    select: {
                      id: true,
                      level: true,
                      titleFa: true,
                      titlePrs: true,
                      titleTr: true,
                      exercises: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      let lessonOrder = 0;
      modules = pathModules.map((module) => ({
        id: module.id,
        titleFa: module.titleFa,
        titlePrs: module.titlePrs,
        titleEn: module.titleEn,
        titleTr: module.titleTr,
        units: module.units.map((unit) => ({
          id: unit.id,
          titleFa: unit.titleFa,
          titlePrs: unit.titlePrs,
          titleEn: unit.titleEn,
          titleTr: unit.titleTr,
          lessons: unit.placements.map((placement) => ({
            ...placement.lesson,
            order: ++lessonOrder,
            exerciseCount: Array.isArray(placement.lesson.exercises) ? placement.lesson.exercises.length : 0,
            isRequired: placement.isRequired,
          })),
        })),
      }));
    }

    const activeLesson = modules
      .flatMap((module) => module.units.flatMap((unit) => unit.lessons))
      .find((lesson) => lesson.isRequired && !completedLessonIds.includes(lesson.id));
    currentExerciseCount = activeLesson?.exerciseCount ?? 0;

    if (user && activeLesson) {
      const progress = await prisma.userLessonProgress.findUnique({
        where: { userId_lessonId: { userId: user.id, lessonId: activeLesson.id } },
        select: { currentExerciseIndex: true, exerciseSnapshot: true },
      });
      if (progress) {
        currentExerciseIndex = progress.currentExerciseIndex;
        if (Array.isArray(progress.exerciseSnapshot) && progress.exerciseSnapshot.length > 0) {
          currentExerciseCount = progress.exerciseSnapshot.length;
        }
      }
    }
  } catch (error) {
    console.error('Loading the selected learning path failed:', error);
    dataUnavailable = true;
    modules = [];
    pathVersionId = null;
  }

  return (
    <LandingClient
      modules={modules}
      pathTitle={pathTitle}
      vocabCount={vocabCount}
      reviewDueCount={reviewDueCount}
      completedLessonIds={completedLessonIds}
      currentExerciseIndex={currentExerciseIndex}
      currentExerciseCount={currentExerciseCount}
      pathVersionId={pathVersionId}
      selectedLevel={selectedLevel}
      isAuthenticated={Boolean(user)}
      learningDashboard={mode === 'learn'}
      dataUnavailable={dataUnavailable}
    />
  );
}
