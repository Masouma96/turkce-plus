'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';
import LearningLevelPicker from '@/components/LearningLevelPicker';
import { learningLevelReasonCopy, learningLevelReasons, type LearningLevel, type LearningLevelReason } from '@/lib/learning-level';

export default function LearningLevelSettings({ initialLevel, initialReason, availableLevels }: { initialLevel: LearningLevel; initialReason: LearningLevelReason | null; availableLevels: LearningLevel[] | null }) {
  const router = useRouter();
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [selectedLevel, setSelectedLevel] = useState(initialLevel);
  const [selectedReason, setSelectedReason] = useState(initialReason);
  const [pendingLevel, setPendingLevel] = useState<LearningLevel | null>(null);
  const [pendingReason, setPendingReason] = useState<LearningLevelReason | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function chooseLevel(level: LearningLevel) {
    if (pending) return;
    setPendingLevel(level === selectedLevel ? null : level);
    setPendingReason(null);
    setError('');
    setMessage('');
  }

  async function saveLevel() {
    if (pending || !pendingLevel || !pendingReason) return;
    const level = pendingLevel;
    const reason = pendingReason;
    setPending(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/user/learning-level', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedLevel: level, selectionReason: reason }),
      });
      const result = await response.json() as { selectedLevel?: LearningLevel; error?: string };
      if (!response.ok || !result.selectedLevel) {
        setError(isDari ? 'تغییر سطح ذخیره نشد. دوباره تلاش کنید.' : result.error || 'Could not change your level. Please try again.');
        return;
      }
      setSelectedLevel(result.selectedLevel);
      setSelectedReason(reason);
      setPendingLevel(null);
      setPendingReason(null);
      setMessage(isDari ? 'سطح یادگیری تغییر کرد؛ پیشرفت سطح‌های دیگر محفوظ است.' : 'Level updated. Progress in other levels is preserved.');
      router.refresh();
    } catch {
      setError(isDari ? 'اتصال برقرار نشد. دوباره تلاش کنید.' : 'Could not connect. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return <section aria-labelledby="learning-level-settings-title" className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-4">
      <p className="text-sm font-bold text-blue-800">{isDari ? 'مسیر یادگیری' : 'LEARNING PATH'}</p>
      <h2 id="learning-level-settings-title" className="mt-1 text-xl font-black">{isDari ? 'سطح انتخابی شما' : 'Your selected level'}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">{isDari ? 'هر زمان می‌توانید سطح را تغییر دهید؛ پیشرفت سطح‌های دیگر حذف نمی‌شود.' : 'Change your level any time. Progress in other levels will not be deleted.'}</p>
      {selectedReason && <p className="mt-2 text-xs text-slate-500">{isDari ? 'دلیل انتخاب:' : 'Reason:'} {learningLevelReasonCopy[selectedReason][isDari ? 'prs' : 'en']}</p>}
    </div>
    <LearningLevelPicker selectedLevel={pendingLevel ?? selectedLevel} availableLevels={availableLevels} onSelect={chooseLevel} isDari={isDari} disabled={pending} />
    <p className="mt-3 text-xs leading-5 text-slate-600">{availableLevels === null
      ? (isDari ? 'وضعیت محتوای سطح‌ها فعلاً قابل دریافت نیست؛ انتخاب فعلی شما حفظ می‌شود.' : 'Lesson availability could not be checked. Your selected level will be kept.')
      : (isDari ? 'سطح‌های بدون درس آماده را هم می‌توانید نگه دارید یا انتخاب کنید.' : 'You can keep or select any level, even when its lessons are still in preparation.')}</p>
    {pendingLevel && <fieldset className="mt-4 rounded-2xl bg-slate-50 p-4">
      <legend className="px-1 text-sm font-bold text-slate-800">{isDari ? 'چرا این سطح را انتخاب کردید؟' : 'Why did you choose this level?'}</legend>
      <div className="mt-2 space-y-2">
        {learningLevelReasons.map((reason) => <label key={reason} className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-slate-700">
          <input type="radio" name="updatedSelectionReason" value={reason} checked={pendingReason === reason} onChange={() => setPendingReason(reason)} className="mt-1 accent-blue-700" />
          <span>{learningLevelReasonCopy[reason][isDari ? 'prs' : 'en']}</span>
        </label>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={!pendingReason || pending} onClick={() => void saveLevel()} className="min-h-10 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{isDari ? 'ذخیرهٔ سطح' : 'Save level'}</button>
        <button type="button" disabled={pending} onClick={() => chooseLevel(selectedLevel)} className="min-h-10 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50">{isDari ? 'انصراف' : 'Cancel'}</button>
      </div>
    </fieldset>}
    {pending && <p role="status" className="mt-3 text-sm text-slate-600">{isDari ? 'در حال ذخیرهٔ سطح…' : 'Saving your level…'}</p>}
    {message && <p role="status" className="mt-3 text-sm font-medium text-emerald-800">{message}</p>}
    {error && <p role="alert" className="mt-3 text-sm font-medium text-rose-800">{error}</p>}
  </section>;
}
