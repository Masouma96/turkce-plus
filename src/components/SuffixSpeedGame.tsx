'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const rounds = [
  { word: 'kitap', color: 'blue' }, { word: 'ev', color: 'orange' },
  { word: 'okul', color: 'blue' }, { word: 'göz', color: 'orange' },
  { word: 'araba', color: 'blue' }, { word: 'şehir', color: 'orange' },
  { word: 'çocuk', color: 'blue' }, { word: 'üzüm', color: 'orange' },
  { word: 'masa', color: 'blue' }, { word: 'köprü', color: 'orange' },
  { word: 'kapı', color: 'blue' }, { word: 'çiçek', color: 'orange' },
  { word: 'bulut', color: 'blue' }, { word: 'gün', color: 'orange' },
  { word: 'orman', color: 'blue' }, { word: 'kalem', color: 'orange' },
];

type Color = 'blue' | 'orange';

function subscribeBestScore(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('tp-suffix-best', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('tp-suffix-best', callback);
  };
}

function getBestScore() {
  const saved = Number(window.localStorage.getItem('suffix-speed-best') ?? 0);
  return Number.isFinite(saved) && saved > 0 ? saved : 0;
}

function getServerBestScore() {
  return 0;
}

export default function SuffixSpeedGame() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const best = useSyncExternalStore(subscribeBestScore, getBestScore, getServerBestScore);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTimeLeft((time) => {
        if (time <= 1) {
          window.clearInterval(timer);
          setPlaying(false);
          return 0;
        }
        return time - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = rounds[round % rounds.length];

  function startGame() {
    setScore(0);
    setRound(0);
    setTimeLeft(30);
    setFeedback(null);
    setPlaying(true);
  }

  function answer(color: Color) {
    if (!playing) return;
    const correct = color === current.color;
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) {
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore > best) {
        window.localStorage.setItem('suffix-speed-best', String(nextScore));
        window.dispatchEvent(new Event('tp-suffix-best'));
      }
    }
    setRound((value) => value + 1);
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm" dir={isDari ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-l from-blue-700 to-indigo-700 px-6 py-7 text-white sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">{isDari ? 'مینی‌گیم سرعتی' : 'QUICK GAME'}</span>
            <h2 className="mt-3 text-2xl font-black">{isDari ? 'پسوند آبی یا نارنجی؟' : 'Blue or orange suffix?'}</h2>
            <p className="mt-2 max-w-lg text-sm text-blue-100">{isDari ? 'به واکه‌ی آخر واژه دقت کن و رنگ درست را پیش از تمام شدن زمان انتخاب کن.' : 'Look at the final vowel and choose the matching suffix group before time runs out.'}</p>
          </div>
          <div className="flex gap-2 text-center">
            <div className="min-w-16 rounded-2xl bg-white/10 px-3 py-2"><div className="text-xs text-blue-100">{isDari ? 'زمان' : 'Time'}</div><div className="text-xl font-black tabular-nums">{timeLeft}{isDari ? 'ث' : 's'}</div></div>
            <div className="min-w-16 rounded-2xl bg-white/10 px-3 py-2"><div className="text-xs text-blue-100">{isDari ? 'امتیاز' : 'Score'}</div><div className="text-xl font-black tabular-nums">{score}</div></div>
          </div>
        </div>
      </div>
      <div className="p-5 sm:p-8">
        {!playing && timeLeft === 0 ? (
          <div className="py-4 text-center" role="status">
            <div className="text-4xl">⏱️</div>
            <h3 className="mt-3 text-xl font-black">{isDari ? 'زمان تمام شد!' : 'Time is up!'}</h3>
            <p className="mt-1 text-sm text-slate-500">{isDari ? `این دور ${score} پاسخ درست داشتی. رکورد: ${best}` : `${score} correct this round. Best: ${best}`}</p>
            <button onClick={startGame} className="mt-5 rounded-xl bg-slate-900 px-6 py-3 font-bold text-white hover:bg-slate-700">{isDari ? 'دوباره بازی کن' : 'Play again'}</button>
          </div>
        ) : !playing ? (
          <div className="py-2 text-center">
            <p className="text-sm text-slate-600">{isDari ? 'واژه‌ی ترکی را ببین؛ پسوند هماهنگ با آن از کدام گروه است؟' : 'Look at the Turkish word. Which suffix group matches it?'}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
              <span className="rounded-full bg-blue-50 px-3 py-2 text-blue-700">{isDari ? 'آبی' : 'Blue'}: a · ı · o · u</span>
              <span className="rounded-full bg-orange-50 px-3 py-2 text-orange-700">{isDari ? 'نارنجی' : 'Orange'}: e · i · ö · ü</span>
            </div>
            <button onClick={startGame} className="mt-6 rounded-xl bg-blue-600 px-8 py-3 font-bold text-white shadow-sm hover:bg-blue-700">{isDari ? 'شروع بازی · ۳۰ ثانیه' : 'Start · 30 seconds'}</button>
            {best > 0 && <p className="mt-3 text-xs text-slate-400">{isDari ? `بهترین رکورد: ${best}` : `Best score: ${best}`}</p>}
          </div>
        ) : (
          <div className="text-center" aria-live="polite">
            <div className="mb-3 flex items-center justify-center gap-2 text-xs text-slate-500"><span>{isDari ? 'واژه‌ی بعدی' : 'Next word'}</span><span className="h-1 w-1 rounded-full bg-slate-300"/><span>{feedback === 'correct' ? (isDari ? 'درست! ادامه بده' : 'Correct! Keep going') : feedback === 'wrong' ? (isDari ? 'اشکالی ندارد، بعدی!' : 'No worries, next one') : (isDari ? 'سریع انتخاب کن' : 'Choose quickly')}</span></div>
            <div dir="ltr" className="mx-auto flex min-h-32 max-w-md items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-5xl font-black tracking-wide text-slate-900">{current.word}</div>
            <p className="mt-4 text-sm font-bold text-slate-700">{isDari ? 'کدام گروه پسوند با واکه‌ی آخر این واژه هماهنگ است؟' : 'Which suffix group matches the final vowel?'}</p>
            <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-3">
              <button onClick={() => answer('blue')} className="rounded-2xl border-2 border-blue-200 bg-blue-50 px-4 py-4 text-blue-800 transition hover:border-blue-500 hover:bg-blue-100 active:scale-95"><span className="block text-lg font-black">🔵 {isDari ? 'آبی' : 'Blue'}</span><span dir="ltr" className="mt-1 block text-xs font-bold">a · ı · o · u</span></button>
              <button onClick={() => answer('orange')} className="rounded-2xl border-2 border-orange-200 bg-orange-50 px-4 py-4 text-orange-800 transition hover:border-orange-500 hover:bg-orange-100 active:scale-95"><span className="block text-lg font-black">🟠 {isDari ? 'نارنجی' : 'Orange'}</span><span dir="ltr" className="mt-1 block text-xs font-bold">e · i · ö · ü</span></button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
