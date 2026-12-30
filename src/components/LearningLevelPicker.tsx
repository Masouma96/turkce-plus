'use client';

import { learningLevelCopy, learningLevels, type LearningLevel } from '@/lib/learning-level';

interface Props {
  selectedLevel: LearningLevel | null;
  availableLevels: readonly LearningLevel[] | null;
  onSelect: (level: LearningLevel) => void;
  isDari: boolean;
  disabled?: boolean;
}

export default function LearningLevelPicker({ selectedLevel, availableLevels, onSelect, isDari, disabled = false }: Props) {
  return <div role="radiogroup" aria-label={isDari ? 'انتخاب سطح یادگیری' : 'Choose your learning level'} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
    {learningLevels.map((level) => {
      const selected = selectedLevel === level;
      return <button
        key={level}
        type="button"
        role="radio"
        aria-checked={selected}
        disabled={disabled}
        onClick={() => onSelect(level)}
        className={`flex min-h-24 flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-wait disabled:opacity-60 ${selected ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50'}`}
      >
        <span dir="ltr" className="text-base font-black">{level}</span>
        <span className="mt-1 text-xs">{learningLevelCopy[level][isDari ? 'prs' : 'en']}</span>
        {availableLevels && <span className={`mt-1 text-[10px] font-bold ${availableLevels.includes(level) ? 'text-emerald-700' : 'text-slate-500'}`}>{availableLevels.includes(level) ? (isDari ? 'درس موجود' : 'Lessons available') : (isDari ? 'محتوا در حال آماده‌سازی' : 'Content in preparation')}</span>}
        {selected && <span className="mt-1 text-[11px] font-bold text-blue-700">{isDari ? 'سطح انتخاب‌شده' : 'Selected level'}</span>}
      </button>;
    })}
  </div>;
}
