'use server';

import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { getCurrentUser } from '@/lib/auth';
import type { ExerciseAttemptResult, ExerciseProgressSnapshot } from '@/lib/lesson-progress';
import { prisma } from '@/lib/prisma';

interface StoredExerciseProgress extends ExerciseProgressSnapshot {
  attemptIds: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeSentence(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
}

function readExerciseProgress(value: unknown): StoredExerciseProgress[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is StoredExerciseProgress => isRecord(item)
    && typeof item.exerciseId === 'string'
    && typeof item.selectedAnswer === 'string'
    && typeof item.attemptsCount === 'number'
    && typeof item.isCompleted === 'boolean'
    && typeof item.bestScore === 'number'
    && typeof item.earnedXp === 'number'
    && Array.isArray(item.attemptIds)
    && item.attemptIds.every((attemptId) => typeof attemptId === 'string'));
}

function kabulDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Kabul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function adjacentDateKey(dateKey: string, offsetDays: number) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + offsetDays)).toISOString().slice(0, 10);
}

export async function saveExerciseAttempt(lessonId: string, exerciseIndex: number, selectedAnswer: string, attemptId: string) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, reason: 'unauthenticated' as const };
  if (typeof lessonId !== 'string' || !lessonId || !Number.isInteger(exerciseIndex) || exerciseIndex < 0
    || typeof selectedAnswer !== 'string' || !selectedAnswer.trim() || selectedAnswer.length > 2000
    || typeof attemptId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(attemptId)) {
    return { ok: false as const, reason: 'invalid' as const };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const lessonRows = await tx.$queryRaw<Array<{ exercises: unknown; contentVersion: number; titleFa: string; titlePrs: string; titleTr: string; dialogues: unknown; grammarNotes: unknown }>>`SELECT "exercises", "contentVersion", "titleFa", "titlePrs", "titleTr", "dialogues", "grammarNotes" FROM "Lesson" WHERE "id" = ${lessonId} FOR SHARE`;
      const lesson = lessonRows[0];
      if (!lesson) return { ok: false as const, reason: 'not-found' as const };
      const currentExercises = Array.isArray(lesson.exercises) ? lesson.exercises : [];
      const lessonContentSnapshot = {
        titleFa: lesson.titleFa,
        titlePrs: lesson.titlePrs,
        titleTr: lesson.titleTr,
        dialogues: lesson.dialogues,
        grammarNotes: lesson.grammarNotes,
      };
      await tx.$executeRaw`INSERT INTO "UserLessonProgress" ("id", "userId", "lessonId", "contentVersion", "exerciseSnapshot", "lessonContentSnapshot") VALUES (${randomUUID()}, ${user.id}, ${lessonId}, ${lesson.contentVersion}, ${JSON.stringify(currentExercises)}::jsonb, ${JSON.stringify(lessonContentSnapshot)}::jsonb) ON CONFLICT ("userId", "lessonId") DO NOTHING`;
      const rows = await tx.$queryRaw<Array<{ id: string; isCompleted: boolean; currentExerciseIndex: number; earnedExerciseXp: number; exerciseProgress: unknown; contentVersion: number; exerciseSnapshot: unknown }>>`SELECT "id", "isCompleted", "currentExerciseIndex", "earnedExerciseXp", "exerciseProgress", "contentVersion", "exerciseSnapshot" FROM "UserLessonProgress" WHERE "userId" = ${user.id} AND "lessonId" = ${lessonId} FOR UPDATE`;
      const progress = rows[0];
      if (!progress) return { ok: false as const, reason: 'not-found' as const };

      const exercises = Array.isArray(progress.exerciseSnapshot) && progress.exerciseSnapshot.length > 0
        ? progress.exerciseSnapshot
        : progress.contentVersion === lesson.contentVersion ? currentExercises : null;
      if (!exercises) return { ok: false as const, reason: 'content-version-mismatch' as const };
      const exerciseValue = exercises[exerciseIndex];
      if (!isRecord(exerciseValue) || typeof exerciseValue.id !== 'string') return { ok: false as const, reason: 'invalid' as const };
      const exerciseId = exerciseValue.id;

      let isCorrect = false;
      if (exerciseValue.type === 'fill_suffix' && Array.isArray(exerciseValue.options)) {
        const chosenOption = exerciseValue.options.find((option) => isRecord(option) && option.text === selectedAnswer);
        isCorrect = isRecord(chosenOption) && chosenOption.isCorrect === true;
      } else if (exerciseValue.type === 'word_order' && typeof exerciseValue.answer === 'string') {
        isCorrect = normalizeSentence(selectedAnswer) === normalizeSentence(exerciseValue.answer);
      } else if (exerciseValue.type === 'multiple_choice' && Array.isArray(exerciseValue.options)) {
        const chosenOption = exerciseValue.options.find((option) => isRecord(option) && option.text === selectedAnswer);
        isCorrect = isRecord(chosenOption) && chosenOption.isCorrect === true;
      } else {
        return { ok: false as const, reason: 'unsupported-exercise' as const };
      }

      const states = readExerciseProgress(progress.exerciseProgress);
      const previousState = states.find((state) => state.exerciseId === exerciseId);
      if (previousState?.attemptIds.includes(attemptId)) {
        return {
          ok: true as const,
          duplicate: true,
          attempt: {
            exerciseId: previousState.exerciseId,
            selectedAnswer: previousState.selectedAnswer,
            attemptsCount: previousState.attemptsCount,
            isCorrect: previousState.isCompleted,
            exerciseEarnedXp: previousState.earnedXp,
            earnedExerciseXp: progress.earnedExerciseXp,
            currentExerciseIndex: progress.currentExerciseIndex,
          } satisfies ExerciseAttemptResult,
        };
      }
      if (progress.isCompleted) return { ok: false as const, reason: 'lesson-completed' as const };
      if (progress.currentExerciseIndex !== exerciseIndex || previousState?.isCompleted) {
        return { ok: false as const, reason: 'out-of-order' as const };
      }

      const attemptsCount = (previousState?.attemptsCount ?? 0) + 1;
      const exerciseEarnedXp = isCorrect ? (attemptsCount === 1 ? 15 : 10) : 0;
      const state: StoredExerciseProgress = {
        exerciseId,
        selectedAnswer: selectedAnswer.trim(),
        attemptsCount,
        isCompleted: isCorrect,
        bestScore: exerciseEarnedXp,
        earnedXp: exerciseEarnedXp,
        attemptIds: [...(previousState?.attemptIds ?? []), attemptId],
      };
      const nextStates = [...states.filter((item) => item.exerciseId !== state.exerciseId), state];
      const earnedExerciseXp = progress.earnedExerciseXp + exerciseEarnedXp;
      const currentExerciseIndex = isCorrect ? exerciseIndex + 1 : exerciseIndex;
      await tx.$executeRaw`UPDATE "UserLessonProgress" SET "currentExerciseIndex" = ${currentExerciseIndex}, "earnedExerciseXp" = ${earnedExerciseXp}, "exerciseProgress" = ${JSON.stringify(nextStates)}::jsonb, "updatedAt" = ${new Date()} WHERE "id" = ${progress.id}`;
      return {
        ok: true as const,
        duplicate: false,
        attempt: {
          exerciseId: state.exerciseId,
          selectedAnswer: state.selectedAnswer,
          attemptsCount,
          isCorrect,
          exerciseEarnedXp,
          earnedExerciseXp,
          currentExerciseIndex,
        } satisfies ExerciseAttemptResult,
      };
    });
    if (!result.ok) return result;
    revalidatePath(`/lesson/${lessonId}`);
    revalidatePath('/dashboard');
    return result;
  } catch (error) {
    console.error('Saving exercise attempt failed:', error);
    return { ok: false as const, reason: 'save-failed' as const };
  }
}

export async function saveLessonProgress(lessonId: string) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, reason: 'unauthenticated' as const };
  if (typeof lessonId !== 'string' || !lessonId) return { ok: false as const, reason: 'invalid' as const };

  try {
    const result = await prisma.$transaction(async (tx) => {
      const lessonRows = await tx.$queryRaw<Array<{ exercises: unknown; contentVersion: number }>>`SELECT "exercises", "contentVersion" FROM "Lesson" WHERE "id" = ${lessonId} FOR SHARE`;
      const lesson = lessonRows[0];
      if (!lesson) return { ok: false as const, reason: 'not-found' as const };
      const locked = await tx.$queryRaw<Array<{ id: string; isCompleted: boolean; score: number; currentExerciseIndex: number; earnedExerciseXp: number; contentVersion: number; exerciseSnapshot: unknown }>>`SELECT "id", "isCompleted", "score", "currentExerciseIndex", "earnedExerciseXp", "contentVersion", "exerciseSnapshot" FROM "UserLessonProgress" WHERE "userId" = ${user.id} AND "lessonId" = ${lessonId} FOR UPDATE`;
      const progress = locked[0];
      if (!progress) return { ok: false as const, reason: 'incomplete' as const };
      const exerciseCount = Array.isArray(progress.exerciseSnapshot) && progress.exerciseSnapshot.length > 0
        ? progress.exerciseSnapshot.length
        : progress.contentVersion === lesson.contentVersion && Array.isArray(lesson.exercises) ? lesson.exercises.length : null;
      if (exerciseCount === null) return { ok: false as const, reason: 'content-version-mismatch' as const };
      if (exerciseCount === 0) return { ok: false as const, reason: 'invalid' as const };
      if (progress.currentExerciseIndex < exerciseCount) return { ok: false as const, reason: 'incomplete' as const };
      const earnedXp = progress.earnedExerciseXp;
      const previousBest = progress.score;
      const improvedBy = Math.max(0, earnedXp - previousBest);
      await tx.$executeRaw`UPDATE "UserLessonProgress" SET "isCompleted" = true, "score" = ${Math.max(previousBest, earnedXp)}, "completedAt" = ${new Date()}, "updatedAt" = ${new Date()} WHERE "id" = ${progress.id}`;
      const vocabularies = await tx.vocabulary.findMany({ where: { lessonId }, select: { id: true } });
      if (vocabularies.length) {
        await tx.userVocabSRS.createMany({
          data: vocabularies.map((vocabulary) => ({ userId: user.id, vocabId: vocabulary.id })),
          skipDuplicates: true,
        });
      }

      const userRows = await tx.$queryRaw<Array<{ xp: number; streakDays: number; lastActivityAt: Date | null }>>`SELECT "xp", "streakDays", "lastActivityAt" FROM "User" WHERE "id" = ${user.id} FOR UPDATE`;
      const userState = userRows[0];
      if (!userState) throw new Error('User session no longer exists.');
      const now = new Date();
      const todayKey = kabulDateKey(now);
      const lastActivityKey = userState.lastActivityAt ? kabulDateKey(userState.lastActivityAt) : null;
      const streakDays = lastActivityKey === todayKey
        ? Math.max(1, userState.streakDays)
        : lastActivityKey === adjacentDateKey(todayKey, -1)
          ? Math.max(1, userState.streakDays) + 1
          : 1;
      await tx.$executeRaw`UPDATE "User" SET "xp" = "xp" + ${improvedBy}, "streakDays" = ${streakDays}, "lastActivityAt" = ${now} WHERE "id" = ${user.id}`;
      return { ok: true as const, xp: userState.xp + improvedBy, streakDays, progressScore: Math.max(previousBest, earnedXp), xpAdded: improvedBy, alreadyCompleted: progress.isCompleted };
    });

    if (!result.ok) return result;
    revalidatePath('/');
    revalidatePath('/dashboard');
    return result;
  } catch (error) {
    console.error('Saving lesson progress failed:', error);
    return { ok: false as const, reason: 'save-failed' as const };
  }
}

export async function reviewVocabulary(vocabId: string, rating: 'again' | 'good' | 'easy') {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, reason: 'unauthenticated' as const };
  if (typeof vocabId !== 'string' || !vocabId || !['again', 'good', 'easy'].includes(rating)) {
    return { ok: false as const, reason: 'invalid' as const };
  }

  const quality = rating === 'again' ? 1 : rating === 'good' ? 4 : 5;
  try {
    const reviewedAt = new Date();
    const updated = await prisma.$transaction(async (tx) => {
      const records = await tx.$queryRaw<Array<{ id: string; repetitionCount: number; intervalDays: number; easeFactor: number }>>`SELECT "id", "repetitionCount", "intervalDays", "easeFactor" FROM "UserVocabSRS" WHERE "userId" = ${user.id} AND "vocabId" = ${vocabId} AND "nextReviewDate" <= ${reviewedAt} FOR UPDATE`;
      const current = records[0];
      if (!current) return null;

      const easeFactor = Math.max(1.3, current.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
      let repetitionCount: number;
      let intervalDays: number;
      if (quality < 3) {
        repetitionCount = 0;
        intervalDays = 1;
      } else if (current.repetitionCount === 0) {
        repetitionCount = 1;
        intervalDays = 1;
      } else if (current.repetitionCount === 1) {
        repetitionCount = 2;
        intervalDays = 6;
      } else {
        repetitionCount = current.repetitionCount + 1;
        intervalDays = Math.round(current.intervalDays * easeFactor);
      }
      const nextReviewDate = new Date(reviewedAt.getTime() + intervalDays * 24 * 60 * 60 * 1000);
      const row = await tx.userVocabSRS.update({
        where: { userId_vocabId: { userId: user.id, vocabId } },
        data: { repetitionCount, intervalDays, easeFactor, nextReviewDate },
        select: { nextReviewDate: true, intervalDays: true },
      });
      return row;
    });
    if (!updated) return { ok: false as const, reason: 'not-found' as const };
    revalidatePath('/review');
    return { ok: true as const, ...updated };
  } catch (error) {
    console.error('Saving vocabulary review failed:', error);
    return { ok: false as const, reason: 'save-failed' as const };
  }
}

export async function queueVocabularyForReview(vocabId: string) {
  const user = await getCurrentUser(false);
  if (!user) return { ok: false as const, reason: 'unauthenticated' as const };
  if (typeof vocabId !== 'string' || !vocabId || vocabId.length > 100) return { ok: false as const, reason: 'invalid' as const };
  try {
    const vocabulary = await prisma.vocabulary.findUnique({ where: { id: vocabId }, select: { id: true } });
    if (!vocabulary) return { ok: false as const, reason: 'not-found' as const };
    await prisma.userVocabSRS.upsert({
      where: { userId_vocabId: { userId: user.id, vocabId } },
      create: { userId: user.id, vocabId, nextReviewDate: new Date() },
      update: { nextReviewDate: new Date() },
    });
    revalidatePath('/review');
    revalidatePath('/');
    return { ok: true as const };
  } catch (error) {
    console.error('Adding vocabulary to review failed:', error);
    return { ok: false as const, reason: 'save-failed' as const };
  }
}
