'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { queueVocabularyForReview } from '@/app/lesson/actions';
import { useLanguage } from '@/components/LanguageProvider';

export interface GameVocabulary {
  id: string;
  wordTr: string;
  meaningPrs: string;
  meaningEn: string;
  level: string;
}

const falseFriends = [
  { wordTr: 'hasta', meaningPrs: 'بیمار', meaningEn: 'ill / patient', contrastPrs: 'خسته = tired', contrastEn: 'Persian خسته means tired' },
  { wordTr: 'bekâr', meaningPrs: 'مجرد', meaningEn: 'single / unmarried', contrastPrs: 'بیکار = unemployed', contrastEn: 'Persian بیکار means unemployed' },
];

type Question = { id: string; word: string; answer: string; answerId?: string; options: Array<{ id: string; text: string }>; note?: string };

function shuffled<T,>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function VocabularyHuntGame({ vocabulary }: { vocabulary: GameVocabulary[] }) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const usableWords = useMemo(() => vocabulary.filter((item) => (isDari ? item.meaningPrs : item.meaningEn).trim()), [isDari, vocabulary]);
  const [playing, setPlaying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [missed, setMissed] = useState<GameVocabulary[]>([]);
  const [queued, setQueued] = useState<string[]>([]);
  const [queueErrors, setQueueErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setSecondsLeft((current) => {
      if (current <= 1) {
        window.clearInterval(timer);
        setPlaying(false);
        return 0;
      }
      return current - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  function makeQuestions() {
    const pool = shuffled(usableWords).slice(0, Math.min(24, usableWords.length));
    const made = pool.map((item, index) => {
      const correctText = isDari ? item.meaningPrs : item.meaningEn;
      const distractors = shuffled(usableWords.filter((candidate) => candidate.id !== item.id)).slice(0, 3);
      const options = shuffled([{ id: item.id, text: correctText }, ...distractors.map((candidate) => ({ id: candidate.id, text: isDari ? candidate.meaningPrs : candidate.meaningEn }))]);
      return { id: `${item.id}-${index}`, word: item.wordTr, answer: correctText, answerId: item.id, options };
    });
    const falseFriendQuestions = falseFriends.map((item, index) => {
      const correctText = isDari ? item.meaningPrs : item.meaningEn;
      const contrast = isDari ? item.contrastPrs : item.contrastEn;
      const relatedVocabulary = usableWords.find((candidate) => candidate.wordTr.toLocaleLowerCase('tr-TR') === item.wordTr.toLocaleLowerCase('tr-TR'));
      const distractors = isDari ? ['خسته', 'بیکار', 'مجرد', 'بیمار'] : ['tired', 'unemployed', 'married', 'healthy'];
      const options = shuffled([{ id: relatedVocabulary?.id ?? `false-${index}`, text: correctText }, ...shuffled(distractors.filter((value) => value !== correctText)).slice(0, 3).map((text) => ({ id: `d-${index}-${text}`, text }))]);
      return { id: `false-${index}`, word: item.wordTr, answer: correctText, answerId: relatedVocabulary?.id, options, note: contrast };
    });
    return shuffled([...made, ...falseFriendQuestions]);
  }

  function start() {
    setQuestions(makeQuestions());
    setQuestionIndex(0);
    setScore(0);
    setSecondsLeft(30);
    setMissed([]);
    setQueued([]);
    setQueueErrors({});
    setPlaying(true);
  }

  function answer(optionId: string) {
    const current = questions[questionIndex];
    if (!playing || !current) return;
    if (optionId === current.answerId || (current.id.startsWith('false-') && !current.answerId && optionId === current.id)) {
      setScore((value) => value + 1);
    } else if (current.answerId) {
      const item = vocabulary.find((candidate) => candidate.id === current.answerId);
      if (item) setMissed((previous) => previous.some((candidate) => candidate.id === item.id) ? previous : [...previous, item]);
    }
    if (questionIndex + 1 >= questions.length) {
      setPlaying(false);
      setSecondsLeft(0);
    }
    else setQuestionIndex((value) => value + 1);
  }

  async function queueWord(item: GameVocabulary) {
    setQueueErrors((previous) => ({ ...previous, [item.id]: '' }));
    const result = await queueVocabularyForReview(item.id);
    if (result.ok) setQueued((previous) => previous.includes(item.id) ? previous : [...previous, item.id]);
    else setQueueErrors((previous) => ({ ...previous, [item.id]: result.reason }));
  }

  const current = questions[questionIndex];

  return (
    <section dir={isDari ? 'rtl' : 'ltr'} className="overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-[#fff8e8] via-white to-[#eaf6f3] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-extrabold uppercase tracking-wide text-[#087e80]">KELİME AVI · {isDari ? 'شکار واژه' : 'WORD HUNT'}</p><h2 className="mt-1 text-2xl font-black text-slate-950">{isDari ? 'معنی را زود پیدا کن' : 'Find the meaning fast'}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-700">{isDari ? 'واژه‌های سطح‌بندی‌شده را جور کن و مراقب واژه‌های هم‌شکل ترکی و فارسی باش.' : 'Match level vocabulary quickly and watch for Turkish–Persian look-alikes.'}</p></div>
          <div className="flex gap-2 text-center"><div className="rounded-xl bg-white px-3 py-2 shadow-sm"><p className="text-[10px] font-bold text-slate-500">{isDari ? 'زمان' : 'TIME'}</p><p className="text-xl font-black tabular-nums text-[#123c60]">{secondsLeft}s</p></div><div className="rounded-xl bg-white px-3 py-2 shadow-sm"><p className="text-[10px] font-bold text-slate-500">{isDari ? 'امتیاز' : 'SCORE'}</p><p className="text-xl font-black tabular-nums text-[#123c60]">{score}</p></div></div>
        </div>
      </div>
      <div className="p-5 sm:p-7">
        {!playing && secondsLeft === 0 ? <div role="status" className="text-center">
          <p className="text-xl font-black">{isDari ? `امتیاز این دور: ${score}` : `Round score: ${score}`}</p>
          <p className="mt-1 text-sm text-slate-600">{isDari ? 'برای مرور هدفمند، واژه‌هایی را که اشتباه زدی به صف مرور بفرست.' : 'Send missed words to your review queue for focused practice.'}</p>
          {missed.length > 0 && <div className="mx-auto mt-4 max-w-xl space-y-2">{missed.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"><span dir="ltr" className="font-bold">{item.wordTr}</span><button type="button" disabled={queued.includes(item.id)} onClick={() => void queueWord(item)} className="min-h-10 rounded-lg bg-[#123c60] px-3 text-xs font-bold text-white disabled:bg-emerald-700">{queued.includes(item.id) ? (isDari ? 'در صف مرور' : 'Added to review') : (isDari ? 'افزودن به مرور' : 'Add to review')}</button>{queueErrors[item.id] === 'unauthenticated' && <Link href="/login" className="text-xs font-bold text-[#123c60] underline">{isDari ? 'برای ذخیره وارد شوید' : 'Sign in to save'}</Link>}</div>)}</div>}
          <button type="button" onClick={start} className="mt-5 min-h-11 rounded-xl bg-[#123c60] px-5 font-bold text-white">{isDari ? 'دور تازه' : 'Play another round'}</button>
        </div> : !playing ? <div className="py-3 text-center">
          <p className="text-sm text-slate-600">{isDari ? `${usableWords.length} واژهٔ موجود از مسیرهای منتشرشده` : `${usableWords.length} words from published learning paths`}</p>
          <div className="mx-auto mt-4 grid max-w-lg gap-2 sm:grid-cols-2">{falseFriends.map((item) => <div key={item.wordTr} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm"><span dir="ltr" className="font-black">{item.wordTr}</span><span className="mx-2 text-slate-400">·</span><span>{isDari ? item.meaningPrs : item.meaningEn}</span></div>)}</div>
          <button type="button" disabled={usableWords.length < 4} onClick={start} className="mt-5 min-h-12 rounded-xl bg-[#123c60] px-6 font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50">{isDari ? 'شروع شکار واژه · ۳۰ ثانیه' : 'Start word hunt · 30 seconds'}</button>
          {usableWords.length < 4 && <p className="mt-2 text-xs text-amber-800">{isDari ? 'برای ساخت بازی، دست‌کم چهار واژهٔ منتشرشده لازم است.' : 'At least four published words are needed to build a round.'}</p>}
        </div> : current ? <div aria-live="polite" className="text-center">
          <div className="mb-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-500"><span>{isDari ? `پرسش ${questionIndex + 1} از ${questions.length}` : `Question ${questionIndex + 1} of ${questions.length}`}</span>{current.note && <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-900">{current.note}</span>}</div>
          <p dir="ltr" className="mx-auto flex min-h-24 max-w-lg items-center justify-center rounded-2xl border border-blue-100 bg-[#f4f7fb] px-4 text-3xl font-black text-[#123c60]">{current.word}</p>
          <p className="mt-4 text-sm font-bold text-slate-700">{isDari ? 'معنی درست را انتخاب کن' : 'Choose the correct meaning'}</p>
          <div className="mx-auto mt-3 grid max-w-2xl gap-2 sm:grid-cols-2">{current.options.map((option) => <button key={option.id} type="button" onClick={() => answer(option.id)} className="min-h-12 rounded-xl border border-slate-200 bg-white px-3 py-3 text-start text-sm font-semibold text-slate-800 transition hover:border-[#087e80] hover:bg-[#eaf6f3] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">{option.text}</button>)}</div>
        </div> : null}
      </div>
    </section>
  );
}
