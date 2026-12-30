'use client';

import { useState } from 'react';
import Link from 'next/link';
import AccountMenu from '@/components/AccountMenu';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useLanguage } from '@/components/LanguageProvider';
import { TURKISH_LETTERS, type LetterItem } from '@/lib/turkish-alphabet';

export default function AlphabetPage() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [selected, setSelected] = useState<LetterItem>(TURKISH_LETTERS[1]);
  const speakTurkish = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };
  const getBadgeStyle = (type: LetterItem['type']) => type === 'back-vowel'
    ? 'bg-blue-600 text-white border-blue-700'
    : type === 'front-vowel' ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-800 text-white border-slate-900';

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10" dir={isDari ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><Link href="/" className="text-xs font-bold text-slate-600 hover:text-blue-600">{isDari ? '→ بازگشت به خانه' : '← Back to home'}</Link><div className="flex items-center gap-2"><Link href="/lesson/a1-alphabet" className="rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800">{isDari ? 'شروع درس الفبا' : 'Start alphabet lesson'}</Link><LanguageSwitcher /><AccountMenu /></div></div>
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">{isDari ? 'الفبا و راهنمای تلفظ ترکی استانبولی' : 'Turkish Alphabet & Pronunciation Guide'}</h1>
          <p className="mt-2 text-sm text-slate-600">{isDari ? <>رنگ <span className="font-bold text-blue-600">آبی</span> حروف صدادار ضخیم و رنگ <span className="font-bold text-orange-600">نارنجی</span> حروف صدادار ظریف را نشان می‌دهد.</> : <><span className="font-bold text-blue-600">Blue</span> marks back vowels and <span className="font-bold text-orange-600">orange</span> marks front vowels.</>}</p>
        </header>
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div dir="ltr" className={`flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border-2 text-4xl font-bold ${getBadgeStyle(selected.type)}`}>{selected.upper} {selected.lower}</div>
            <div className={`flex-1 ${isDari ? 'text-right' : 'text-left'}`}>
              <span className="mb-2 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{selected.type === 'back-vowel' ? (isDari ? 'حرف صدادار ضخیم (پسوند آبی)' : 'Back vowel (blue suffix)') : selected.type === 'front-vowel' ? (isDari ? 'حرف صدادار ظریف (پسوند نارنجی)' : 'Front vowel (orange suffix)') : (isDari ? 'حرف بی‌صدای خاص' : 'Special consonant')}</span>
              <p className="mb-4 font-medium leading-relaxed text-slate-800">{isDari ? selected.tipPrs : selected.tipEn}</p>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div><span className="block text-xs text-slate-500">{isDari ? 'مثال کاربردی:' : 'Example word:'}</span><span dir="ltr" className="text-lg font-bold text-slate-900">{selected.exampleWord}</span><span className="mx-2 text-sm text-slate-600">({isDari ? selected.meaningPrs : selected.meaningEn})</span></div>
                <button type="button" onClick={() => speakTurkish(selected.exampleWord)} className="shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-800">{isDari ? 'شنیدن تلفظ 🔊' : 'Listen 🔊'}</button>
              </div>
            </div>
          </div>
        </section>
        <section aria-label={isDari ? 'حروف الفبای ترکی' : 'Turkish letters'} dir="ltr" className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {TURKISH_LETTERS.map((item) => {
            const isSelected = selected.upper === item.upper;
            return <button type="button" key={item.upper} aria-pressed={isSelected} onClick={() => { setSelected(item); speakTurkish(item.exampleWord); }} className={`rounded-xl border-2 p-4 text-center transition-all ${isSelected ? getBadgeStyle(item.type) : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'}`}>
              <div className="text-2xl font-bold">{item.upper} {item.lower}</div><div className={`mt-1 text-xs ${isSelected ? 'text-white/90' : 'text-slate-500'}`}>{item.exampleWord}</div>
            </button>;
          })}
        </section>
      </div>
    </main>
  );
}
