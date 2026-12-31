'use client';

import { useState } from 'react';
import SpeakButton from '@/components/SpeakButton';
import { useLanguage } from '@/components/LanguageProvider';
import { realLifeScenarios } from '@/lib/real-life-scenarios';

export default function RealLifeScenarioPreview() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [activeId, setActiveId] = useState(realLifeScenarios[0].id);
  const scenario = realLifeScenarios.find((item) => item.id === activeId) ?? realLifeScenarios[0];

  return (
    <section aria-labelledby="real-life-title" className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">
      <div className="bg-[#123c60] p-5 text-white sm:p-7">
        <p className="text-xs font-extrabold uppercase tracking-wide text-teal-200">{isDari ? 'ترکی برای زندگی روزمره' : 'TURKISH FOR REAL LIFE'}</p>
        <h2 id="real-life-title" className="mt-1 text-2xl font-black">{isDari ? 'گفت‌وگوهایی که به کار می‌آیند' : 'Dialogues you can use'}</h2>
        <p className="mt-2 text-sm leading-6 text-blue-100">{isDari ? 'از کارهای اداری تا دانشگاه و محل کار؛ با موقعیت‌های واقعی تمرین کنید.' : 'Practise with situations from appointments and shopping to university and work.'}</p>
      </div>
      <div className="p-4 sm:p-6">
        <div role="group" aria-label={isDari ? 'موقعیت‌ها' : 'Scenarios'} className="flex gap-2 overflow-x-auto pb-2">
          {realLifeScenarios.map((item) => <button key={item.id} type="button" aria-pressed={activeId === item.id} onClick={() => setActiveId(item.id)} className={`min-h-11 shrink-0 rounded-xl border px-3 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:text-sm ${activeId === item.id ? 'border-[#087e80] bg-[#eaf6f3] text-[#145f5e]' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'}`}>
            {isDari ? item.titlePrs : item.titleEn}<span dir="ltr" className="ms-1.5 text-[10px] opacity-70">{item.level}</span>
          </button>)}
        </div>
        <div className="mt-3 rounded-2xl border border-slate-200 bg-[#f7f9fc] p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 dir="ltr" className="text-xs font-extrabold uppercase tracking-wide text-[#087e80]">{scenario.placeTr}</h3><span dir="ltr" className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#123c60]">{scenario.level}</span></div>
          <div className="space-y-2">{scenario.lines.map((line, index) => <article key={`${scenario.id}-${index}`} className="flex items-start gap-2 rounded-xl border border-white bg-white p-3">
            <span dir="ltr" aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eaf6f3] text-xs font-black text-[#176d6b]">{index + 1}</span>
            <div className="min-w-0 flex-1"><p dir="ltr" className="text-left text-sm font-bold leading-6 text-slate-900">{line.tr}</p><p dir={isDari ? 'rtl' : 'ltr'} className={`mt-1 text-sm leading-6 text-slate-600 ${isDari ? 'text-right' : 'text-left'}`}>{isDari ? line.prs : line.en}</p></div>
            <SpeakButton text={line.tr} />
          </article>)}</div>
        </div>
      </div>
    </section>
  );
}
