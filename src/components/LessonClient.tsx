'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ExerciseRunner, { type LessonExercise } from '@/components/ExerciseRunner';
import SpeakButton from '@/components/SpeakButton';
import { useLanguage } from '@/components/LanguageProvider';
import type { ExerciseProgressSnapshot } from '@/lib/lesson-progress';

interface LessonClientProps {
  lesson: { id: string; level: string; order: number; titleFa: string; titlePrs?: string; titleTr: string };
  navigation: {
    pathHref: string;
    moduleHref: string;
    moduleTitleFa: string;
    moduleTitlePrs: string;
    moduleTitleEn: string;
    moduleTitleTr: string;
    lessonNumber: number;
    previousHref: string | null;
    nextHref: string | null;
  } | null;
  dialogues: Array<{ speaker?: string; trFormal: string; trSpoken?: string; fa: string; en?: string }>;
  grammar: { titleFa?: string; descriptionFa?: string; titleEn?: string; descriptionEn?: string } | null;
  exercises: LessonExercise[];
  authenticated: boolean;
  initialExerciseIndex: number;
  initialEarnedXp: number;
  initialProgress: ExerciseProgressSnapshot[];
  initialCompleted: boolean;
  focusSkill: 'LISTENING' | 'SPEAKING' | 'READING' | 'WRITING' | null;
}

const englishTitles: Record<string, string> = {
  'a1-01': 'Greetings and introductions',
  'a1-02': 'Where are you from? (Countries and nationalities)',
  'a1-03': 'Numbers and asking someone’s age',
  'a1-04': 'What is this? (Pointing to objects)',
  'a1-05': 'Where are you? (The locative suffix)',
  'a1-alphabet': 'Turkish alphabet and pronunciation',
};

export default function LessonClient({ lesson, navigation, dialogues, grammar, exercises, authenticated, initialExerciseIndex, initialEarnedXp, initialProgress, initialCompleted, focusSkill }: LessonClientProps) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const isTurkishTitle = !isDari || lesson.level !== 'A1';
  const title = isDari ? lesson.titlePrs || lesson.titleFa : englishTitles[lesson.id] || lesson.titleTr;
  const returnHref = '/learn';
  const returnLabel = isDari ? 'بازگشت به داشبورد یادگیری' : 'Back to learning dashboard';
  const [step, setStep] = useState<'learn' | 'grammar' | 'exercise' | 'speaking' | 'complete'>(focusSkill === 'READING' || focusSkill === 'WRITING' ? 'exercise' : 'learn');
  useEffect(() => {
    if (!focusSkill) return;
    const targetId = focusSkill === 'SPEAKING' || focusSkill === 'LISTENING' ? 'lesson-dialogue' : 'lesson-exercises';
    requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [focusSkill]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8" dir={isDari ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-2xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href={returnHref} className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-blue-400"><span aria-hidden="true">{isDari ? '→' : '←'}</span> {returnLabel}</Link>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-700" dir="ltr">{lesson.level}</span>
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-800" aria-label={isDari ? 'صفحهٔ اصلی Türkçe Plus' : 'Türkçe Plus home'}>
              <span dir="ltr" className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white">T+</span>
              <span dir="ltr">Türkçe Plus</span>
            </Link>
          </div>
        </header>
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label={isDari ? 'پیشرفت درس' : 'Lesson progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={({ learn: 20, grammar: 40, exercise: 70, speaking: 90, complete: 100 } as const)[step]}><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${({ learn: 20, grammar: 40, exercise: 70, speaking: 90, complete: 100 } as const)[step]}%` }} /></div>
        <h1 dir={isTurkishTitle ? 'ltr' : 'rtl'} className={`text-2xl font-bold text-slate-900 ${isTurkishTitle ? 'text-left' : 'text-right'}`}>{title}</h1>
        <div className="mb-6" />

        {step === 'learn' && <section id="lesson-dialogue" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{isDari ? '۱. شنیداری و مکالمه' : '1. Listening and dialogue'}</p>
          <h2 className="mt-2 text-xl font-black">{isDari ? 'قبل از تمرین، متن را بخوان و گوش بده' : 'Before practice, listen and read'}</h2>
          <div className="mt-5 space-y-3">{dialogues.map((line, index) => <article key={index} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="min-w-0 flex-1">{dialogues.length > 1 && <span className="mb-2 inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">{isDari ? `گویندهٔ ${line.speaker ?? index + 1}` : `Speaker ${line.speaker ?? index + 1}`}</span>}<p dir="ltr" className="text-left text-lg font-bold">{line.trFormal}</p>{line.trSpoken && line.trSpoken !== line.trFormal && <p dir="ltr" className="mt-1 text-left text-xs text-orange-700"><span dir={isDari ? 'rtl' : 'ltr'}>{isDari ? 'گفتاری:' : 'Spoken:'}</span> <span dir="ltr">{line.trSpoken}</span></p>}{(isDari || line.en) && <p dir={isDari ? 'rtl' : 'ltr'} className={`mt-3 border-t border-slate-200 pt-3 text-sm leading-6 text-slate-700 ${isDari ? 'text-right' : 'text-left'}`}>{isDari ? line.fa : line.en}</p>}</div><SpeakButton text={line.trFormal} /></article>)}</div>
          <button type="button" onClick={() => setStep('grammar')} className="mt-6 min-h-12 w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-black text-white hover:bg-blue-800">{isDari ? 'ادامه به نکتهٔ گرامری' : 'Continue to grammar'}</button>
        </section>}

        {step === 'grammar' && <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-800">{isDari ? '۲. نکتهٔ کوتاه گرامری' : '2. Grammar note'}</p>
          {grammar?.titleFa && <h2 className="mt-2 text-xl font-black">{isDari ? 'ساختار و زمان گذشته' : grammar.titleEn ?? 'Grammar'}</h2>}
          {lesson.id === 'b1-01' ? (
            <div className="mt-4 space-y-4 text-sm leading-7 text-amber-900">
              <p>{isDari ? 'برای بیان تجربیات قطعی در گذشته، از پسوندهای گویای زمان گذشته استفاده می‌کنیم:' : 'For completed past experiences, use the definite past-tense suffix:'}</p>
              <div dir={isDari ? 'rtl' : 'ltr'} className={`rounded-xl border border-amber-200 bg-white p-4 leading-7 text-slate-800 ${isDari ? 'text-right' : 'text-left'}`}>
                {isDari ? <>
                  <p><span dir="ltr"><strong>-dı / -di / -du / -dü</strong></span> — پس از واکه یا همخوان واک‌دار</p>
                  <p><span dir="ltr"><strong>-tı / -ti / -tu / -tü</strong></span> — پس از همخوان‌های بی‌واک: <span dir="ltr">f, s, t, k, ç, ş, h, p</span></p>
                </> : <>
                  <p><strong>-dı / -di / -du / -dü</strong> — after vowels or voiced consonants</p>
                  <p><strong>-tı / -ti / -tu / -tü</strong> — after unvoiced consonants: f, s, t, k, ç, ş, h, p</p>
                </>}
              </div>
              <p>{isDari ? 'مثال ساختن فعل «زندگی کردن»:' : 'Example: build “lived / lived in”:'}</p>
              <div dir="ltr" className="rounded-xl bg-slate-900 p-4 text-left text-lg font-bold text-white">
                <span>Yaşa</span><span className="text-blue-300"> + dı</span><span className="text-amber-300"> + m</span><span> = Yaşadım</span>
              </div>
              <p>{isDari ? 'معنی: من زندگی کردم. در این جمله «-dı» زمان گذشته و «-m» شناسهٔ اول شخص مفرد است.' : 'Meaning: “I lived.” Here, -dı marks the past and -m is the first-person singular ending.'}</p>
            </div>
          ) : (
            <>
              <p className="mt-4 text-sm leading-7 text-amber-900">{isDari ? 'دستور: یکی از کارهای انجام‌شده را به ترکی بگو؛ سپس پایان فعل را با زمان گذشته تطبیق بده.' : grammar?.descriptionEn ?? grammar?.descriptionFa}</p>
              {isDari && lesson.level === 'A1' && grammar?.descriptionFa && <p dir="rtl" className="mt-3 rounded-xl border border-amber-200 bg-white p-4 text-right text-sm leading-6 text-slate-700">{grammar.descriptionFa}</p>}
            </>
          )}
          <button type="button" onClick={() => setStep('exercise')} className="mt-6 min-h-12 w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-black text-white hover:bg-blue-800">{isDari ? 'شروع تمرین‌های تعاملی' : 'Start interactive practice'}</button>
        </section>}

        {step === 'exercise' && <section id="lesson-exercises" className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-blue-700">{isDari ? '۳. تمرین تعاملی' : '3. Interactive practice'}</p>
          <ExerciseRunner exercises={exercises} lessonId={lesson.id} authenticated={authenticated} initialExerciseIndex={initialExerciseIndex} initialEarnedXp={initialEarnedXp} initialProgress={initialProgress} initialCompleted={initialCompleted} onLessonComplete={() => setStep('speaking')} />
        </section>}

        {step === 'speaking' && <section className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{isDari ? '۴. چالش گفتاری' : '4. Speaking challenge'}</p>
          <h2 className="mt-2 text-xl font-black">{isDari ? 'یک تجربهٔ گذشته را به ترکی بگو' : 'Describe a past experience in Turkish'}</h2>
          <p dir="ltr" className="mt-4 rounded-2xl bg-slate-50 p-4 text-left text-lg font-bold">Geçen yıl … yaşadım.</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">{isDari ? 'ترکی را بلند بگو یا جملهٔ کوتاه بنویس؛ برای چک کردن پاسخ، نمونهٔ درست را مقایسه کن.' : 'Say or type a short Turkish sentence, then compare it with the model.'}</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => setStep('complete')} className="min-h-12 flex-1 rounded-xl bg-blue-700 px-5 py-3 text-sm font-black text-white hover:bg-blue-800">{isDari ? 'تکمیل چالش' : 'Complete challenge'}</button>
            <SpeakButton text="Geçen yıl Türkiye'de yaşadım." />
          </div>
        </section>}

        {step === 'complete' && <section className="rounded-3xl border border-blue-200 bg-blue-50 p-6 text-center shadow-sm">
          <p className="text-4xl">🎉</p>
          <h2 className="mt-3 text-xl font-black">{isDari ? 'درس تکمیل شد!' : 'Lesson complete!'}</h2>
          {navigation?.nextHref
            ? <Link href={navigation.nextHref} className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-800">{isDari ? 'درس بعدی ←' : 'Next lesson →'}</Link>
            : <Link href={returnHref} className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-800">{returnLabel}</Link>}
        </section>}
      </div>
    </main>
  );
}
