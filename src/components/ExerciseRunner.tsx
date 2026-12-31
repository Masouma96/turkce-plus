'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LearningSkill } from '@prisma/client';
import { saveExerciseAttempt, saveLessonProgress } from '@/app/lesson/actions';
import MultipleChoiceExercise, { type MultipleChoiceExerciseData } from './MultipleChoiceExercise';
import SuffixExercise, { type SuffixExerciseData } from './SuffixExercise';
import WordOrderExercise, { type WordOrderExerciseData } from './WordOrderExercise';
import { useLanguage } from '@/components/LanguageProvider';
import type { ExerciseAttemptResult, ExerciseProgressSnapshot } from '@/lib/lesson-progress';
import { saveGuestLessonProgress } from '@/lib/guest-progress';

export type LessonExercise = (SuffixExerciseData | WordOrderExerciseData | MultipleChoiceExerciseData) & { skills?: LearningSkill[] };

interface Props {
  exercises: LessonExercise[];
  lessonId: string;
  authenticated: boolean;
  initialExerciseIndex: number;
  initialEarnedXp: number;
  initialProgress: ExerciseProgressSnapshot[];
  initialCompleted: boolean;
  roadmapHref?: string;
  nextLessonHref?: string | null;
  onLessonComplete?: (earnedXp: number) => void;
}

export default function ExerciseRunner({ exercises, lessonId, authenticated, initialExerciseIndex, initialEarnedXp, initialProgress, initialCompleted, roadmapHref = '/learning-paths', nextLessonHref, onLessonComplete }: Props) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const guestSnapshot = !authenticated && typeof window !== 'undefined'
    ? (() => {
        try {
          return JSON.parse(localStorage.getItem(`tp_guest_lesson_${lessonId}`) ?? 'null') as { currentIndex?: number; xpEarned?: number; exerciseProgress?: ExerciseProgressSnapshot[]; isFinished?: boolean } | null;
        } catch {
          return null;
        }
      })()
    : null;
  const [currentIndex, setCurrentIndex] = useState(Math.min(Number.isInteger(guestSnapshot?.currentIndex) ? guestSnapshot?.currentIndex as number : initialExerciseIndex, exercises.length));
  const [xpEarned, setXpEarned] = useState(typeof guestSnapshot?.xpEarned === 'number' ? guestSnapshot.xpEarned : initialEarnedXp);
  const [exerciseProgress, setExerciseProgress] = useState(Array.isArray(guestSnapshot?.exerciseProgress) ? guestSnapshot.exerciseProgress : initialProgress);
  const [isFinished, setIsFinished] = useState(Boolean(guestSnapshot?.isFinished) || initialCompleted || initialExerciseIndex >= exercises.length);
  const [saveStatus, setSaveStatus] = useState<'ready' | 'saving' | 'saved' | 'signin' | 'error'>(initialCompleted ? 'saved' : initialExerciseIndex >= exercises.length ? 'ready' : 'ready');
  useEffect(() => {
    if (authenticated) return;
    const snapshot = { currentIndex, xpEarned, exerciseProgress, isFinished };
    localStorage.setItem(`tp_guest_lesson_${lessonId}`, JSON.stringify(snapshot));
    saveGuestLessonProgress(lessonId, snapshot);
  }, [authenticated, currentIndex, exerciseProgress, isFinished, lessonId, xpEarned]);
  if (!exercises?.length) return null;

  const currentExercise = exercises[currentIndex];
  const currentProgress = currentExercise ? exerciseProgress.find((item) => item.exerciseId === currentExercise.id) : undefined;

  async function recordAttempt(selectedAnswer: string, localCorrect: boolean): Promise<ExerciseAttemptResult> {
    const exercise = exercises[currentIndex];
    if (!exercise) throw new Error('No active exercise.');
    if (!authenticated) {
      const previous = exerciseProgress.find((item) => item.exerciseId === exercise.id);
      if (previous?.isCompleted) throw new Error('Exercise is already complete.');
      const attemptsCount = (previous?.attemptsCount ?? 0) + 1;
      const exerciseEarnedXp = localCorrect ? (attemptsCount === 1 ? 15 : 10) : 0;
      const result: ExerciseAttemptResult = {
        exerciseId: exercise.id,
        selectedAnswer,
        attemptsCount,
        isCorrect: localCorrect,
        exerciseEarnedXp,
        earnedExerciseXp: xpEarned + exerciseEarnedXp,
        currentExerciseIndex: localCorrect ? currentIndex + 1 : currentIndex,
      };
      setExerciseProgress((previousStates) => [...previousStates.filter((item) => item.exerciseId !== exercise.id), {
        exerciseId: exercise.id,
        selectedAnswer,
        attemptsCount,
        isCompleted: localCorrect,
        bestScore: exerciseEarnedXp,
        earnedXp: exerciseEarnedXp,
      }]);
      if (localCorrect) setXpEarned(result.earnedExerciseXp);
      return result;
    }

    const attemptId = crypto.randomUUID();
    const response = await saveExerciseAttempt(lessonId, currentIndex, selectedAnswer, attemptId);
    if (!response.ok) throw new Error(response.reason);
    const attempt = response.attempt;
    setExerciseProgress((previousStates) => [...previousStates.filter((item) => item.exerciseId !== attempt.exerciseId), {
      exerciseId: attempt.exerciseId,
      selectedAnswer: attempt.selectedAnswer,
      attemptsCount: attempt.attemptsCount,
      isCompleted: attempt.isCorrect,
      bestScore: attempt.exerciseEarnedXp,
      earnedXp: attempt.exerciseEarnedXp,
    }]);
    setXpEarned(attempt.earnedExerciseXp);
    return attempt;
  }

  async function finishLesson() {
    if (!authenticated) {
      const completed = JSON.parse(localStorage.getItem('tp_guest_completed_lessons') ?? '[]') as string[];
      localStorage.setItem('tp_guest_completed_lessons', JSON.stringify([...new Set([...completed, lessonId])]));
      localStorage.setItem(`tp_guest_lesson_${lessonId}`, JSON.stringify({ currentIndex: exercises.length, xpEarned, exerciseProgress, isFinished: true }));
      setSaveStatus('signin');
      return;
    }
    setSaveStatus('saving');
    try {
      const result = await saveLessonProgress(lessonId);
      if (!result.ok) {
        setSaveStatus('error');
        return;
      }
      setXpEarned(result.progressScore);
      setSaveStatus('saved');
      window.dispatchEvent(new Event('tp-auth-updated'));
    } catch {
      setSaveStatus('error');
    }
  }

  function handleNext() {
    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((index) => index + 1);
      return;
    }
    void finishLesson();
    if (onLessonComplete) {
      onLessonComplete(xpEarned);
    } else {
      setIsFinished(true);
    }
  }

  if (isFinished) return <div className="rounded-2xl border border-blue-200 bg-white p-6 text-center shadow-sm sm:p-8" dir={isDari ? 'rtl' : 'ltr'}>
    <div className="mb-3 text-4xl">🎉</div>
    <h2 className="mb-2 text-xl font-bold text-slate-900">{isDari ? 'تمرین‌های این درس تکمیل شد!' : 'Lesson exercises complete!'}</h2>
    <p className="mb-2 text-sm text-slate-600">{isDari ? 'امتیاز این دور:' : 'XP this round:'} <span className="font-bold text-blue-600">{xpEarned} XP</span></p>
    {saveStatus === 'saving' && <p role="status" className="mb-4 text-sm text-slate-500">{isDari ? 'در حال ثبت تکمیل درس و امتیاز…' : 'Saving lesson completion and XP…'}</p>}
    {saveStatus === 'saved' && <p role="status" className="mb-4 text-sm text-blue-700">{isDari ? 'پیشرفت و امتیاز در حساب ذخیره شد.' : 'Your progress and XP are saved to your account.'}</p>}
    {saveStatus === 'ready' && <p role="status" className="mb-4 text-sm text-slate-600">{isDari ? 'پاسخ همهٔ تمرین‌ها ذخیره شده؛ تکمیل نهایی درس هنوز ثبت نشده است.' : 'All exercise answers are saved. Final lesson completion is not recorded yet.'}</p>}
    {saveStatus === 'signin' && <div role="dialog" aria-modal="false" className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-slate-700">
      <p className="font-black text-slate-900">{isDari ? 'پیشرفتت آمادهٔ ذخیره‌شدن است!' : 'Your progress is ready to save!'}</p>
      <p className="mt-1 leading-6">{isDari ? 'یک حساب رایگان بساز تا این درس، امتیاز و مسیر بعدی حفظ شود.' : 'Create a free account to save this lesson, XP, and the next path.'}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2"><Link className="rounded-xl bg-blue-700 px-4 py-3 font-black text-white" href="/login">{isDari ? 'ساخت حساب رایگان' : 'Create free account'}</Link><Link className="rounded-xl border border-blue-200 bg-white px-4 py-3 font-bold text-blue-800" href="/login">{isDari ? 'ورود به حساب' : 'Sign in'}</Link></div>
    </div>}
    {saveStatus === 'error' && <p role="alert" className="mb-4 text-sm text-rose-700">{isDari ? 'ثبت تکمیل درس انجام نشد. دوباره تلاش کنید.' : 'Could not save lesson completion. Please try again.'}</p>}
    {(saveStatus === 'ready' || saveStatus === 'error') && <button type="button" onClick={() => void finishLesson()} className="mb-3 w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800">{isDari ? 'ثبت تکمیل درس' : 'Save lesson completion'}</button>}
    <div className="grid gap-2 sm:grid-cols-2">{nextLessonHref && <Link href={nextLessonHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-bold text-white hover:bg-[#0b3b64]">{isDari ? 'درس بعدی ←' : 'Next lesson →'}</Link>}<Link href={roadmapHref} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-bold text-[#0F4C81] hover:bg-sky-50">{isDari ? 'بازگشت به نقشهٔ مسیر' : 'Back to roadmap'}</Link></div>
  </div>;

  return <div dir={isDari ? 'rtl' : 'ltr'}>
    <div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>{isDari ? `تمرین ${currentIndex + 1} از ${exercises.length}` : `Exercise ${currentIndex + 1} of ${exercises.length}`}</span><span className="font-bold text-blue-600">{xpEarned} XP</span></div>
    <p className="mb-3 text-xs leading-5 text-slate-500">{isDari ? 'پاسخ درست در تلاش اول: ۱۵ XP؛ پس از تلاش دوباره: ۱۰ XP. پاسخ و جایگاه تمرین پس از هر بررسی ذخیره می‌شود.' : 'Correct on the first try: 15 XP; after a retry: 10 XP. Your answer and place in the lesson are saved after each check.'}</p>
    {currentExercise.type === 'fill_suffix' && <SuffixExercise key={currentExercise.id} data={currentExercise} initialProgress={currentProgress} onAttempt={recordAttempt} onComplete={handleNext} />}
    {currentExercise.type === 'word_order' && <WordOrderExercise key={currentExercise.id} data={currentExercise} initialProgress={currentProgress} onAttempt={recordAttempt} onComplete={handleNext} />}
    {currentExercise.type === 'multiple_choice' && <MultipleChoiceExercise key={currentExercise.id} data={currentExercise} initialProgress={currentProgress} onAttempt={recordAttempt} onComplete={handleNext} />}
  </div>;
}
