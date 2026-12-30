import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { isLearningLevel } from '@/lib/learning-level';
import { completedLevelsFromPlacement, newlyCreditedXp } from '@/lib/learning-level-policy';
import { prisma } from '@/lib/prisma';

interface GuestExerciseProgress {
  exerciseId: string;
  selectedAnswer: string;
  attemptsCount: number;
  isCompleted: boolean;
  bestScore: number;
  earnedXp: number;
  attemptIds: string[];
}

interface GuestLessonState {
  currentStep?: unknown;
  completedExerciseIds?: unknown;
  earnedXpSoFar?: unknown;
  updatedAt?: unknown;
  exerciseProgress?: unknown;
  isCompleted?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeSentence(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
}

function isCorrectAnswer(exercise: Record<string, unknown>, answer: string) {
  if (exercise.type === 'word_order' && typeof exercise.answer === 'string') {
    return normalizeSentence(answer) === normalizeSentence(exercise.answer);
  }
  if ((exercise.type === 'fill_suffix' || exercise.type === 'multiple_choice') && Array.isArray(exercise.options)) {
    return exercise.options.some((option) => isRecord(option) && option.text === answer && option.isCorrect === true);
  }
  return false;
}

function readExerciseStates(value: unknown, exercises: unknown[]): GuestExerciseProgress[] {
  if (!Array.isArray(value)) return [];
  const states: GuestExerciseProgress[] = [];
  for (const item of value) {
    if (!isRecord(item) || typeof item.exerciseId !== 'string'
      || typeof item.selectedAnswer !== 'string' || item.selectedAnswer.length > 2000
      || !Number.isInteger(item.attemptsCount) || (item.attemptsCount as number) < 1 || (item.attemptsCount as number) > 100) continue;
    const exercise = exercises.find((candidate) => isRecord(candidate) && candidate.id === item.exerciseId);
    if (!isRecord(exercise)) continue;
    const correct = isCorrectAnswer(exercise, item.selectedAnswer);
    const earnedXp = correct ? (item.attemptsCount === 1 ? 15 : 10) : 0;
    states.push({
      exerciseId: item.exerciseId,
      selectedAnswer: item.selectedAnswer,
      attemptsCount: item.attemptsCount as number,
      isCompleted: correct,
      bestScore: earnedXp,
      earnedXp,
      attemptIds: Array.isArray(item.attemptIds)
        ? item.attemptIds.filter((attemptId): attemptId is string => typeof attemptId === 'string')
        : [],
    });
  }
  return states;
}

function mergeExerciseStates(existing: GuestExerciseProgress[], incoming: GuestExerciseProgress[], exercises: unknown[]) {
  const merged: GuestExerciseProgress[] = [];
  for (const exercise of exercises) {
    if (!isRecord(exercise) || typeof exercise.id !== 'string') continue;
    const oldState = existing.find((state) => state.exerciseId === exercise.id);
    const newState = incoming.find((state) => state.exerciseId === exercise.id);
    if (oldState?.isCompleted || newState?.isCompleted) {
      const state = oldState?.isCompleted ? oldState : newState;
      if (state) merged.push(state);
    } else if (oldState || newState) {
      const state = (newState?.attemptsCount ?? 0) >= (oldState?.attemptsCount ?? 0) ? newState : oldState;
      if (state) merged.push(state);
    }
  }
  return merged;
}

function nextExerciseIndex(states: GuestExerciseProgress[], exercises: unknown[]) {
  let index = 0;
  while (index < exercises.length) {
    const exercise = exercises[index];
    if (!isRecord(exercise) || !states.some((state) => state.exerciseId === exercise.id && state.isCompleted)) break;
    index += 1;
  }
  return index;
}

export async function POST(request: Request) {
  const user = await getCurrentUser(false);
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!isRecord(body)) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const completedLessonIds = Array.isArray(body.completedLessonIds)
    ? body.completedLessonIds.filter((id): id is string => typeof id === 'string').slice(0, 100)
    : [];
  const inProgressLessons = isRecord(body.inProgressLessons) ? Object.entries(body.inProgressLessons).slice(0, 100) : [];
  const placementLevel = isLearningLevel(body.placementLevel)
    ? body.placementLevel
    : isLearningLevel(body.level)
      ? body.level
      : null;

  if (completedLessonIds.length === 0 && inProgressLessons.length === 0 && !placementLevel) {
    return NextResponse.json({ ok: true, imported: false });
  }

  try {
    const imported = await prisma.$transaction(async (tx) => {
      let placementCompletedLessonIds: string[] = [];
      if (placementLevel) {
        const completedLevels = completedLevelsFromPlacement(placementLevel);
        if (completedLevels.length) {
          const previousLessons = await tx.lesson.findMany({
            where: { level: { in: completedLevels } },
            select: { id: true },
          });
          placementCompletedLessonIds = previousLessons.map((lesson) => lesson.id);
        }
      }

      const lessonIds = [...new Set([
        ...placementCompletedLessonIds,
        ...inProgressLessons.map(([lessonId]) => lessonId).filter((lessonId) => /^[a-zA-Z0-9][a-zA-Z0-9-]{0,79}$/.test(lessonId)),
      ])];
      if (!lessonIds.length) return 0;

      const lessons = await tx.lesson.findMany({
        where: { id: { in: lessonIds } },
        select: {
          id: true,
          level: true,
          contentVersion: true,
          exercises: true,
          titleFa: true,
          titlePrs: true,
          titleTr: true,
          dialogues: true,
          grammarNotes: true,
        },
      });
      const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
      const placementIds = new Set(placementCompletedLessonIds);
      let xpToAdd = 0;

      for (const lesson of lessons) {
        const stateEntry = inProgressLessons.find(([lessonId]) => lessonId === lesson.id);
        const guestState = stateEntry && isRecord(stateEntry[1]) ? stateEntry[1] as GuestLessonState : null;
        const placementCompleted = placementIds.has(lesson.id);
        if (!guestState && !placementCompleted) continue;

        const exercises = Array.isArray(lesson.exercises) ? lesson.exercises : [];
        await tx.userLessonProgress.upsert({
          where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
          create: {
            userId: user.id,
            lessonId: lesson.id,
            contentVersion: lesson.contentVersion,
            exerciseSnapshot: lesson.exercises as Prisma.InputJsonValue,
            lessonContentSnapshot: {
              titleFa: lesson.titleFa,
              titlePrs: lesson.titlePrs,
              titleTr: lesson.titleTr,
              dialogues: lesson.dialogues,
              grammarNotes: lesson.grammarNotes,
            } as Prisma.InputJsonValue,
          },
          update: {},
        });
        const rows = await tx.$queryRaw<Array<{
          id: string;
          isCompleted: boolean;
          score: number;
          currentExerciseIndex: number;
          earnedExerciseXp: number;
          exerciseSnapshot: unknown;
          exerciseProgress: unknown;
        }>>`SELECT "id", "isCompleted", "score", "currentExerciseIndex", "earnedExerciseXp", "exerciseSnapshot", "exerciseProgress" FROM "UserLessonProgress" WHERE "userId" = ${user.id} AND "lessonId" = ${lesson.id} FOR UPDATE`;
        const progress = rows[0];
        if (!progress || progress.isCompleted) continue;

        const savedExercises = Array.isArray(progress.exerciseSnapshot) && progress.exerciseSnapshot.length > 0
          ? progress.exerciseSnapshot
          : exercises;
        const incomingStates = guestState
          ? readExerciseStates(guestState.exerciseProgress, savedExercises)
          : [];
        const existingStates = readExerciseStates(progress.exerciseProgress, savedExercises);
        const mergedStates = mergeExerciseStates(existingStates, incomingStates, savedExercises);
        const currentExerciseIndex = nextExerciseIndex(mergedStates, savedExercises);
        const allExercisesComplete = savedExercises.length > 0 && currentExerciseIndex === savedExercises.length;
        const guestClaimedCompletion = guestState?.isCompleted === true || completedLessonIds.includes(lesson.id);
        const isCompleted = placementCompleted || (guestClaimedCompletion && allExercisesComplete);
        const earnedXp = mergedStates.reduce((total, state) => total + state.earnedXp, 0);
        const newXp = newlyCreditedXp(progress.score, earnedXp);
        const creditedXp = progress.score + newXp;
        xpToAdd += newXp;

        await tx.$executeRaw`UPDATE "UserLessonProgress" SET
          "isCompleted" = ${isCompleted},
          "score" = ${creditedXp},
          "currentExerciseIndex" = ${isCompleted ? savedExercises.length : currentExerciseIndex},
          "earnedExerciseXp" = ${Math.max(progress.earnedExerciseXp, earnedXp)},
          "exerciseProgress" = ${JSON.stringify(mergedStates)}::jsonb,
          "completedAt" = CASE WHEN ${isCompleted} THEN ${new Date()} ELSE "completedAt" END,
          "updatedAt" = ${new Date()}
          WHERE "id" = ${progress.id}`;
      }

      if (xpToAdd > 0) {
        await tx.user.update({ where: { id: user.id }, data: { xp: { increment: xpToAdd } } });
      }
      return xpToAdd;
    });
    return NextResponse.json({ ok: true, imported: true, xpAdded: imported });
  } catch (error) {
    console.error('Merging guest progress failed:', error);
    return NextResponse.json({ error: 'Could not merge guest progress.' }, { status: 500 });
  }
}
