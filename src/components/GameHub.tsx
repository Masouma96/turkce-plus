'use client';

import Link from 'next/link';
import SuffixBuilderGame from '@/components/SuffixBuilderGame';
import VocabularyHuntGame, { type GameVocabulary } from '@/components/VocabularyHuntGame';
import { useLanguage } from '@/components/LanguageProvider';

export default function GameHub({ vocabulary }: { vocabulary: GameVocabulary[] }) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  return (
    <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f4f7fb] px-4 py-7 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
        <Link href="/" className="inline-flex min-h-10 items-center rounded-lg text-sm font-bold text-[#123c60] underline decoration-blue-200 underline-offset-4 hover:decoration-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{isDari ? 'بازگشت به خانه' : 'Back to home'}</Link>
        <header className="rounded-3xl border border-blue-100 bg-gradient-to-br from-white to-[#e8f0f8] p-5 sm:p-7">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#087e80]">{isDari ? 'تمرین تعاملی' : 'INTERACTIVE PRACTICE'}</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">{isDari ? 'بازی‌های ترکی' : 'Turkish games'}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700">{isDari ? 'با بازی کوتاه هماهنگی واکه‌ها تمرین کنید یا سرعت واژگان و دقت معنایی خود را بسنجید.' : 'Build vowel harmony instincts, then test your vocabulary and meaning recognition in a quick round.'}</p>
        </header>
        <section aria-labelledby="ek-ustasi-title" className="space-y-3">
          <div><h2 id="ek-ustasi-title" className="text-xl font-black">{isDari ? 'استاد پسوندها' : 'Ek Ustası · Suffix master'}</h2><p className="mt-1 text-sm text-slate-600">{isDari ? 'واکهٔ آخر را پیدا کن و گروه هماهنگ را انتخاب کن.' : 'Spot the final vowel and choose the matching harmony group.'}</p></div>
          <SuffixBuilderGame />
        </section>
        <section aria-labelledby="kelime-avi-title" className="space-y-3">
          <div><h2 id="kelime-avi-title" className="text-xl font-black">{isDari ? 'شکار واژگان' : 'Kelime Avı · Word hunt'}</h2><p className="mt-1 text-sm text-slate-600">{isDari ? 'واژه‌های مسیرهای منتشرشده و تله‌های هم‌معنی را تمرین کن.' : 'Practice words from published paths and catch false-friend traps.'}</p></div>
          <VocabularyHuntGame vocabulary={vocabulary} />
        </section>
      </div>
    </main>
  );
}
