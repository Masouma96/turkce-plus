'use client';

import { useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import type { ExerciseAttemptResult, ExerciseProgressSnapshot } from '@/lib/lesson-progress';

export interface WordOrderExerciseData {
  id: string;
  type: 'word_order';
  instructionFa: string;
  instructionPrs?: string;
  instructionEn?: string;
  promptFa: string;
  promptPrs?: string;
  promptEn?: string;
  words: string[];
  answer: string;
  explanationFa: string;
  explanationEn?: string;
}

interface Props {
  data: WordOrderExerciseData;
  initialProgress?: ExerciseProgressSnapshot;
  onAttempt?: (selectedAnswer: string, localCorrect: boolean) => Promise<ExerciseAttemptResult>;
  onComplete?: (isCorrectFirstTry: boolean) => void;
}

export default function WordOrderExercise({ data, initialProgress, onAttempt, onComplete }: Props) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const initialWords = initialProgress?.selectedAnswer ? initialProgress.selectedAnswer.split(' ') : [];
  const [availableWords, setAvailableWords] = useState<string[]>(() => {
    const remaining = [...data.words];
    for (const word of initialWords) {
      const index = remaining.indexOf(word);
      if (index >= 0) remaining.splice(index, 1);
    }
    return remaining;
  });
  const [selectedWords, setSelectedWords] = useState<string[]>(initialWords);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>(() => !initialProgress ? 'idle' : initialProgress.isCompleted ? 'correct' : 'wrong');
  const [attempts, setAttempts] = useState(initialProgress?.attemptsCount ?? 0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const handleSelectWord = (word: string, index: number) => {
    if (status === 'correct') return;
    setStatus('idle');
    setAvailableWords((current) => current.filter((_, i) => i !== index));
    setSelectedWords((current) => [...current, word]);
  };
  const handleRemoveWord = (index: number) => {
    if (status === 'correct') return;
    const word = selectedWords[index];
    setStatus('idle');
    setSelectedWords((current) => current.filter((_, i) => i !== index));
    setAvailableWords((current) => [...current, word]);
  };
  const handleCheck = async () => {
    if (saving) return;
    setSaving(true);
    setSaveError(false);
    const selectedAnswer = selectedWords.join(' ').trim();
    const localCorrect = selectedAnswer === data.answer;
    try {
      const nextAttempts = attempts + 1;
      const result = onAttempt
        ? await onAttempt(selectedAnswer, localCorrect)
        : { exerciseId: data.id, selectedAnswer, attemptsCount: nextAttempts, isCorrect: localCorrect, exerciseEarnedXp: localCorrect ? (nextAttempts === 1 ? 15 : 10) : 0, earnedExerciseXp: 0, currentExerciseIndex: 0 };
      setAttempts(result.attemptsCount);
      setStatus(result.isCorrect ? 'correct' : 'wrong');
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };
  const reset = () => { setAvailableWords(data.words); setSelectedWords([]); setStatus('idle'); };

  return <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200" dir={isDari ? 'rtl' : 'ltr'}>
    <p className="mb-2 text-sm text-slate-600">{isDari ? data.instructionPrs ?? data.instructionFa : data.instructionEn ?? 'Arrange the words in the correct order:'}</p>
    <p className="mb-6 text-lg font-bold text-slate-900">{isDari ? data.promptPrs ?? 'کلمات زیر را به ترتیب درست ترکیب کنید.' : data.promptEn ?? 'Combine the words in the correct Turkish order.'}</p>
    <div dir="ltr" className="min-h-[76px] p-4 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 flex flex-wrap items-center gap-2 mb-6">
      {selectedWords.length === 0 ? <span className="text-slate-400 text-sm mx-auto" dir={isDari ? 'rtl' : 'ltr'}>{isDari ? 'روی کلمات زیر کلیک کنید تا جمله ساخته شود...' : 'Select the words below to build a sentence...'}</span> : selectedWords.map((word, idx) => <button type="button" key={`${word}-${idx}`} onClick={() => handleRemoveWord(idx)} className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl shadow-sm hover:bg-slate-700 transition">{word}</button>)}
    </div>
    <div dir="ltr" className="flex flex-wrap justify-center gap-2.5 mb-6">{availableWords.map((word, idx) => <button type="button" key={`${word}-${idx}`} onClick={() => handleSelectWord(word, idx)} className="px-4 py-2 bg-white text-slate-800 font-bold rounded-xl border-2 border-slate-200 hover:border-slate-400 active:scale-95 transition">{word}</button>)}</div>
    <div className="flex gap-3 mb-4"><button type="button" onClick={reset} disabled={saving} className="px-4 py-3 border border-slate-300 text-slate-700 font-bold rounded-xl disabled:opacity-50">{isDari ? 'بازنشانی' : 'Reset'}</button>{status !== 'correct' && <button type="button" onClick={() => void handleCheck()} disabled={saving || saveError || selectedWords.length === 0} className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600">{saving ? (isDari ? 'در حال ذخیره…' : 'Saving…') : (isDari ? 'بررسی پاسخ' : 'Check answer')}</button>}</div>
    {saveError && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{isDari ? 'پاسخ در سرور ذخیره نشد. برای همگام‌سازی دوباره صفحه را تازه کنید.' : 'Your answer was not saved. Refresh to sync with the server.'}<button type="button" onClick={() => window.location.reload()} className="ms-2 font-bold underline">{isDari ? 'تازه‌سازی' : 'Refresh'}</button></div>}
    {status === 'wrong' && <div role="status" className="p-4 rounded-xl text-sm bg-rose-50 text-rose-800 border border-rose-200 mb-4"><p className="font-bold">{isDari ? 'ترتیب کلمات درست نیست. دوباره تلاش کنید!' : 'The word order is incorrect. Try again!'}</p><p className="mt-1">{isDari ? 'ترتیب درست:' : 'Correct order:'} <span dir="ltr" className="font-bold">{data.answer}</span></p></div>}
    {status === 'correct' && <div role="status" className="p-4 rounded-xl text-sm bg-blue-50 text-blue-800 border border-blue-200 mb-4"><p className="font-bold mb-1">{isDari ? 'عالی! جمله کاملاً درست است.' : 'Excellent! The sentence is correct.'}</p><p>{isDari ? data.explanationFa : data.explanationEn ?? <><span className="font-semibold">Dari: </span>{data.explanationFa}</>}</p></div>}
    {status === 'correct' && onComplete && <button type="button" disabled={saving} onClick={() => onComplete(attempts === 1)} className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition disabled:opacity-50">{isDari ? 'ادامه تمرین' : 'Continue'}</button>}
  </div>;
}
