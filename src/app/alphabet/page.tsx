'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import PronunciationPractice from '@/components/PronunciationPractice';
import { TURKISH_LETTERS, type LetterItem } from '@/lib/turkish-alphabet';

type LetterFilter = 'all' | 'special' | 'vowels';

const specialLetters = new Set(['Ç', 'Ğ', 'I', 'İ', 'Ö', 'Ş', 'Ü']);

export default function AlphabetPage() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [filter, setFilter] = useState<LetterFilter>('all');
  const [selected, setSelected] = useState<LetterItem>(TURKISH_LETTERS[0]);

  const letters = useMemo(() => TURKISH_LETTERS.filter((item) => {
    if (filter === 'special') return specialLetters.has(item.upper);
    if (filter === 'vowels') return item.type === 'back-vowel' || item.type === 'front-vowel';
    return true;
  }), [filter]);

  const speakTurkish = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  const playLetter = (item: LetterItem) => {
    setSelected(item);
    speakTurkish(item.exampleWord);
  };

  const filterOptions: Array<{ id: LetterFilter; label: string; count: number }> = [
    { id: 'all', label: isDari ? 'همهٔ حروف' : 'All letters', count: 29 },
    { id: 'special', label: isDari ? 'حروف ویژهٔ ترکی' : 'Special Turkish letters', count: 7 },
    { id: 'vowels', label: isDari ? 'حروف صدادار' : 'Vowels', count: 8 },
  ];

  return (
    <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f4f7fb] px-4 py-7 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-bold text-[#123c60] underline decoration-blue-200 underline-offset-4 transition hover:decoration-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
            {isDari ? 'بازگشت به خانه' : 'Back to home'}
          </Link>
          <Link href="/lesson/a1-alphabet" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#123c60] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0c2e4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
            {isDari ? 'شروع درس الفبا' : 'Start alphabet lesson'}
            <span className="ms-2" aria-hidden="true">{isDari ? '←' : '→'}</span>
          </Link>
        </div>

        <header className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-white to-[#e7f3f3] p-5 shadow-sm sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -end-8 -top-16 h-48 w-48 rounded-full bg-[#d5ece8]/70 blur-2xl" />
          <div className="relative max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#087e80]">TÜRKÇE · A1</p>
            <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
              {isDari ? 'الفبای ترکی را با صدا یاد بگیرید' : 'Meet the Turkish alphabet'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
              {isDari ? '۲۹ حرف را ببینید، نمونه‌ها را بشنوید و حروف صدادار را برای هماهنگی پسوندها بشناسید.' : 'Explore all 29 letters, listen to examples, and spot the vowels behind Turkish suffix harmony.'}
            </p>
          </div>
          <div className="relative mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:max-w-lg sm:gap-3">
            {[
              { value: '29', label: isDari ? 'حرف' : 'letters' },
              { value: '8', label: isDari ? 'حرف صدادار' : 'vowels' },
              { value: '7', label: isDari ? 'حرف ویژه' : 'special letters' },
            ].map((stat) => <div key={stat.label} className="rounded-2xl border border-white/90 bg-white/80 px-3 py-3 shadow-sm backdrop-blur-sm sm:px-4"><p dir="ltr" className="text-xl font-black text-[#123c60] sm:text-2xl">{stat.value}</p><p className="mt-0.5 text-[11px] font-semibold text-slate-600 sm:text-xs">{stat.label}</p></div>)}
          </div>
        </header>

        <section aria-label={isDari ? 'هماهنگی حروف صدادار' : 'Vowel harmony quick reference'} className="rounded-2xl border border-[#b9ded8] bg-[#eaf6f3] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <div className="me-auto"><p className="text-xs font-extrabold uppercase tracking-wide text-[#176d6b]">{isDari ? 'راهنمای سریع' : 'QUICK REFERENCE'}</p><h2 className="mt-1 text-base font-black text-slate-900 sm:text-lg">{isDari ? 'هماهنگی حروف صدادار' : 'Vowel harmony'}</h2></div>
            <div className="flex min-h-11 items-center gap-2 rounded-xl border border-[#c7e7df] bg-white px-3 py-2">
              <span className="rounded-md bg-[#d8f0e9] px-2 py-1 text-[11px] font-extrabold text-[#176d6b]">{isDari ? 'پسین' : 'KALIN · BACK'}</span>
              <span dir="ltr" className="text-base font-black tracking-[.12em] text-slate-900">a · ı · o · u</span>
            </div>
            <div className="flex min-h-11 items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2">
              <span className="rounded-md bg-amber-100 px-2 py-1 text-[11px] font-extrabold text-amber-900">{isDari ? 'پیشین' : 'İNCE · FRONT'}</span>
              <span dir="ltr" className="text-base font-black tracking-[.12em] text-slate-900">e · i · ö · ü</span>
            </div>
          </div>
        </section>

        <section aria-label={isDari ? 'حروف الفبای ترکی' : 'Turkish letters'} className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-xl font-black text-slate-950 sm:text-2xl">{isDari ? 'همهٔ حروف، یک‌جا' : 'The letters, at a glance'}</h2><p className="mt-1 text-sm text-slate-600">{isDari ? 'برای شنیدن نمونه، دکمهٔ صدا را بزنید.' : 'Tap the audio button to hear each example.'}</p></div>
            <div role="group" aria-label={isDari ? 'فیلتر حروف' : 'Filter letters'} className="grid grid-cols-3 gap-1 rounded-2xl border border-blue-100 bg-[#e8f0f8] p-1 sm:inline-flex sm:gap-1">
              {filterOptions.map((option) => <button key={option.id} type="button" aria-pressed={filter === option.id} onClick={() => setFilter(option.id)} className={`min-h-11 rounded-xl px-2 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:px-3 sm:text-sm ${filter === option.id ? 'bg-white text-[#123c60] shadow-sm' : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'}`}>
                <span className="sm:hidden">{option.id === 'all' ? (isDari ? 'همه' : 'All') : option.id === 'special' ? (isDari ? 'ویژه' : 'Special') : (isDari ? 'صدادار' : 'Vowels')}</span>
                <span className="hidden sm:inline">{option.label}</span><span dir="ltr" className={`ms-1 inline-flex min-w-5 justify-center rounded-full px-1 text-[10px] sm:ms-1.5 ${filter === option.id ? 'bg-[#e8f0f8] text-[#123c60]' : 'bg-white/70 text-slate-500'}`}>{option.count}</span>
              </button>)}
            </div>
          </div>

          <div aria-live="polite" className="sr-only">{isDari ? `${letters.length} حرف نمایش داده شد` : `${letters.length} letters shown`}</div>
          <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
            {letters.map((item) => {
              const isSpecial = specialLetters.has(item.upper);
              const isSelected = selected.upper === item.upper;
              const vowelLabel = item.type === 'back-vowel'
                ? (isDari ? 'صدادار · پسین' : 'Back vowel')
                : item.type === 'front-vowel'
                  ? (isDari ? 'صدادار · پیشین' : 'Front vowel')
                  : null;

              return <article key={item.upper} className={`flex min-h-44 flex-col rounded-2xl border bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:min-h-48 sm:p-4 ${isSelected ? 'border-[#087e80] ring-2 ring-[#087e80]/15' : isSpecial ? 'border-amber-200 hover:border-[#087e80]' : 'border-slate-200 hover:border-blue-300'}`}>
                <div className="flex items-start justify-between gap-2">
                  <button type="button" aria-label={isDari ? `جزئیات حرف ${item.upper}` : `Select letter ${item.upper}`} aria-pressed={isSelected} onClick={() => setSelected(item)} className="flex min-h-12 min-w-0 flex-1 items-center rounded-xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
                    <span className="text-4xl font-black leading-none tracking-tight text-[#123c60] sm:text-5xl">{item.upper}<span className="ms-1 text-[#087e80]">{item.lower}</span></span>
                  </button>
                  <button type="button" aria-label={isDari ? `شنیدن نمونهٔ ${item.exampleWord}` : `Listen to ${item.exampleWord}`} onClick={() => playLetter(item)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-[#eef5fa] text-lg text-[#123c60] transition hover:border-[#087e80] hover:bg-[#e2f2ef] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200" title={isDari ? 'شنیدن نمونه' : 'Play example'}>
                    <span aria-hidden="true">▶</span>
                  </button>
                </div>
                <p className="mt-3 text-sm font-extrabold text-slate-800">{item.nameTr}</p>
                <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-slate-700">
                  <span dir="ltr" className="font-bold text-slate-900">{item.exampleWord}</span><span aria-hidden="true" className="text-slate-400">·</span><span dir={isDari ? 'rtl' : 'ltr'}>{isDari ? item.meaningPrs : item.meaningEn}</span>
                </p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                  {isSpecial && <span className="inline-flex rounded-full border border-[#b9ded8] bg-[#eaf6f3] px-2 py-1 text-[10px] font-extrabold text-[#176d6b]">{isDari ? 'حرف ویژهٔ ترکی' : 'Special Turkish letter'}</span>}
                  {vowelLabel && <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-extrabold ${item.type === 'back-vowel' ? 'bg-sky-50 text-sky-800' : 'bg-amber-50 text-amber-900'}`}>{vowelLabel}</span>}
                </div>
              </article>;
            })}
          </div>
        </section>

        <section aria-live="polite" aria-label={isDari ? 'راهنمای تلفظ حرف انتخاب‌شده' : 'Selected letter pronunciation guide'} className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div dir="ltr" className="flex h-16 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#eaf6f3] text-3xl font-black text-[#123c60]">{selected.upper} {selected.lower}</div>
            <div className={isDari ? 'text-right' : 'text-left'}>
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#087e80]">{isDari ? 'راهنمای تلفظ' : 'PRONUNCIATION TIP'}</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{isDari ? selected.tipPrs : selected.tipEn}</p>
            </div>
          </div>
        </section>
        {specialLetters.has(selected.upper) && <PronunciationPractice letter={selected.upper} target={selected.exampleWord} lang={isDari ? 'prs' : 'en'} />}
      </div>
    </main>
  );
}
