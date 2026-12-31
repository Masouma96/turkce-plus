'use client';

import { startTransition, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import { reviewVocabulary } from '@/app/lesson/actions';

export interface VocabItem {
  id: string;
  wordTr: string;
  spokenTr: string | null;
  meaningFa: string;
  meaningPrs: string;
  vowelType: string;
  lessonOrder: number;
  lessonTitleFa: string;
  lessonTitlePrs: string;
  lessonTitleTr: string;
}

const examples: Record<string, { pronunciation: string; tr: string; prs: string; en: string }> = {
  merhaba: { pronunciation: '/mer-ha-ba/', tr: 'Merhaba, nasılsın?', prs: 'سلام، چطوری؟', en: 'Hello, how are you?' },
  'iyi akşamlar': { pronunciation: '/i-yi ak-sham-lar/', tr: 'İyi akşamlar, nasılsınız?', prs: 'عصر بخیر، حال شما چطور است؟', en: 'Good evening, how are you?' },
  'memnun oldum': { pronunciation: '/mem-nun ol-dum/', tr: 'Ben de memnun oldum.', prs: 'من هم از آشنایی خوشحال شدم.', en: 'Nice to meet you too.' },
  'nerelisin?': { pronunciation: '/ne-re-li-sin/', tr: 'Sen nerelisin?', prs: 'تو اهل کجایی؟', en: 'Where are you from?' },
  afganistanlı: { pronunciation: '/af-ga-nis-tan-lı/', tr: 'Ben Afganistanlıyım.', prs: 'من اهل افغانستان هستم.', en: 'I am Afghan.' },
  iranlı: { pronunciation: '/i-ran-lı/', tr: 'O İranlı.', prs: 'او اهل ایران است.', en: 'They are Iranian.' },
  bir: { pronunciation: '/bir/', tr: 'Bir çay lütfen.', prs: 'یک چای لطفاً.', en: 'One tea, please.' },
  'on dokuz': { pronunciation: '/on do-kuz/', tr: 'On dokuz yaşındayım.', prs: 'نوزده سال دارم.', en: 'I am nineteen years old.' },
  yirmi: { pronunciation: '/yir-mi/', tr: 'Yirmi yaşındayım.', prs: 'بیست سال دارم.', en: 'I am twenty years old.' },
  bu: { pronunciation: '/bu/', tr: 'Bu ne?', prs: 'این چیست؟', en: 'What is this?' },
  kitap: { pronunciation: '/ki-tap/', tr: 'Bu kitap çok güzel.', prs: 'این کتاب بسیار خوب است.', en: 'This book is very nice.' },
  defter: { pronunciation: '/def-ter/', tr: 'Defter masada.', prs: 'دفتر روی میز است.', en: 'The notebook is on the table.' },
  kalem: { pronunciation: '/ka-lem/', tr: 'Bu kalem benim.', prs: 'این قلم از من است.', en: 'This pen is mine.' },
  ev: { pronunciation: '/ev/', tr: 'Evdeyim.', prs: 'در خانه هستم.', en: 'I am at home.' },
  okul: { pronunciation: '/o-kul/', tr: 'Okulda ders çalışıyorum.', prs: 'در مکتب درس می‌خوانم.', en: 'I am studying at school.' },
  nerede: { pronunciation: '/ne-re-de/', tr: 'Okul nerede?', prs: 'مکتب کجاست؟', en: 'Where is the school?' },
  misafir: { pronunciation: '/mi-sa-fir/', tr: 'Misafir bugün geldi.', prs: 'مهمان امروز آمد.', en: 'The guest arrived today.' },
  hasta: { pronunciation: '/has-ta/', tr: 'Bugün hastayım.', prs: 'امروز مریض هستم.', en: 'I am sick today.' },
  'çay': { pronunciation: '/chay/', tr: 'Çay ister misin?', prs: 'چای می‌خواهی؟', en: 'Would you like tea?' },
};

export default function FlashcardDeck({ initialWords, roadmapHref }: { initialWords: VocabItem[]; roadmapHref: string }) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [queue, setQueue] = useState<VocabItem[]>(initialWords);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedMeaning, setSelectedMeaning] = useState<string | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  function speakTurkish(text: string) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  function rate(rating: 'again' | 'good' | 'easy') {
    if (pending) return;
    const card = queue[0];
    if (!card) return;
    setPending(true);
    setError('');
    startTransition(async () => {
      try {
        const result = await reviewVocabulary(card.id, rating);
        if (!result.ok) {
          setError(result.reason === 'unauthenticated'
            ? (isDari ? 'برای ذخیره‌ی مرور، وارد حساب شوید.' : 'Sign in to save this review.')
            : (isDari ? 'ذخیره‌ی مرور انجام نشد؛ دوباره تلاش کنید.' : 'Could not save this review. Try again.'));
          setPending(false);
          return;
        }
        setQueue((current) => current.slice(1));
        setReviewedCount((count) => count + 1);
        setIsFlipped(false);
        setSelectedMeaning(null);
      } catch {
        setError(isDari ? 'ذخیره‌ی مرور انجام نشد؛ دوباره تلاش کنید.' : 'Could not save this review. Try again.');
      } finally {
        setPending(false);
      }
    });
  }

  if (!queue.length) return <section className="rounded-3xl border border-sky-200 bg-white p-8 text-center shadow-sm" dir={isDari ? 'rtl' : 'ltr'}>
    <div className="mb-3 text-4xl">ðŸ†</div>
    <h2 className="mb-2 text-xl font-bold text-slate-900">{isDari ? 'مرور امروز به پایان رسید!' : 'All caught up for today!'}</h2>
    <p className="text-sm text-slate-600">{isDari ? `امروز ${reviewedCount} واژه را مرور کردید.` : `You reviewed ${reviewedCount} ${reviewedCount === 1 ? 'word' : 'words'} today.`}</p>
    <Link href={roadmapHref} className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-bold text-white hover:bg-[#0b3b64]">{isDari ? 'بازگشت به نقشهٔ مسیر' : 'Back to learning roadmap'}</Link>
  </section>;
  const card = queue[0];
  const example = examples[card.wordTr.toLocaleLowerCase('tr-TR')];
  const choices = [...new Map(
    [card, ...initialWords.filter((word) => word.id !== card.id)]
      .map((word) => [word.meaningPrs, word.meaningPrs]),
  ).values()].slice(0, 4);
  const badge = card.vowelType === 'back' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700';
  return <div dir={isDari ? 'rtl' : 'ltr'}>
    <div className="mb-4 flex items-center justify-between text-xs text-slate-500"><span>{isDari ? `باقی‌مانده در صف: ${queue.length} واژه` : `${queue.length} cards due`}</span><b className="text-blue-600">{isDari ? `مرورشده: ${reviewedCount}` : `Reviewed: ${reviewedCount}`}</b></div>
    <section className="min-h-[300px] rounded-3xl border-2 border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <div className="mb-5 flex items-start justify-between gap-3"><span dir={isDari ? 'rtl' : 'ltr'} className={`text-xs text-slate-400 ${isDari ? 'text-right' : 'text-left'}`}>{isDari ? `درس ${card.lessonOrder}: ${card.lessonTitlePrs || card.lessonTitleFa}` : `Lesson ${card.lessonOrder}: ${card.lessonTitleTr}`}</span><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}>{card.vowelType === 'back' ? (isDari ? 'صدادار ضخیم (آبی)' : 'Back vowels · blue') : (isDari ? 'صدادار ظریف (نارنجی)' : 'Front vowels · orange')}</span></div>
      <div className="flex min-h-36 w-full flex-col items-center justify-center rounded-2xl bg-slate-50 px-4 py-6">
        <span dir="ltr" className="text-4xl font-black text-slate-900">{card.wordTr}</span>
        {example && <span dir="ltr" className="mt-1 text-xs font-medium tracking-wide text-slate-400">{example.pronunciation}</span>}
        {card.spokenTr && card.spokenTr !== card.wordTr && <span dir="ltr" className="mt-2 text-sm font-medium text-orange-600"><span dir={isDari ? 'rtl' : 'ltr'}>{isDari ? 'محاوره‌ای:' : 'Spoken:'}</span> <span dir="ltr">{card.spokenTr}</span></span>}
        {example && <span dir="ltr" className="mt-5 w-full border-t border-slate-200 pt-4 text-sm font-semibold text-slate-800">{example.tr}</span>}
      </div>
      <button type="button" onClick={() => speakTurkish(card.wordTr)} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-sky-50 px-4 py-2 text-xs font-bold text-[#0F4C81] transition hover:bg-sky-100">{isDari ? 'شنیدن تلفظ 🔊' : 'Listen 🔊'}</button>
      <fieldset className="mt-5" disabled={isFlipped || pending}>
        <legend className="mb-3 text-sm font-bold text-slate-800">{isDari ? <>معنی «<span dir="ltr">{card.wordTr}</span>» چیست؟</> : <>Choose the Dari meaning of “<span dir="ltr">{card.wordTr}</span>”</>}</legend>
        <div className="grid gap-2">
          {choices.map((choice) => {
            const correct = choice === card.meaningPrs;
            const selected = selectedMeaning === choice;
            const style = isFlipped && correct
              ? 'border-blue-400 bg-blue-50 text-blue-800'
              : isFlipped && selected
                ? 'border-rose-300 bg-rose-50 text-rose-800'
                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50';
            return <button key={choice} type="button" dir="rtl" onClick={() => { setSelectedMeaning(choice); setIsFlipped(true); }} className={`rounded-xl border px-4 py-3 text-right text-sm transition ${style}`} aria-pressed={selected}>
              {choice}
            </button>;
          })}
        </div>
      </fieldset>
      {isFlipped && <div aria-live="polite" className="mt-3 text-start">
        <p className={`text-sm font-bold ${selectedMeaning === card.meaningPrs ? 'text-blue-700' : 'text-rose-700'}`}>{selectedMeaning === card.meaningPrs ? (isDari ? 'درست است!' : 'Correct!') : isDari ? <>پاسخ درست: <span dir="rtl">{card.meaningPrs}</span></> : <>Correct answer: <span dir="rtl">{card.meaningPrs}</span></>}</p>
        {example && <p className="mt-1 text-sm text-slate-500">{isDari ? example.prs : example.en}</p>}
      </div>}
      {isFlipped && selectedMeaning !== card.meaningPrs && <p className="mt-4 text-xs font-semibold text-rose-700">{isDari ? 'این واژه برای مرور دوباره ثبت می‌شود.' : 'This word will be scheduled to review again.'}</p>}
      {isFlipped && <div className={`mt-5 grid gap-3 ${selectedMeaning === card.meaningPrs ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'}`}><button disabled={pending} onClick={() => rate('again')} className="min-h-11 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50">{isDari ? 'دوباره' : 'Again'}</button>{selectedMeaning === card.meaningPrs && <><button disabled={pending} onClick={() => rate('good')} className="min-h-11 rounded-xl border border-sky-200 bg-sky-50 px-3 py-3 text-sm font-bold text-[#0F4C81] transition hover:bg-sky-100 disabled:opacity-50">{isDari ? 'خوب' : 'Good'}</button><button disabled={pending} onClick={() => rate('easy')} className="min-h-11 rounded-xl border border-slate-200 bg-slate-100 px-3 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50">{isDari ? 'آسان' : 'Easy'}</button></>}</div>}
      {pending && <p role="status" className="mt-4 text-xs text-slate-500">{isDari ? 'در حال ذخیره…' : 'Saving review…'}</p>}
      {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
    </section>
  </div>;
}
