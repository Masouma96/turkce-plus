'use client';

import Link from 'next/link';
import AccountMenu from '@/components/AccountMenu';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import SuffixSpeedGame from '@/components/SuffixSpeedGame';
import { useLanguage } from '@/components/LanguageProvider';

export default function GamePage() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900" dir={isDari ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Link href="/" className="text-sm font-bold text-slate-500 transition hover:text-slate-900">{isDari ? '→ صفحهٔ اصلی' : '← Back to home'}</Link><div className="flex items-center gap-2"><LanguageSwitcher /><AccountMenu /></div></div>
        <h1 className="mt-5 text-2xl font-black">{isDari ? 'تمرین واکنش سریع' : 'Quick reaction practice'}</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">{isDari ? 'هماهنگی واکه‌ها را در قالب بازی تمرین کن.' : 'Practice Turkish vowel harmony in a quick game.'}</p>
        <SuffixSpeedGame />
      </div>
    </main>
  );
}
