'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';
import { learningLevelCopy, type LearningLevel } from '@/lib/learning-level';
import { saveGuestPlacementResult, syncGuestProgressAfterAuth } from '@/lib/guest-progress';

type PlacementQuestion = {
  level: LearningLevel;
  topic: { prs: string; en: string };
  prompt: { prs: string; en: string };
  options: readonly { prs: string; en: string }[];
  correct: number;
};

const completedLessonsByPlacement: Record<LearningLevel, string[]> = {
  A1: [],
  A2: ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05'],
  B1: ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a2-01', 'a2-02', 'a2-03', 'a2-04'],
  B2: ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a2-01', 'a2-02', 'a2-03', 'a2-04', 'b1-01', 'b1-02', 'b1-03', 'b1-04'],
  C1: ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a2-01', 'a2-02', 'a2-03', 'a2-04', 'b1-01', 'b1-02', 'b1-03', 'b1-04', 'b2-01', 'b2-02', 'b2-03', 'b2-04'],
  C2: ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a2-01', 'a2-02', 'a2-03', 'a2-04', 'b1-01', 'b1-02', 'b1-03', 'b1-04', 'b2-01', 'b2-02', 'b2-03', 'b2-04', 'c1-01', 'c1-02', 'c1-03', 'c1-04'],
};

const questions: PlacementQuestion[] = [
  { level: 'A1', topic: { prs: 'سلام و احوال‌پرسی', en: 'Greetings' }, prompt: { prs: 'برای سلام‌کردن به کسی که تازه می‌بینی، چه می‌گویی؟', en: 'What do you say to greet someone you just met?' }, options: [{ prs: 'Merhaba', en: 'Merhaba' }, { prs: 'Hoşça kal', en: 'Hoşça kal' }, { prs: 'İyi geceler', en: 'İyi geceler' }], correct: 0 },
  { level: 'A1', topic: { prs: 'عدد و سن', en: 'Age' }, prompt: { prs: 'کدام جمله یعنی «چند سال داری؟»؟', en: 'Which sentence asks “How old are you?”?' }, options: [{ prs: 'Kaç yaşındasın?', en: 'Kaç yaşındasın?' }, { prs: 'Nerelisin?', en: 'Nerelisin?' }, { prs: 'Saat kaç?', en: 'Saat kaç?' }], correct: 0 },
  { level: 'A2', topic: { prs: 'گذشته ساده', en: 'Simple past' }, prompt: { prs: 'کدام جمله یعنی «دیروز کار کردم»؟', en: 'Which sentence means “I worked yesterday”?' }, options: [{ prs: 'Yarın çalışıyorum.', en: 'Yarın çalışıyorum.' }, { prs: 'Dün çalıştım.', en: 'Dün çalıştım.' }, { prs: 'Bugün çalışırım.', en: 'Bugün çalışırım.' }], correct: 1 },
  { level: 'A2', topic: { prs: 'برنامهٔ سفر', en: 'Travel plans' }, prompt: { prs: '«Yarın İstanbul’a gidiyorum» یعنی چه؟', en: 'What does “Yarın İstanbul’a gidiyorum” mean?' }, options: [{ prs: 'دیروز به استانبول رفتم.', en: 'I went to Istanbul yesterday.' }, { prs: 'فردا به استانبول می‌روم.', en: 'I am going to Istanbul tomorrow.' }, { prs: 'در استانبول زندگی می‌کنم.', en: 'I live in Istanbul.' }], correct: 1 },
  { level: 'B1', topic: { prs: 'تجربهٔ گذشته', en: 'Past experience' }, prompt: { prs: 'کدام پاسخ مناسب «daha önce Türkiye’de yaşadın mı?» است؟', en: 'Which answer fits “daha önce Türkiye’de yaşadın mı?”?' }, options: [{ prs: 'Evet, bir yıl yaşadım.', en: 'Evet, bir yıl yaşadım.' }, { prs: 'Evet, yarın gideceğim.', en: 'Evet, yarın gideceğim.' }, { prs: 'Hayır, burada değilim.', en: 'Hayır, burada değilim.' }], correct: 0 },
  { level: 'B1', topic: { prs: 'علت و هدف', en: 'Reason and purpose' }, prompt: { prs: 'جملهٔ «Türkçe öğrenmek için kursa gidiyorum» چه هدفی دارد؟', en: 'What purpose does “Türkçe öğrenmek için kursa gidiyorum” express?' }, options: [{ prs: 'زمان', en: 'Time' }, { prs: 'علت یا هدف', en: 'Reason or purpose' }, { prs: 'مکان', en: 'Place' }], correct: 1 },
  { level: 'B2', topic: { prs: 'بیان نظر', en: 'Expressing opinion' }, prompt: { prs: 'کدام عبارت برای بیان نظر شخصی مناسب است؟', en: 'Which phrase expresses a personal opinion?' }, options: [{ prs: 'Bence bu yöntem daha etkili.', en: 'Bence bu yöntem daha etkili.' }, { prs: 'Saat dokuzda açılır.', en: 'Saat dokuzda açılır.' }, { prs: 'Bir su lütfen.', en: 'Bir su lütfen.' }], correct: 0 },
  { level: 'B2', topic: { prs: 'شرط و فرضیه', en: 'Hypothesis' }, prompt: { prs: '«Veriler değişirse planı gözden geçiririz» چه وضعیتی را بیان می‌کند؟', en: 'What situation does “Veriler değişirse planı gözden geçiririz” express?' }, options: [{ prs: 'یک نتیجهٔ قطعی', en: 'A definite result' }, { prs: 'یک شرط آینده', en: 'A future condition' }, { prs: 'یک درخواست', en: 'A request' }], correct: 1 },
  { level: 'C1', topic: { prs: 'تحلیل آکادمیک', en: 'Academic analysis' }, prompt: { prs: 'کدام جمله برای تحلیل یافته‌های پژوهش مناسب‌تر است؟', en: 'Which sentence is most suitable for analysing research findings?' }, options: [{ prs: 'Sonuçlar varsayımları sorgulamaya değer veriler sunuyor.', en: 'Sonuçlar varsayımları sorgulamaya değer veriler sunuyor.' }, { prs: 'Çok güzel.', en: 'Çok güzel.' }, { prs: 'Eve gidiyorum.', en: 'Eve gidiyorum.' }], correct: 0 },
  { level: 'C1', topic: { prs: 'مذاکره حرفه‌ای', en: 'Professional negotiation' }, prompt: { prs: 'برای پیشنهاد راه حل میانه، کدام عبارت مناسب است؟', en: 'Which phrase suggests a compromise?' }, options: [{ prs: 'Her iki tarafın çıkarlarını gözeten bir alternatif önerebiliriz.', en: 'Her iki tarafın çıkarlarını gözeten bir alternatif önerebiliriz.' }, { prs: 'Bilmiyorum.', en: 'Bilmiyorum.' }, { prs: 'Kapıyı aç.', en: 'Kapıyı aç.' }], correct: 0 },
  { level: 'C2', topic: { prs: 'خواندن انتقادی', en: 'Critical reading' }, prompt: { prs: 'این جمله چه نگرشی را بازتاب می‌دهد؟ «Yazar, savını ihtiyatlı bir dille sunarak kanıtların sınırlarını gözetiyor.»', en: 'What does this sentence suggest? “Yazar, savını ihtiyatlı bir dille sunarak kanıtların sınırlarını gözetiyor.”' }, options: [{ prs: 'احتیاط در نتیجه‌گیری', en: 'Caution in drawing conclusions' }, { prs: 'قطعیت کامل', en: 'Complete certainty' }, { prs: 'درخواست روزمره', en: 'An everyday request' }], correct: 0 },
  { level: 'C2', topic: { prs: 'ظرافت معنایی', en: 'Nuance and tone' }, prompt: { prs: '«Söylemin ikircikli tonu» چه چیزی را القا می‌کند؟', en: 'What does “Söylemin ikircikli tonu” imply?' }, options: [{ prs: 'یک داوری کاملاً قطعی', en: 'A completely certain judgement' }, { prs: 'برداشتی محتاطانه و چندپهلو', en: 'A cautious, nuanced interpretation' }, { prs: 'یک درخواست ساده', en: 'A simple request' }], correct: 1 },
];

export default function PlacementTest() {
  const { lang } = useLanguage();
  const router = useRouter();
  const isDari = lang === 'prs';
  const [activeQuestions, setActiveQuestions] = useState<PlacementQuestion[]>(questions);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Array<{ question: PlacementQuestion; selected: number }>>([]);
  const [finished, setFinished] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [recommendedLevel, setRecommendedLevel] = useState<LearningLevel>('A1');
  const [savingResult, setSavingResult] = useState(false);
  const [resultError, setResultError] = useState('');

  useEffect(() => {
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data: { user: unknown | null }) => setAuthenticated(Boolean(data.user)))
      .catch(() => setAuthenticated(false));
  }, []);

  const weakest = answers.find((answer) => answer.selected !== answer.question.correct)?.question.topic;

  function advance() {
    if (selected === null) return;
    const currentQuestion = activeQuestions[index];
    const nextAnswers = [...answers, { question: currentQuestion, selected }];
    setAnswers(nextAnswers);
    const nextWeakest = nextAnswers.find((answer) => answer.selected !== answer.question.correct)?.question.topic;

    const nextQuestion = activeQuestions[index + 1];
    const endOfLevel = !nextQuestion || nextQuestion.level !== currentQuestion.level;
    const correctAtLevel = nextAnswers.filter((answer) => answer.question.level === currentQuestion.level && answer.selected === answer.question.correct).length;
    if (endOfLevel && (correctAtLevel < 2 || currentQuestion.level === 'C2')) {
      setRecommendedLevel(currentQuestion.level);
      saveGuestPlacementResult(currentQuestion.level, completedLessonsByPlacement[currentQuestion.level]);
      localStorage.setItem('tp_placement_result', JSON.stringify({ level: currentQuestion.level, completedLessonIds: completedLessonsByPlacement[currentQuestion.level], weakness: nextWeakest?.prs ?? null, updatedAt: Date.now() }));
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
  }

  function restart() {
    setActiveQuestions(questions);
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
    setRecommendedLevel('A1');
    setResultError('');
  }

  async function openDashboard() {
    if (authenticated) {
      setSavingResult(true);
      setResultError('');
      try {
        const levelResponse = await fetch('/api/user/learning-level', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedLevel: recommendedLevel, selectionReason: 'current_knowledge' }),
        });
        if (!levelResponse.ok) {
          setResultError(isDari ? 'ذخیرهٔ سطح انجام نشد. دوباره تلاش کنید.' : 'Could not save the recommended level. Please try again.');
          return;
        }
        saveGuestPlacementResult(recommendedLevel, completedLessonsByPlacement[recommendedLevel]);
        const synchronized = await syncGuestProgressAfterAuth();
        if (!synchronized) {
          setResultError(isDari ? 'ذخیرهٔ نتیجه انجام نشد. دوباره تلاش کنید.' : 'Could not save your result. Please try again.');
          return;
        }
        router.replace(`/dashboard?level=${recommendedLevel}`);
      } catch {
        setResultError(isDari ? 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.' : 'Could not reach the server. Please try again.');
      } finally {
        setSavingResult(false);
      }
      return;
    }
    router.push(`/login?level=${recommendedLevel}&next=/learn`);
  }

  return <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF9F6] px-4 py-8 text-slate-900 sm:py-12">
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700"><span aria-hidden="true">{isDari ? '→' : '←'}</span>{isDari ? 'صفحهٔ اصلی' : 'Home'}</Link>
      <section className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">{isDari ? 'تعیین سطح تطبیقی · ۲ تا ۱۲ پرسش' : 'ADAPTIVE PLACEMENT · 2–12 QUESTIONS'}</p>
        <h1 className="mt-2 text-3xl font-black">{isDari ? 'سطح واقعی شما کجاست؟' : 'Where is your level?'}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">{isDari ? 'در هر سطح دو پرسش می‌پرسیم و اگر برای سطح بعد آماده باشید ادامه می‌دهیم. نتیجه نقطهٔ شروع پیشنهادی است، نه ارزیابی رسمی CEFR.' : 'We ask two questions per level and continue when you are ready for the next one. This suggests a starting point, not an official CEFR assessment.'}</p>

        {!finished ? <div className="mt-6">
          <div className="mb-3 flex items-center justify-between text-xs font-bold text-stone-500"><span>{isDari ? `پرسش ${index % 2 + 1} از ۲ در این سطح` : `Question ${index % 2 + 1} of 2 at this level`}</span><span dir="ltr">{activeQuestions[index].level}</span></div>
          <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={2} aria-valuenow={index % 2 + 1} aria-label={isDari ? 'پیشرفت پرسش‌های این سطح' : 'Progress through this level'}><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${((index % 2 + 1) / 2) * 100}%` }} /></div>
          <h2 className="text-lg font-extrabold leading-7">{activeQuestions[index].prompt[lang]}</h2>
          <div className="mt-4 grid gap-3" aria-label={activeQuestions[index].prompt[lang]}>
            {activeQuestions[index].options.map((option, optionIndex) => <button key={optionIndex} type="button" aria-pressed={selected === optionIndex} onClick={() => setSelected(optionIndex)} dir="auto" className={`rounded-xl border px-4 py-3 text-start text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 ${selected === optionIndex ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-stone-200 bg-white text-slate-700 hover:border-blue-300'}`}>{option[lang]}</button>)}
          </div>
          <button type="button" onClick={advance} disabled={selected === null} className="mt-5 min-h-12 w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40">{isDari ? 'بررسی و ادامه ←' : 'Check & continue →'}</button>
        </div> : <div className="mt-6 rounded-2xl bg-blue-50/70 p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{isDari ? 'نتیجهٔ تطبیقی شما' : 'YOUR ADAPTIVE RESULT'}</p>
          <h2 className="mt-2 text-2xl font-black">{isDari ? `سطح شما: ${recommendedLevel} - ${learningLevelCopy[recommendedLevel].prs}` : `Your level: ${recommendedLevel} - ${learningLevelCopy[recommendedLevel].en}`}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">{weakest
            ? (isDari ? `نقطهٔ تمرین پیشنهادی: ${weakest.prs}` : `Suggested focus: ${weakest.en}`)
            : (isDari ? 'در این نمونه نقاط ضعف مشخصی دیده نشد.' : 'No clear weakness appeared in this sample.')}</p>
          {resultError && <p role="alert" className="mt-3 text-sm font-medium text-rose-700">{resultError}</p>}
          <button type="button" onClick={() => void openDashboard()} disabled={savingResult} className="mt-5 min-h-12 w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-70">
            {authenticated
              ? savingResult
                ? (isDari ? 'در حال ذخیرهٔ نتیجه…' : 'Saving your result…')
                : (isDari ? `باز کردن درس‌های ${recommendedLevel} و ورود به داشبورد` : `Unlock ${recommendedLevel} lessons and open dashboard`)
              : (isDari ? `ساخت حساب و باز کردن درس‌های ${recommendedLevel}` : `Create account and unlock ${recommendedLevel}`)}
          </button>
          <button type="button" onClick={restart} className="mt-3 w-full rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-bold text-blue-800 hover:bg-blue-50">{isDari ? 'دوباره آزمون بده' : 'Try again'}</button>
        </div>}
      </section>
    </div>
  </main>;
}
