'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AccountMenu from '@/components/AccountMenu';
import LanguageSwitcher from '@/components/LanguageSwitcher';

type Language = 'prs' | 'en';

export default function SiteChrome({ children, lang }: { children: React.ReactNode; lang: Language }) {
  const pathname = usePathname();
  const isRtl = lang === 'prs';

  // The landing experience already owns its richer, page-specific header and footer.
  if (pathname === '/' || pathname === '/learn') return children;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] text-slate-900">
      <a href="#main-content" className="sr-only z-50 rounded-lg bg-white p-3 text-blue-950 focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {isRtl ? 'رفتن به محتوای اصلی' : 'Skip to main content'}
      </a>
      <header className="sticky top-0 z-30 border-b border-blue-950/15 bg-[#123c60] text-white shadow-sm">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="Türkçe Plus home" className="flex min-h-11 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">
            <span dir="ltr" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-base font-black text-[#123c60]">T+</span>
            <span dir="ltr" className="text-base font-extrabold tracking-tight sm:text-lg">Türkçe Plus</span>
          </Link>
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <nav aria-label={isRtl ? 'پیمایش اصلی' : 'Main navigation'} className="flex items-center gap-1">
              <Link href="/learning-paths" className="inline-flex min-h-10 items-center rounded-xl px-3 text-xs font-bold text-blue-50 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 sm:text-sm">
                {isRtl ? 'مسیرهای یادگیری' : 'Learning paths'}
              </Link>
              <Link href="/alphabet" className="hidden min-h-10 items-center rounded-xl px-3 text-xs font-bold text-blue-50 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 sm:inline-flex sm:text-sm">
                {isRtl ? 'الفبا' : 'Alphabet'}
              </Link>
              <Link href="/exam" className="inline-flex min-h-10 items-center rounded-xl px-3 text-xs font-bold text-blue-50 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 sm:text-sm">
                {isRtl ? 'آزمون' : 'Mock test'}
              </Link>
            </nav>
            <LanguageSwitcher />
            <AccountMenu />
          </div>
        </div>
      </header>

      <div id="main-content" className="flex flex-1 flex-col">{children}</div>

      <footer className="mt-auto border-t border-blue-100 bg-[#e8f0f8]">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:py-10">
          <div>
            <Link href="/" dir="ltr" className="inline-flex min-h-10 items-center rounded-lg text-lg font-black text-[#123c60] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">Türkçe Plus</Link>
            <p className="mt-2 max-w-xs text-sm leading-6 text-slate-700">{isRtl ? 'ترکی را قدم‌به‌قدم و با تمرین‌های کوتاه بیاموزید.' : 'Learn Turkish step by step with focused practice.'}</p>
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">{isRtl ? 'سطح‌ها' : 'Levels'}</h2>
            <div className="mt-3 grid max-w-52 grid-cols-3 gap-2">
              {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => <Link key={level} href={`/learning-path/${level}`} className="inline-flex min-h-9 items-center justify-center rounded-lg border border-blue-200 bg-white px-2 text-xs font-bold text-[#123c60] transition hover:border-blue-500 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{level}</Link>)}
            </div>
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">{isRtl ? 'تمرین' : 'Practice'}</h2>
            <div className="mt-3 flex flex-col items-start gap-2 text-sm font-semibold text-slate-700">
              <Link className="rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200" href="/review">{isRtl ? 'مرور واژگان' : 'Vocabulary review'}</Link>
              <Link className="rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200" href="/game">{isRtl ? 'بازی پسوندها' : 'Suffix game'}</Link>
              <Link className="rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200" href="/placement">{isRtl ? 'ارزیابی سطح' : 'Level check'}</Link>
              <Link className="rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200" href="/exam">{isRtl ? 'آزمون تمرینی ترکی' : 'Turkish mock test'}</Link>
            </div>
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">{isRtl ? 'زبان‌ها' : 'Languages'}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-700">دری / فارسی · English</p>
            <Link href="/learning-paths" className="mt-2 inline-flex min-h-9 items-center rounded text-sm font-semibold text-[#123c60] underline decoration-blue-300 underline-offset-4 hover:decoration-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{isRtl ? 'دربارهٔ مسیرها' : 'Explore our paths'}</Link>
          </div>
        </div>
        <p dir="ltr" className="border-t border-blue-200/80 px-4 py-4 text-center text-xs text-slate-600">© Türkçe Plus</p>
      </footer>
    </div>
  );
}
