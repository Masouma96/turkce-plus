'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const challenges = [
  { level: 'A1', root: 'kitap', meaningPrs: 'کتاب‌ها', meaningEn: 'books', taskPrs: 'جمع بساز', taskEn: 'make it plural', suffix: 'lar', wrong: 'ler', group: 'back' },
  { level: 'A2', root: 'okul', meaningPrs: 'در مکتب', meaningEn: 'at school', taskPrs: 'مکان را نشان بده', taskEn: 'show location', suffix: 'da', wrong: 'de', group: 'back' },
  { level: 'B1', root: 'şehir', meaningPrs: 'شهرها', meaningEn: 'cities', taskPrs: 'جمع بساز', taskEn: 'make it plural', suffix: 'ler', wrong: 'lar', group: 'front' },
  { level: 'B2', root: 'yol', meaningPrs: 'از راه', meaningEn: 'from the road', taskPrs: 'مبدأ را نشان بده', taskEn: 'show the source', suffix: 'dan', wrong: 'den', group: 'back' },
  { level: 'C1', root: 'düşünce', meaningPrs: 'در مورد اندیشه', meaningEn: 'about the idea', taskPrs: 'مکان/موضوع را نشان بده', taskEn: 'show location/topic', suffix: 'de', wrong: 'da', group: 'front' },
  { level: 'C2', root: 'ev', meaningPrs: 'از خانه‌های ما', meaningEn: 'from our homes', taskPrs: 'پسوندها را زنجیره کن', taskEn: 'chain the suffixes', suffix: 'lerimizden', wrong: 'larımızdan', group: 'front' },
] as const;

export default function SuffixBuilderGame() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [playing, setPlaying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedSuffix, setSelectedSuffix] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const current = challenges[index % challenges.length];
  const builtWord = `${current.root}${selectedSuffix ?? '…'}`;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setSecondsLeft((time) => {
      if (time <= 1) {
        window.clearInterval(timer);
        setPlaying(false);
        return 0;
      }
      return time - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  function start() {
    setIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedSuffix(null);
    setFeedback(null);
    setSecondsLeft(30);
    setPlaying(true);
  }

  function choose(suffix: string) {
    if (!playing || feedback) return;
    setSelectedSuffix(suffix);
    const correct = suffix === current.suffix;
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) {
      setScore((value) => value + 1);
      setStreak((value) => value + 1);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(`${current.root}${current.suffix}`);
        utterance.lang = 'tr-TR';
        utterance.rate = 0.85;
        window.speechSynthesis.speak(utterance);
      }
    } else setStreak(0);
    window.setTimeout(() => {
      setIndex((value) => value + 1);
      setSelectedSuffix(null);
      setFeedback(null);
    }, 650);
  }

  return (
    <section dir={isDari ? 'rtl' : 'ltr'} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-[#123c60] to-[#087e80] p-5 text-white sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-wide text-teal-100">EK USTASI · A1–C2</p><h3 className="mt-1 text-2xl font-black">{isDari ? 'استاد پسوندها' : 'Build it, suffix by suffix'}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-blue-50">{isDari ? 'ریشه را بخوان، پسوند هماهنگ را پیدا کن و واژه را کامل بساز.' : 'Read the root, choose the matching ending, and build the word.'}</p></div><div className="flex gap-2 text-center"><div className="rounded-xl bg-white/10 px-3 py-2"><p className="text-[10px] font-bold text-blue-100">{isDari ? 'زمان' : 'TIME'}</p><p className="text-xl font-black tabular-nums">{secondsLeft}s</p></div><div className="rounded-xl bg-white/10 px-3 py-2"><p className="text-[10px] font-bold text-blue-100">{isDari ? 'امتیاز' : 'SCORE'}</p><p className="text-xl font-black tabular-nums">{score}</p></div></div></div>
      </div>
      <div className="p-5 sm:p-7">
        {!playing ? <div className="text-center">
          {secondsLeft === 0 ? <><p role="status" className="text-lg font-black">{isDari ? `امتیاز: ${score} · زنجیرهٔ آخر: ${streak}` : `Score: ${score} · Final streak: ${streak}`}</p><p className="mt-1 text-sm text-slate-600">{isDari ? 'واکهٔ پایانی، نوع پسوند را راهنمایی می‌کند.' : 'The final vowel guides the suffix form.'}</p></> : <p className="text-sm text-slate-600">{isDari ? 'از جمع ساده تا زنجیرهٔ چندپسوندی؛ هر پاسخ درست زنجیره را بیشتر می‌کند.' : 'From simple plurals to a multi-suffix chain. Keep a streak with each correct form.'}</p>}
          <button type="button" onClick={start} className="mt-4 min-h-11 rounded-xl bg-[#123c60] px-5 font-bold text-white hover:bg-[#0c2e4a]">{secondsLeft === 0 ? (isDari ? 'دور تازه' : 'Play again') : (isDari ? 'شروع · ۳۰ ثانیه' : 'Start · 30 seconds')}</button>
        </div> : <div aria-live="polite" className="mx-auto max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span dir="ltr" className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-[#123c60]">{current.level}</span><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">{isDari ? `زنجیره: ${streak}` : `Streak: ${streak}`}</span></div>
          <div className="rounded-2xl border border-slate-200 bg-[#f7f9fc] p-4 text-center sm:p-6"><p className="text-sm font-semibold text-slate-600">{isDari ? current.taskPrs : current.taskEn}</p><p dir="ltr" className="mt-1 text-sm font-bold text-slate-700">{isDari ? current.meaningPrs : current.meaningEn}</p><div dir="ltr" className="mt-4 flex flex-wrap items-center justify-center gap-2 text-4xl font-black sm:text-5xl"><span className="text-[#123c60]">{current.root}</span><span className={`rounded-xl px-2 py-1 transition-colors ${feedback === 'correct' ? 'bg-emerald-100 text-emerald-800' : feedback === 'wrong' ? 'bg-rose-100 text-rose-800' : current.group === 'back' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-900'}`}>{selectedSuffix ?? '…'}</span></div>{feedback && <p className={`mt-3 text-sm font-bold ${feedback === 'correct' ? 'text-emerald-700' : 'text-rose-700'}`}>{feedback === 'correct' ? (isDari ? 'درست است!' : 'That fits!') : (isDari ? `شکل درست: ${current.root}${current.suffix}` : `Correct form: ${current.root}${current.suffix}`)}</p>}</div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold"><span className="rounded-full bg-sky-50 px-3 py-2 text-sky-900">{isDari ? 'پسین · Kalın' : 'KALIN · BACK'} <span dir="ltr" className="ms-1">a · ı · o · u</span></span><span className="rounded-full bg-amber-50 px-3 py-2 text-amber-900">{isDari ? 'پیشین · İnce' : 'İNCE · FRONT'} <span dir="ltr" className="ms-1">e · i · ö · ü</span></span></div>
          <div className="mt-4 grid grid-cols-2 gap-3"><button type="button" disabled={Boolean(feedback)} onClick={() => choose(current.suffix)} className="min-h-12 rounded-xl border-2 border-[#087e80]/30 bg-[#eaf6f3] px-3 py-3 font-black text-[#145f5e] transition hover:border-[#087e80] disabled:opacity-70">-{current.suffix}</button><button type="button" disabled={Boolean(feedback)} onClick={() => choose(current.wrong)} className="min-h-12 rounded-xl border-2 border-amber-200 bg-amber-50 px-3 py-3 font-black text-amber-900 transition hover:border-amber-400 disabled:opacity-70">-{current.wrong}</button></div>
          <p className="mt-2 text-center text-xs text-slate-500">{isDari ? 'پسوند به ریشه می‌چسبد:' : 'The ending attaches to the root:'} <span dir="ltr" className="font-bold">{builtWord}</span></p>
        </div>}
      </div>
    </section>
  );
}
