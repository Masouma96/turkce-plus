'use client';

import { useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import type { ExerciseAttemptResult, ExerciseProgressSnapshot } from '@/lib/lesson-progress';

export interface MultipleChoiceOption {
  text: string;
  isCorrect: boolean;
}

export interface MultipleChoiceExerciseData {
  id: string;
  type: 'multiple_choice';
  instructionFa: string;
  instructionEn?: string;
  promptFa: string;
  promptPrs?: string;
  promptEn?: string;
  options: MultipleChoiceOption[];
  explanationFa: string;
  explanationEn?: string;
}

interface Props {
  data: MultipleChoiceExerciseData;
  initialProgress?: ExerciseProgressSnapshot;
  onAttempt?: (selectedAnswer: string, localCorrect: boolean) => Promise<ExerciseAttemptResult>;
  onComplete?: (isCorrectFirstTry: boolean) => void;
}

export default function MultipleChoiceExercise({ data, initialProgress, onAttempt, onComplete }: Props) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [selectedAnswer, setSelectedAnswer] = useState(initialProgress?.selectedAnswer ?? '');
  const [isCorrect, setIsCorrect] = useState(initialProgress?.isCompleted ?? false);
  const [attempts, setAttempts] = useState(initialProgress?.attemptsCount ?? 0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  async function choose(option: MultipleChoiceOption) {
    if (isCorrect || saving || saveError) return;
    setSaving(true);
    setSaveError(false);
    try {
      const nextAttempts = attempts + 1;
      const result = onAttempt
        ? await onAttempt(option.text, option.isCorrect)
        : {
            exerciseId: data.id,
            selectedAnswer: option.text,
            attemptsCount: nextAttempts,
            isCorrect: option.isCorrect,
            exerciseEarnedXp: option.isCorrect ? (nextAttempts === 1 ? 15 : 10) : 0,
            earnedExerciseXp: 0,
            currentExerciseIndex: 0,
          };
      setSelectedAnswer(result.selectedAnswer);
      setIsCorrect(result.isCorrect);
      setAttempts(result.attemptsCount);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" dir={isDari ? 'rtl' : 'ltr'}>
      <p className="mb-2 text-sm text-slate-600">{isDari ? data.instructionFa : data.instructionEn ?? data.instructionFa}</p>
      <p className="mb-5 text-lg font-bold text-slate-900">{isDari ? data.promptPrs ?? data.promptFa : data.promptEn ?? data.promptFa}</p>
      <div className="grid gap-3 sm:grid-cols-2" dir="ltr">
        {data.options.map((option) => {
          const chosen = selectedAnswer === option.text;
          const correctAnswer = selectedAnswer && !isCorrect && option.isCorrect;
          return (
            <button
              key={option.text}
              type="button"
              aria-pressed={chosen}
              disabled={isCorrect || saving || saveError}
              onClick={() => void choose(option)}
              className={`min-h-14 rounded-xl border-2 px-4 py-3 text-lg font-bold transition disabled:cursor-default ${
                chosen && isCorrect || correctAnswer
                  ? 'border-blue-700 bg-blue-600 text-white'
                  : chosen
                    ? 'border-rose-400 bg-rose-50 text-rose-800'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'
              }`}
            >
              {option.text}
            </button>
          );
        })}
      </div>
      {saving && <p role="status" className="mt-3 text-xs text-slate-500">{isDari ? 'در حال ذخیرهٔ پاسخ…' : 'Saving your answer…'}</p>}
      {selectedAnswer && !saving && (
        <div role="status" aria-live="polite" className={`mt-4 rounded-xl border p-4 text-sm ${isCorrect ? 'border-blue-200 bg-blue-50 text-blue-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
          <p className="font-bold">{isCorrect ? (isDari ? 'آفرین! پاسخ درست است.' : 'Correct answer!') : (isDari ? 'این پاسخ درست نیست؛ دوباره تلاش کنید.' : 'That is not correct. Try again.')}</p>
          <p className="mt-1">{isDari ? data.explanationFa : data.explanationEn ?? <><span className="font-semibold">Dari: </span>{data.explanationFa}</>}</p>
        </div>
      )}
      {saveError && <p role="alert" className="mt-3 text-sm text-rose-700">{isDari ? 'ذخیرهٔ پاسخ انجام نشد؛ صفحه را تازه کنید.' : 'Could not save your answer. Refresh the page to retry.'}</p>}
      {isCorrect && onComplete && (
        <button type="button" disabled={saving} onClick={() => onComplete(attempts === 1)} className="mt-4 w-full rounded-xl bg-slate-900 py-3 font-bold text-white hover:bg-slate-800 disabled:opacity-50">
          {isDari ? 'ادامه تمرین' : 'Continue'}
        </button>
      )}
    </div>
  );
}
