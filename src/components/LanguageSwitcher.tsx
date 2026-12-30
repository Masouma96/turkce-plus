'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';
import { setAppLanguage } from '@/app/actions/language';

export default function LanguageSwitcher() {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const [isPending, startTransition] = useTransition();

  function switchLanguage(nextLang: 'prs' | 'en') {
    if (nextLang === lang || isPending) return;
    const previousLang = lang;
    setLang(nextLang);
    startTransition(async () => {
      try {
        await setAppLanguage(nextLang);
        router.refresh();
      } catch {
        setLang(previousLang);
      }
    });
  }

  return (
    <div dir="ltr" className={`flex items-center rounded-xl bg-stone-200/80 p-1 text-xs font-bold ${isPending ? 'pointer-events-none opacity-70' : ''}`}>
      <button type="button" aria-pressed={lang === 'prs'} onClick={() => switchLanguage('prs')} className={`rounded-lg px-3 py-1.5 transition ${lang === 'prs' ? 'bg-blue-600 text-white shadow-sm' : 'text-stone-600 hover:text-slate-900'}`}>دری</button>
      <button type="button" aria-pressed={lang === 'en'} onClick={() => switchLanguage('en')} className={`rounded-lg px-3 py-1.5 transition ${lang === 'en' ? 'bg-blue-600 text-white shadow-sm' : 'text-stone-600 hover:text-slate-900'}`}>EN</button>
    </div>
  );
}
