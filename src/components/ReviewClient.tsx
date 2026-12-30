'use client';

import Link from 'next/link';
import FlashcardDeck, { type VocabItem } from '@/components/FlashcardDeck';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useLanguage } from '@/components/LanguageProvider';
import AccountMenu from '@/components/AccountMenu';

export default function ReviewClient({ words, authenticated, futureCount, hasError = false }: { words: VocabItem[]; authenticated: boolean; futureCount: number; hasError?: boolean }) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10" dir={isDari ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-2xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Link href={authenticated ? '/dashboard' : '/'} className="text-sm font-bold text-slate-500 hover:text-slate-900">{isDari ? (authenticated ? '→ بازگشت به داشبورد' : '→ صفحهٔ اصلی') : (authenticated ? '← Back to dashboard' : '← Back to home')}</Link><div className="flex items-center gap-2"><LanguageSwitcher /><AccountMenu /></div></div>
        <h1 className="mb-2 mt-5 text-2xl font-bold">{isDari ? 'مرور هوشمند واژگان' : 'Smart vocabulary review'}</h1>
        <p className="mb-6 text-sm text-slate-500">{isDari ? 'واژه‌ها را مرور کنید و میزان یادآوری خود را انتخاب کنید.' : 'Review each word and rate how well you remembered it.'}</p>
        {!authenticated ? <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"><div className="mb-3 text-4xl">🔐</div><h2 className="text-xl font-bold">{isDari ? 'مرور واژگان به حساب کاربری نیاز دارد' : 'Sign in to review your saved words'}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{isDari ? 'واژه‌های درس‌های تکمیل‌شده و برنامه‌ی مرور در حساب شما ذخیره می‌شوند.' : 'Words from completed lessons and their review schedule are saved to your account.'}</p><Link href="/login" className="mt-5 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800">{isDari ? 'ورود یا ثبت‌نام' : 'Sign in or create an account'}</Link></section>
          : hasError ? <section role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800">{isDari ? 'بارگذاری برنامه‌ی مرور انجام نشد. دوباره تلاش کنید.' : 'Could not load the review schedule. Please try again.'}</section>
            : words.length ? <FlashcardDeck initialWords={words} />
              : <section className="rounded-3xl border border-blue-200 bg-white p-8 text-center shadow-sm"><div className="mb-3 text-4xl">🏆</div><h2 className="text-xl font-bold">{isDari ? 'فعلاً واژه‌ای برای مرور نداری' : 'You are all caught up'}</h2><p className="mt-2 text-sm text-slate-500">{futureCount > 0 ? (isDari ? `${futureCount} واژه در روزهای آینده موعد مرور دارند.` : `${futureCount} ${futureCount === 1 ? 'word is' : 'words are'} scheduled for later.`) : (isDari ? 'پس از تکمیل درس‌ها، واژه‌ها به صف مرور اضافه می‌شوند.' : 'Words enter your review queue when you complete lessons.')}</p><Link href={authenticated ? '/dashboard' : '/'} className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">{isDari ? (authenticated ? 'رفتن به داشبورد' : 'رفتن به صفحهٔ اصلی') : (authenticated ? 'Go to dashboard' : 'Back to home')}</Link></section>}
      </div>
    </main>
  );
}
