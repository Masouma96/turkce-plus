'use client';

import { useState } from 'react';
import Link from 'next/link';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import PersianSpeakerInsight from '@/components/PersianSpeakerInsight';
import RealLifeScenarioPreview from '@/components/RealLifeScenarioPreview';
import { homepagePersianSpeakerInsight } from '@/lib/persian-speaker-insights';
import type { SkillDiagnosis } from '@/lib/skill-diagnosis';
import type { LearningLevel } from '@/lib/learning-level';

type Language = 'prs' | 'en';

interface Props {
  lang: Language;
  level: LearningLevel;
  isAuthenticated: boolean;
  continuationHref: string;
  skills: Array<{ id: string; title: string; description: string; href: string }>;
  skillDiagnosis: SkillDiagnosis | null;
  dataUnavailable: boolean;
}

const levelSamples: Record<LearningLevel, { word: string; meaningPrs: string; meaningEn: string; formal: string; spoken: string; prompt: string; reply: string }> = {
  A1: { word: 'Merhaba', meaningPrs: 'سلام', meaningEn: 'Hello', formal: 'Ne yapıyorsun?', spoken: 'Napıyorsun?', prompt: 'Bugün nasılsın?', reply: 'İyiyim, teşekkürler.', },
  A2: { word: 'Deneyim', meaningPrs: 'تجربه', meaningEn: 'Experience', formal: 'Geçen hafta nereye gittin?', spoken: 'Geçen hafta nereye gittin?', prompt: 'Tatilin nasıldı?', reply: 'Çok güzeldi; denize girdik.', },
  B1: { word: 'Görüş', meaningPrs: 'دیدگاه', meaningEn: 'Viewpoint', formal: 'Bu konuda ne düşünüyorsun?', spoken: 'Bu konuda ne düşünüyorsun?', prompt: 'Sence neden önemli?', reply: 'Çünkü günlük hayatı etkiliyor.', },
  B2: { word: 'Gerekçe', meaningPrs: 'دلیل و توجیه', meaningEn: 'Rationale', formal: 'Bu görüşü hangi gerekçeyle savunuyorsunuz?', spoken: 'Bu görüşü hangi gerekçeyle savunuyorsunuz?', prompt: 'Bu yaklaşımın avantajı nedir?', reply: 'Daha tutarlı sonuçlar sağlayabilir.', },
  C1: { word: 'Çıkarım', meaningPrs: 'استنباط', meaningEn: 'Inference', formal: 'Bu bulgulardan hangi çıkarıma ulaşabiliriz?', spoken: 'Bu bulgulardan hangi çıkarıma ulaşabiliriz?', prompt: 'Yazar burada neyi ima ediyor?', reply: 'Sonucun koşullara bağlı olduğunu ima ediyor.', },
  C2: { word: 'İnce nüans', meaningPrs: 'تفاوت ظریف', meaningEn: 'Subtle nuance', formal: 'İki ifade arasındaki ince nüans nasıl yorumlanmalı?', spoken: 'İki ifade arasındaki ince nüans nasıl yorumlanmalı?', prompt: 'Bu ifade hangi çağrışımı taşıyor?', reply: 'Bağlama göre hafif bir mesafe ima ediyor.', },
};

const faqs = [
  { q: { prs: 'از کجا شروع کنم؟', en: 'Where should I start?' }, a: { prs: 'سطحی را انتخاب کنید و از درس پیشنهادی همان مسیر شروع کنید. اگر مطمئن نیستید، ارزیابی سطح را انجام دهید.', en: 'Choose a level and start with its recommended lesson. If you are unsure, take the level check.' } },
  { q: { prs: 'آیا می‌توانم بدون حساب تمرین کنم؟', en: 'Can I practise without an account?' }, a: { prs: 'بله. پیشرفت مهمان روی همین دستگاه ذخیره می‌شود و هنگام ساخت حساب قابل همگام‌سازی است.', en: 'Yes. Guest progress is saved on this device and can be synced when you create an account.' } },
  { q: { prs: 'با تغییر سطح، پیشرفت قبلی پاک می‌شود؟', en: 'Will changing levels erase my progress?' }, a: { prs: 'خیر. انتخاب سطح مسیر فعال را عوض می‌کند و پیشرفت ثبت‌شدهٔ درس‌های قبلی حفظ می‌شود.', en: 'No. Changing your selected level changes the active path; recorded lesson progress is preserved.' } },
  { q: { prs: 'آیا آزمون آزمایشی TÖMER یا YDS در دسترس است؟', en: 'Are TÖMER or YDS mock tests available?' }, a: { prs: 'یک ارزیابی تمرینی ۱۵ پرسشی از A1 تا C1 با توضیح پاسخ‌ها در دسترس است. این آزمون رسمی یا گواهی TÖMER/YDS نیست.', en: 'A 15-question practice estimate from A1 to C1 with answer explanations is available. It is not an official TÖMER/YDS exam or certificate.' } },
  { q: { prs: 'آموزش به چه زبان‌هایی ارائه می‌شود؟', en: 'Which interface languages are supported?' }, a: { prs: 'رابط کاربری از دری/فارسی و انگلیسی پشتیبانی می‌کند و مثال‌های ترکی با جهت نوشتار چپ‌به‌راست نمایش داده می‌شوند.', en: 'The interface supports Dari/Persian and English. Turkish examples are displayed left to right.' } },
];

export default function HomepageExperience({ lang, level, skills, isAuthenticated, continuationHref, skillDiagnosis, dataUnavailable }: Props) {
  const [showSpoken, setShowSpoken] = useState(false);
  const copy = levelSamples[level];
  const isRtl = lang === 'prs';
  const accountHref = isAuthenticated ? continuationHref : '/login';

  return <div className="space-y-12 sm:space-y-14">
    <section id="quick-preview" aria-labelledby="preview-title" className="space-y-5">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-blue-800">{isRtl ? 'نمونهٔ کوتاه · ' : 'QUICK PREVIEW · '}{level}</p>
        <h2 id="preview-title" className="mt-2 text-2xl font-black leading-tight text-slate-950 sm:text-3xl">{isRtl ? 'ترکی را همین‌جا، کوتاه تمرین کنید' : 'Try a little Turkish right here'}</h2>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-700">{isRtl ? 'سه نمونهٔ کوتاه و متناسب با سطح؛ تمرین چندمرحله‌ای در صفحهٔ درس ادامه پیدا می‌کند.' : 'Three compact samples for this level. Continue multi-step practice in the lesson player.'}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <article className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F4C81]">{isRtl ? 'واژگان' : 'VOCABULARY'}</p>
          <h3 className="mt-2 text-lg font-extrabold text-slate-950">{isRtl ? 'یک واژهٔ کاربردی' : 'One useful word'}</h3>
          <p dir="ltr" className="mt-4 text-left text-2xl font-black text-slate-950">{copy.word}</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">{isRtl ? copy.meaningPrs : copy.meaningEn}</p>
        </article>
        <article className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F4C81]">SOKAK DİLİ</p>
          <h3 className="mt-2 text-lg font-extrabold text-slate-950">{isRtl ? 'رسمی و گفتاری' : 'Formal and spoken Turkish'}</h3>
          <p dir="ltr" className="mt-4 min-h-12 text-left text-base font-bold leading-6 text-slate-950">{showSpoken ? copy.spoken : copy.formal}</p>
          <button type="button" aria-pressed={showSpoken} onClick={() => setShowSpoken((value) => !value)} className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-indigo-300 bg-white px-3 py-2 text-sm font-bold text-indigo-950 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200">
            {showSpoken ? (isRtl ? 'نمایش رسمی' : 'Show formal') : (isRtl ? 'نمایش گفتاری' : 'Show spoken')}
          </button>
        </article>
        <article className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F4C81]">{isRtl ? 'گفت‌وگوی نمونه' : 'DIALOGUE SAMPLE'}</p>
          <h3 className="mt-2 text-lg font-extrabold text-slate-950">{isRtl ? 'دو نوبت مکالمه' : 'Two turns'}</h3>
          <div className="mt-3 space-y-2">
            <p dir="ltr" className="rounded-xl bg-white/90 px-3 py-2 text-left text-sm font-bold text-slate-950">{copy.prompt}</p>
            <p dir="ltr" className="rounded-xl bg-white/90 px-3 py-2 text-left text-sm font-bold text-slate-950">{copy.reply}</p>
          </div>
          <Link href={continuationHref} className="mt-3 inline-flex min-h-11 items-center font-bold text-emerald-950 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200">{isRtl ? 'ادامه در درس' : 'Continue in a lesson'} <span className="ms-2" aria-hidden="true">{isRtl ? '←' : '→'}</span></Link>
        </article>
      </div>
    </section>

    <section aria-labelledby="smart-focus-title" className="rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50 p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F4C81]">{isRtl ? 'بر پایهٔ تمرین‌های ثبت‌شده' : 'BASED ON RECORDED PRACTICE'}</p>
          <h2 id="smart-focus-title" className="mt-1 text-xl font-black text-slate-950">{isRtl ? 'پیشنهاد تمرین هوشمند' : 'Your smart practice focus'}</h2>
          {skillDiagnosis ? <p className="mt-2 text-sm leading-6 text-slate-700">{isRtl
            ? `${skillDiagnosis.repeatAttempts} تلاش دوباره از ${skillDiagnosis.attempts} تلاش در ${skillDiagnosis.dimension === 'grammar' ? 'پسوندها و دستور' : skillDiagnosis.dimension === 'vocabulary' ? 'معنا و واژگان' : 'ساخت جمله'} ثبت شده است. این درس را برای تمرین بیشتر باز کنید.${skillDiagnosis.strength ? ` باثبات‌ترین بخش تمرین شما تا حالا ${skillDiagnosis.strength === 'grammar' ? 'دستور' : skillDiagnosis.strength === 'vocabulary' ? 'واژگان' : 'ساخت جمله'} بوده است.` : ''}`
            : `${skillDiagnosis.repeatAttempts} repeat tries across ${skillDiagnosis.attempts} attempts in ${skillDiagnosis.dimension === 'grammar' ? 'suffixes and grammar' : skillDiagnosis.dimension === 'vocabulary' ? 'vocabulary and meaning' : 'sentence building'}. Revisit this lesson for focused practice.`}{skillDiagnosis.strength ? ` ${isRtl ? 'باثبات‌ترین مهارت ثبت‌شدهٔ شما' : 'Your most consistent area so far'}: ${isRtl ? skillDiagnosis.strength === 'grammar' ? 'دستور' : skillDiagnosis.strength === 'vocabulary' ? 'واژگان' : 'ساخت جمله' : skillDiagnosis.strength === 'grammar' ? 'suffixes and grammar' : skillDiagnosis.strength === 'vocabulary' ? 'vocabulary and meaning' : 'sentence building'}.` : ''}</p>
            : <p className="mt-2 text-sm leading-6 text-slate-700">{dataUnavailable
              ? (isRtl ? 'اطلاعات تمرین فعلاً بارگیری نشد. کمی بعد دوباره امتحان کنید.' : 'Practice data is unavailable right now. Please try again soon.')
              : (isRtl ? 'برای بازشدن پیشنهادهای شخصی، نخستین درس یا یک تمرین کوتاه را کامل کنید. هنوز آماری برای نتیجه‌گیری نداریم.' : 'Complete your first lesson or quick exercise to unlock personal insights. There is no performance data to assess yet.')}</p>}
        </div>
        <Link href={skillDiagnosis ? `/lesson/${skillDiagnosis.lessonId}` : continuationHref} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#0F4C81] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0b3b64] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
          {skillDiagnosis ? (isRtl ? 'تمرین این درس' : 'Practice this lesson') : (isRtl ? 'شروع یک درس' : 'Start a lesson')}
          <span className="ms-2" aria-hidden="true">{isRtl ? '←' : '→'}</span>
        </Link>
      </div>
    </section>

    <RealLifeScenarioPreview />
    <PersianSpeakerInsight insight={homepagePersianSpeakerInsight} lang={isRtl ? 'prs' : 'en'} />

    <section aria-labelledby="features-title" className="space-y-5">
      <div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0F4C81]">LANGUAGE SKILLS · PRACTICE TOOLS</p><h2 id="features-title" className="mt-2 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">{isRtl ? 'مهارت‌ها و ابزارهای تمرین' : 'Skills and tools, in one place'}</h2><p className="mt-2 text-base leading-7 text-slate-700">{isRtl ? 'یک مجموعهٔ فشرده برای تمرین کامل ترکی.' : 'A compact kit for building complete Turkish.'}</p></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {skills.map((skill) => <Link key={skill.id} href={skill.href} className="group min-h-36 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-sky-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200"><span className="inline-flex rounded-full bg-sky-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0F4C81]">CEFR · {level}</span><h3 className="mt-3 font-extrabold text-slate-950 group-hover:text-[#0F4C81]">{skill.title}</h3><p className="mt-2 text-sm leading-5 text-slate-600">{skill.description}</p></Link>)}
        <Link href="/alphabet" className="group rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-sky-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200"><span className="inline-flex rounded-full bg-sky-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0F4C81]">SOUNDS</span><h3 className="mt-3 font-extrabold text-slate-950">{isRtl ? 'الفبا و تلفظ ترکی' : 'Turkish alphabet'}</h3><div dir="ltr" className="mt-3 flex flex-wrap gap-1.5">{['ı', 'İ', 'ğ', 'ş', 'ç', 'ö', 'ü'].map((letter) => <span key={letter} className="flex h-8 min-w-8 items-center justify-center rounded-md border border-stone-200 bg-[#F9FAFB] px-1.5 text-xs font-black text-[#0F4C81]">{letter}</span>)}</div></Link>
        <Link href="/review" className="group rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-sky-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200"><span className="inline-flex rounded-full bg-sky-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0F4C81]">SRS REVIEW</span><h3 className="mt-3 font-extrabold text-slate-950">{isRtl ? 'مرور هوشمند واژگان' : 'Smart vocabulary review'}</h3><div dir="ltr" className="mt-3 flex gap-1.5">{['10m', '4d', '9d'].map((interval) => <span key={interval} className="rounded-md border border-stone-200 bg-[#F9FAFB] px-2 py-1.5 text-[11px] font-extrabold text-slate-700">{interval}</span>)}</div></Link>
        <Link href="/game" className="group rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-sky-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 lg:col-span-2"><span className="inline-flex rounded-full bg-rose-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#E05A47]">SOKAK DİLİ</span><h3 className="mt-3 font-extrabold text-slate-950">{isRtl ? 'ترکی روزمره و گفتاری' : 'Everyday and spoken Turkish'}</h3><div dir="ltr" className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-md border border-stone-200 bg-[#F9FAFB] px-2.5 py-1.5 text-xs font-bold text-slate-700">Ne yapıyorsun?</span><span className="text-[#E05A47]">→</span><span className="rounded-md bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-[#9f3e31]">Napıyosun?</span></div></Link>
      </div>
    </section>
    <section aria-labelledby="exam-faq-title" className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
      <div className="grid divide-y divide-stone-200 md:grid-cols-[1.1fr_.9fr] md:divide-x md:divide-y-0">
        <div className="p-6 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0F4C81]">TÖMER · YDS READINESS</p><h2 id="exam-faq-title" className="mt-2 text-2xl font-black leading-tight text-slate-950 sm:text-3xl">{isRtl ? 'آماده‌سازی برای آزمون ترکی' : 'Build toward Turkish exams'}</h2><p className="mt-2 text-sm leading-6 text-slate-700">{isRtl ? 'ارزیابی تمرینی ۱۵ پرسشی از A1 تا C1، با توضیح پاسخ‌ها و برآورد سطح. این آزمون رسمی یا گواهی TÖMER/YDS نیست.' : 'A 15-question practice estimate from A1 to C1, with answer explanations. It is not an official TÖMER/YDS exam or certificate.'}</p><span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900"><span className="h-2 w-2 rounded-full bg-emerald-600"/> {isRtl ? 'آزمون آزمایشی رایگان فعال است' : 'Free mock test available'}</span><Link href="/exam" className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#0b3b64] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:w-auto">{isRtl ? 'شروع آزمون آزمایشی' : 'Start Free Mock Test'} <span className="ms-2" aria-hidden="true">{isRtl ? '←' : '→'}</span></Link></div>
        <div className="flex flex-col justify-center gap-4 bg-[#F9FAFB] p-6 sm:p-8"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-slate-500">INTERFACE LANGUAGE</p><h3 className="mt-2 text-xl font-black text-slate-950">{isRtl ? 'به زبان آشنای خود بیاموزید' : 'Learn in a language you know'}</h3><p className="mt-1 text-sm leading-6 text-slate-700">{isRtl ? 'دری / فارسی و انگلیسی را جابه‌جا کنید؛ جهت نمونه‌های ترکی ثابت می‌ماند.' : 'Switch between Dari/Persian and English. Turkish examples keep their own direction.'}</p></div><div className="flex flex-wrap items-center gap-3"><LanguageSwitcher/><span className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-slate-600">{isRtl ? 'پیش‌نمایش LTR:' : 'LTR preview:'} <span>{isRtl ? 'سلام · ' : 'Hello · '}</span><span dir="ltr">Merhaba</span></span></div></div>
      </div>
    </section>
    <section aria-labelledby="faq-title" className="mx-auto w-full max-w-3xl space-y-4">
      <div><h2 id="faq-title" className="text-2xl font-black leading-tight text-slate-950 sm:text-3xl">{isRtl ? 'پرسش‌های رایج' : 'Frequently asked questions'}</h2></div>
      <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white px-4 sm:px-6">
        {faqs.map((item) => <details key={item.q.en} className="group py-1">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-start text-base font-bold text-slate-950 outline-none marker:content-none focus-visible:ring-4 focus-visible:ring-blue-200"><span>{item.q[lang]}</span><span aria-hidden="true" className="text-xl text-blue-800 group-open:rotate-45">+</span></summary>
          <p className="pb-4 text-sm leading-7 text-slate-800">{item.a[lang]}</p>
        </details>)}
      </div>
    </section>

    <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white px-6 py-9 shadow-sm sm:px-10 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: 'linear-gradient(45deg, transparent 48%, #dbeafe 49%, #dbeafe 51%, transparent 52%)', backgroundSize: '28px 28px', maskImage: 'linear-gradient(to left, black, transparent 55%)' }} />
      <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0F4C81]">{isRtl ? 'پنج دقیقه در روز' : 'FIVE MINUTES A DAY'}</p><h2 className="mt-2 text-3xl font-black leading-tight text-slate-950 sm:text-4xl">{isRtl ? 'ترکی را هر روز کمی بیشتر یاد بگیرید' : 'Make Turkish part of your day.'}</h2><p className="mt-2 text-base leading-7 text-slate-700">{isRtl ? 'با یک درس کوتاه شروع کنید و قدم بعدی را در مسیر خود ببینید.' : 'Start with a short lesson and see your next step in the learning path.'}</p></div><Link href={accountHref} className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-[#0F4C81] px-6 py-3 text-base font-black text-white transition hover:bg-[#0b3b64] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 md:w-auto">{isAuthenticated ? (isRtl ? 'ادامهٔ یادگیری' : 'Continue learning') : (isRtl ? 'رایگان شروع کنید' : 'Start free')} <span className="ms-2" aria-hidden="true">{isRtl ? '←' : '→'}</span></Link></div>
    </section>
    <footer className="rounded-3xl border border-blue-100 bg-[#e8f0f8] p-6 sm:p-8"><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"><div><p dir="ltr" className="text-lg font-black text-slate-950">Türkçe Plus</p><p className="mt-2 max-w-xs text-sm leading-6 text-slate-600">{isRtl ? 'ترکی را قدم‌به‌قدم بیاموزید.' : 'Learn Turkish, step by step.'}</p></div><div><h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{isRtl ? 'سطح‌ها' : 'Levels'}</h2><div className="mt-3 grid grid-cols-3 gap-2">{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((item) => <Link key={item} href={`/learning-path/${item}`} className="rounded-md border border-stone-200 px-2 py-1 text-xs font-bold text-[#0F4C81] hover:border-sky-500">{item}</Link>)}</div></div><div><h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{isRtl ? 'تمرین' : 'Practice tools'}</h2><div className="mt-3 flex flex-col items-start gap-2 text-sm font-semibold text-slate-700"><Link href="/alphabet">{isRtl ? 'الفبای ترکی' : 'Turkish alphabet'}</Link><Link href="/review">{isRtl ? 'مرور واژگان' : 'Vocabulary review'}</Link><Link href="/game">{isRtl ? 'بازی پسوندها' : 'Suffix game'}</Link></div></div><div><h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{isRtl ? 'زبان‌ها و درباره' : 'Languages & about'}</h2><p className="mt-3 text-sm text-slate-700">دری / فارسی · English</p><Link href="/learning-paths" className="mt-2 inline-block text-sm font-semibold text-[#0F4C81]">{isRtl ? 'دربارهٔ مسیرها' : 'About our paths'}</Link></div></div><p className="mt-8 border-t border-stone-200 pt-4 text-xs text-slate-500">© Türkçe Plus</p></footer>
  </div>;
}
