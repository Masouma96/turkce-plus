'use client';

import { useState } from 'react';

interface SpeechRecognitionAlternativeLike { transcript: string }
interface SpeechRecognitionResultLike extends ArrayLike<SpeechRecognitionAlternativeLike> { isFinal?: boolean }
interface SpeechRecognitionEventLike { results: ArrayLike<SpeechRecognitionResultLike> }
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

const contrasts: Record<string, [string, string]> = {
  Ç: ['çay', 'cay'],
  Ğ: ['yağmur', 'yağ'],
  I: ['ışık', 'isim'],
  İ: ['isim', 'ışık'],
  Ö: ['on', 'ön'],
  Ş: ['şeker', 'seker'],
  Ü: ['üzüm', 'uzun'],
};

function normalizeTurkish(value: string) {
  return value.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü]/g, '').trim();
}

export default function PronunciationPractice({ letter, target, lang }: { letter: string; target: string; lang: 'prs' | 'en' }) {
  const isDari = lang === 'prs';
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('');
  const pair = contrasts[letter] ?? [target, target];

  function play(word: string) {
    if (!('speechSynthesis' in window)) {
      setMessage(isDari ? 'پخش صدا در این مرورگر پشتیبانی نمی‌شود.' : 'Audio playback is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.82;
    window.speechSynthesis.speak(utterance);
  }

  function practice() {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setMessage(isDari ? 'تشخیص گفتار در این مرورگر نیست؛ نمونه‌های مقایسه‌ای را بشنوید.' : 'Speech recognition is unavailable here. Try the listening comparisons below.');
      return;
    }
    try {
      const recognition = new Recognition();
      recognition.lang = 'tr-TR';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const heard = event.results[0]?.[0]?.transcript ?? '';
        setMessage(normalizeTurkish(heard) === normalizeTurkish(target)
          ? (isDari ? `خوب بود: ${heard}` : `Nice pronunciation: ${heard}`)
          : (isDari ? `شنیدم «${heard}». نمونه را دوباره گوش کنید و یک بار دیگر بگویید.` : `I heard “${heard}”. Listen once more and try again.`));
      };
      recognition.onerror = () => setMessage(isDari ? 'میکروفون در دسترس نیست؛ نمونه‌های مقایسه‌ای را امتحان کنید.' : 'The microphone is unavailable. Try the listening comparisons instead.');
      recognition.onend = () => setListening(false);
      setMessage(isDari ? 'حالا نمونه را واضح بگویید.' : 'Say the example clearly now.');
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setMessage(isDari ? 'تشخیص گفتار شروع نشد؛ نمونه‌های مقایسه‌ای را بشنوید.' : 'Speech recognition could not start. Try the listening comparisons instead.');
    }
  }

  return (
    <section aria-label={isDari ? 'تمرین تلفظ' : 'Pronunciation practice'} className="mt-5 rounded-2xl border border-amber-200 bg-[#fffaf0] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-900">{isDari ? 'تمرین تلفظ' : 'PRONUNCIATION PRACTICE'}</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">{isDari ? `حرف ${letter} را در واژهٔ نمونه تمرین کنید.` : `Practice ${letter} in the example word.`}</p>
        </div>
        <button type="button" onClick={practice} disabled={listening} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#123c60] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0c2e4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:opacity-60">
          {listening ? (isDari ? 'گوش می‌دهم…' : 'Listening…') : (isDari ? '🎙 بگو و بررسی کن' : '🎙 Say it and check')}
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {pair.map((word, index) => <button key={`${word}-${index}`} type="button" onClick={() => play(word)} className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 text-start text-sm font-bold text-slate-800 transition hover:border-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200">
          <span dir="ltr" className="text-left">{word}</span><span aria-hidden="true" className="text-[#087e80]">▶</span>
        </button>)}
      </div>
      {message && <p role="status" className="mt-3 text-sm leading-6 text-slate-700">{message}</p>}
    </section>
  );
}
