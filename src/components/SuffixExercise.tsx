'use client';

import { useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import type { ExerciseAttemptResult, ExerciseProgressSnapshot } from '@/lib/lesson-progress';

export interface SuffixOption {
  text: string;
  vowelType: 'back' | 'front';
  isCorrect: boolean;
}

export interface SuffixExerciseData {
  id: string;
  type: 'fill_suffix';
  instructionFa: string;
  stem: string;
  meaningFa: string;
  audioUrl: string;
  options: SuffixOption[];
  explanationFa: string;
  contrastExample?: { stem: string; suffix: string; result: string; explanationFa: string };
}

interface Props {
  data: SuffixExerciseData;
  initialProgress?: ExerciseProgressSnapshot;
  onAttempt?: (selectedAnswer: string, localCorrect: boolean) => Promise<ExerciseAttemptResult>;
  onComplete?: (isCorrectFirstTry: boolean) => void;
}

export default function SuffixExercise({ data, initialProgress, onAttempt, onComplete }: Props) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [selected, setSelected] = useState<SuffixOption | null>(() => {
    const option = data.options.find((item) => item.text === initialProgress?.selectedAnswer);
    return option ? { ...option, isCorrect: initialProgress?.isCompleted ?? option.isCorrect } : null;
  });
  const [attempts, setAttempts] = useState(initialProgress?.attemptsCount ?? 0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const getColorClasses = (type: 'back' | 'front') => type === 'back'
    ? 'bg-blue-600 text-white border-blue-700'
    : 'bg-orange-500 text-white border-orange-600';

  const handleSelect = async (option: SuffixOption) => {
    if (selected?.isCorrect || saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      const nextAttempts = attempts + 1;
      const result = onAttempt
        ? await onAttempt(option.text, option.isCorrect)
        : { exerciseId: data.id, selectedAnswer: option.text, attemptsCount: nextAttempts, isCorrect: option.isCorrect, exerciseEarnedXp: option.isCorrect ? (nextAttempts === 1 ? 15 : 10) : 0, earnedExerciseXp: 0, currentExerciseIndex: 0 };
      setSelected({ ...option, isCorrect: result.isCorrect });
      setAttempts(result.attemptsCount);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200" dir={isDari ? 'rtl' : 'ltr'}>
      <p className="text-slate-600 text-sm mb-2">{isDari ? data.instructionFa : <><span className="font-semibold">Dari: </span>{data.instructionFa}</>}</p>
      <p className="text-slate-800 font-medium mb-6">{isDari ? 'معنی' : 'Dari meaning'}: «<span dir="rtl" className="text-right">{data.meaningFa}</span>»</p>
      <div dir="ltr" className="flex items-center justify-center text-3xl font-bold tracking-wide py-8 bg-slate-50 rounded-xl mb-6 border border-dashed border-slate-300">
        <span className="text-slate-900">{data.stem}</span>
        {selected ? <span className={`px-2 py-0.5 rounded-md ml-0.5 transition-all ${getColorClasses(selected.vowelType)}`}>{selected.text}</span> : <span className="w-14 h-9 bg-slate-200 rounded-md ml-1 animate-pulse" />}
      </div>
      <div dir="ltr" className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-3">
        {data.options.map((opt) => {
          const isChosen = selected?.text === opt.text;
          const isCorrectAnswer = Boolean(selected && !selected.isCorrect && opt.isCorrect);
          const vowelColor = opt.vowelType === 'back'
            ? 'bg-blue-50 text-blue-800 border-blue-200 hover:border-blue-400'
            : 'bg-orange-50 text-orange-800 border-orange-200 hover:border-orange-400';
          return <button key={opt.text} type="button" onClick={() => void handleSelect(opt)} disabled={Boolean(selected?.isCorrect) || saving || saveError} aria-pressed={isChosen}
            className={`py-3 px-4 rounded-xl font-bold text-lg border-2 transition-transform active:scale-95 ${isChosen && !opt.isCorrect ? 'bg-rose-100 text-rose-800 border-rose-400' : isChosen || isCorrectAnswer ? getColorClasses(opt.vowelType) : vowelColor}`}>
            -{opt.text}{isCorrectAnswer && <span className="ms-2 text-xs">✓ {isDari ? 'پاسخ درست' : 'Correct'}</span>}
          </button>;
        })}
      </div>
      {selected && <div role="status" aria-live="polite" className={`p-4 rounded-xl text-sm mb-4 ${selected.isCorrect ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
        <p className="font-bold mb-1">{isDari ? (selected.isCorrect ? 'آفرین! کاملاً درست است.' : 'دقت کنید! هماهنگی حروف صدادار رعایت نشد.') : (selected.isCorrect ? 'Great! That is correct.' : 'Check the vowel harmony and try again.')}</p>
        <p>{isDari ? data.explanationFa : <><span className="font-semibold">Dari: </span>{data.explanationFa}</>}</p>
        {!selected.isCorrect && data.contrastExample && <div className="mt-3 rounded-lg border border-white/70 bg-white/70 p-3">
          <p className="font-bold">{isDari ? 'مقایسه:' : 'Compare:'}</p>
          <p dir="ltr" className="mt-1 text-left font-bold">{data.stem} + -{data.options.find((option) => option.isCorrect)?.text} = {data.stem}{data.options.find((option) => option.isCorrect)?.text}</p>
          <p dir="ltr" className="text-left font-bold">{data.contrastExample.stem} + -{data.contrastExample.suffix} = {data.contrastExample.result}</p>
          <p className="mt-1">{isDari ? data.contrastExample.explanationFa : <><span className="font-semibold">Dari: </span>{data.contrastExample.explanationFa}</>}</p>
        </div>}
      </div>}
      {saving && <p role="status" className="mb-3 text-xs text-slate-500">{isDari ? 'در حال ذخیرهٔ پاسخ…' : 'Saving your answer…'}</p>}
      {saveError && <div role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{isDari ? 'پاسخ در سرور ذخیره نشد. برای همگام‌سازی دوباره صفحه را تازه کنید.' : 'Your answer was not saved. Refresh to sync with the server.'}<button type="button" onClick={() => window.location.reload()} className="ms-2 font-bold underline">{isDari ? 'تازه‌سازی' : 'Refresh'}</button></div>}
      {selected?.isCorrect && onComplete && <button type="button" disabled={saving} onClick={() => onComplete(attempts === 1)} className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition disabled:opacity-50">{isDari ? 'ادامه تمرین' : 'Continue'}</button>}
    </div>
  );
}
