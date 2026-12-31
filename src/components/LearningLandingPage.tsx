import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import LandingClient from '@/components/LandingClient';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { learningLevels, type LearningLevel } from '@/lib/learning-level';
import { parseLearningLevelQuery } from '@/lib/learning-level-policy';
import { resolvePathVersion } from '@/lib/curriculum';
import { diagnoseSkillFocus, type SkillDiagnosis } from '@/lib/skill-diagnosis';

interface LandingLesson {
  id: string;
  level: string;
  order: number;
  titleFa: string;
  titlePrs: string;
  titleTr: string;
  exerciseCount: number;
  isRequired: boolean;
  prerequisiteLessonIds: string[];
}

interface LastCompletedLesson {
  id: string;
  titleFa: string;
  titlePrs: string;
  titleTr: string;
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
  let reviewDueCount: number | null = null;
  let pathTitle: { titlePrs: string; titleEn: string } | null = null;
  let pathVersionId: string | null = null;
  let modules: LandingModule[] = [];
  let currentExerciseIndex = 0;
  let currentExerciseCount = 0;
  let lastCompletedLesson: LastCompletedLesson | null = null;
  let publishedLevels: LearningLevel[] | null = null;
  let publishedLessonCounts: Partial<Record<LearningLevel, number>> = {};
  let skillDiagnosis: SkillDiagnosis | null = null;

  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error('Loading the current learner failed:', error);
    dataUnavailable = true;
  }

  const selectedLevel: LearningLevel = parsedLevel.level
    ? parsedLevel.level
    : user?.selectedLevel ?? 'A1';
  const isExploringLevel = Boolean(user && parsedLevel.level && parsedLevel.level !== user.selectedLevel);

  if (mode === 'learn' && user) {
    redirect('/dashboard');
  }

  const completedLessonIds = user?.completedLessonIds ?? [];
  const completedLessonSet = new Set(completedLessonIds);

  try {
    const [path, dueVocabCount, pathOptions, lastCompleted] = await Promise.all([
      prisma.learningPath.findUnique({
        where: { level_track: { level: selectedLevel, track: 'standard' } },
        select: { id: true, titlePrs: true, titleEn: true },
      }),
      user
        ? prisma.userVocabSRS.count({ where: { userId: user.id, nextReviewDate: { lte: new Date() } } })
        : Promise.resolve(null),
      prisma.learningPath.findMany({
        where: { track: 'standard', level: { in: [...learningLevels] } },
        select: {
          level: true,
          versions: {
            where: { status: 'PUBLISHED' },
            orderBy: { version: 'desc' },
            take: 1,
            select: { modules: { select: { units: { select: { placements: { where: { isRequired: true }, select: { lessonId: true } } } } } } },
          },
        },
      }),
      user
        ? prisma.userLessonProgress.findFirst({
            where: { userId: user.id, isCompleted: true, lesson: { level: selectedLevel } },
            orderBy: { completedAt: 'desc' },
            select: { lesson: { select: { id: true, titleFa: true, titlePrs: true, titleTr: true } } },
          })
        : Promise.resolve(null),
    ]);

    reviewDueCount = dueVocabCount;
    pathTitle = path ? { titlePrs: path.titlePrs, titleEn: path.titleEn } : null;
    lastCompletedLesson = lastCompleted?.lesson ?? null;
    publishedLessonCounts = Object.fromEntries(pathOptions.map((option) => {
      const latestVersion = option.versions[0];
      const requiredLessonIds = new Set(latestVersion?.modules.flatMap((module) => module.units.flatMap((unit) => unit.placements.map((placement) => placement.lessonId))) ?? []);
      return [option.level, requiredLessonIds.size];
    }));
    publishedLevels = learningLevels.filter((level) => (publishedLessonCounts[level] ?? 0) > 0);

    const version = path ? await resolvePathVersion(path.id, user?.id, undefined, !isExploringLevel) : null;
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
                    requires: { select: { prerequisite: { select: { lessonId: true } } } },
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
            prerequisiteLessonIds: placement.requires.map(({ prerequisite }) => prerequisite.lessonId),
          })),
        })),
      }));
    }

    const activeLesson = modules
      .flatMap((module) => module.units.flatMap((unit) => unit.lessons))
      .find((lesson) => lesson.isRequired && !completedLessonSet.has(lesson.id) && lesson.prerequisiteLessonIds.every((lessonId) => completedLessonSet.has(lessonId)));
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

    if (user) {
      const pathLessons = modules.flatMap((module) => module.units.flatMap((unit) => unit.lessons));
      const pathLessonIds = pathLessons.map((lesson) => lesson.id);
      if (pathLessonIds.length) {
        const progressRows = await prisma.userLessonProgress.findMany({
          where: { userId: user.id, lessonId: { in: pathLessonIds } },
          select: {
            lessonId: true,
            exerciseProgress: true,
            exerciseSnapshot: true,
            lesson: { select: { titleFa: true, titlePrs: true, titleTr: true } },
          },
        });
        skillDiagnosis = diagnoseSkillFocus(progressRows);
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
      reviewDueCount={reviewDueCount}
      completedLessonIds={completedLessonIds}
      currentExerciseIndex={currentExerciseIndex}
      currentExerciseCount={currentExerciseCount}
      pathVersionId={pathVersionId}
      selectedLevel={selectedLevel}
      isExploringLevel={isExploringLevel}
      hasExplicitLevelQuery={parsedLevel.level !== undefined}
      publishedLevels={publishedLevels}
      publishedLessonCounts={publishedLessonCounts}
      lastCompletedLesson={lastCompletedLesson}
      isAuthenticated={Boolean(user)}
      learningDashboard={mode === 'learn'}
      dataUnavailable={dataUnavailable}
      skillDiagnosis={skillDiagnosis}
    />
  );
}
