import type { PersianSpeakerInsightCopy } from '@/lib/persian-speaker-insights';

export default function PersianSpeakerInsight({ insight, lang }: { insight: PersianSpeakerInsightCopy; lang: 'prs' | 'en' }) {
  const copy = insight[lang];
  return (
    <aside dir={lang === 'prs' ? 'rtl' : 'ltr'} className="mt-5 rounded-2xl border border-[#b9ded8] bg-[#eaf6f3] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-[#087e80]">✦</span>
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#176d6b]">{lang === 'prs' ? 'نکتهٔ ویژهٔ فارسی‌زبانان' : 'PERSIAN-SPEAKER INSIGHT'}</p>
          <h3 className="mt-1 font-black text-slate-950">{copy.title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-700">{copy.body}</p>
          {copy.example && <p dir={lang === 'prs' ? 'rtl' : 'ltr'} className={`mt-3 rounded-xl border border-white bg-white/80 px-3 py-2 text-sm font-semibold leading-6 text-slate-800 ${lang === 'prs' ? 'text-right' : 'text-left'}`}>{copy.example}</p>}
        </div>
      </div>
    </aside>
  );
}
