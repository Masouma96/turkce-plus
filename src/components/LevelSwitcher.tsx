'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import { learningLevels, type LearningLevel } from '@/lib/learning-level';

export default function LevelSwitcher({ selectedLevel, compact = false }: { selectedLevel: LearningLevel; compact?: boolean }) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [displayLevel, setDisplayLevel] = useState(selectedLevel);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function changeLevel(level: LearningLevel) {
    setDisplayLevel(level);
    setError(null);
    setIsSaving(true);
    try {
      const response = await fetch('/api/user/learning-level', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedLevel: level, selectionReason: 'current_knowledge' }),
      });
      if (!response.ok) {
        setDisplayLevel(selectedLevel);
        setError(lang === 'prs' ? 'ذخیرهٔ سطح انجام نشد. دوباره تلاش کنید.' : 'Could not save your level. Please try again.');
        return;
      }
    } catch {
      setDisplayLevel(selectedLevel);
      setError(lang === 'prs' ? 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.' : 'Could not reach the server. Please try again.');
      return;
    } finally {
      setIsSaving(false);
    }
    router.replace(`/dashboard?level=${level}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2">
        <span className={compact ? 'sr-only' : 'text-xs font-bold text-slate-600'}>{lang === 'prs' ? 'سطح' : 'Level'}</span>
        <select
          aria-label={lang === 'prs' ? 'تغییر سطح یادگیری' : 'Change learning level'}
          value={displayLevel}
          disabled={isSaving}
          onChange={(event) => void changeLevel(event.target.value as LearningLevel)}
          className="min-h-11 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-black text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-wait disabled:opacity-70"
        >
          {learningLevels.map((level) => <option key={level} value={level}>{level}</option>)}
        </select>
      </label>
      <Link href="/placement" className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-bold text-blue-800 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{lang === 'prs' ? 'آزمون تعیین سطح' : 'Placement test'}</Link>
      {error && <span role="alert" className="basis-full text-xs font-medium text-red-700">{error}</span>}
    </div>
  );
}
