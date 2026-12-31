'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import { getGuestLearningLevel, saveGuestLearningLevel } from '@/lib/guest-progress';
import { examQuestions, examSkills, type ExamQuestion, type ExamSkill } from '@/lib/exam-content';
import type { LearningLevel } from '@/lib/learning-level';

const levels = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
const examDurationSeconds = 15 * 60;
type AuthState = 'checking' | 'signed-in' | 'guest' | 'unavailable';

function getLevelEstimate(answers: Record<string, number>): LearningLevel {
  let estimate: LearningLevel = 'A1';
  for (const level of levels) {
    const bandQuestions = examQuestions.filter((question) => question.level === level);
    const correct = bandQuestions.filter((question) => answers[question.id] === question.correctIndex).length;
    if (correct < 2) break;
    estimate = level;
  }
  return estimate;
}

function getCorrectCount(questions: ExamQuestion[], answers: Record<string, number>) {
  return questions.filter((question) => answers[question.id] === question.correctIndex).length;
}

export default function ExamExperience() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [started, setStarted] = useState(false);
  const [timed, setTimed] = useState(true);
  const [remainingSeconds, setRemainingSeconds] = useState(examDurationSeconds);
  const [paused, setPaused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Set<string>>(() => new Set());
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [applyState, setApplyState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Session lookup failed.');
        const data = await response.json() as { user: unknown | null };
        if (active) setAuthState(data.user ? 'signed-in' : 'guest');
      })
      .catch(() => {
        if (active) setAuthState('unavailable');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!started || !timed || paused || submitted) return;
    const timer = window.setTimeout(() => {
      if (remainingSeconds <= 1) setSubmitted(true);
      setRemainingSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [started, timed, paused, submitted, remainingSeconds]);

  const currentQuestion = examQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = examQuestions.length - answeredCount;
  const score = useMemo(() => getCorrectCount(examQuestions, answers), [answers]);
  const estimate = useMemo(() => getLevelEstimate(answers), [answers]);
  const skills = useMemo(() => {
    const items: ExamSkill[] = ['grammar', 'vocabulary', 'reading', 'communication'];
    return items.map((skill) => {
      const itemsForSkill = examQuestions.filter((question) => question.skill === skill);
      return { skill, total: itemsForSkill.length, correct: getCorrectCount(itemsForSkill, answers) };
    });
  }, [answers]);

  function startExam(useTimer: boolean) {
    setTimed(useTimer);
    setRemainingSeconds(examDurationSeconds);
    setStarted(true);
  }

  function toggleFlag() {
    if (!currentQuestion) return;
    setFlagged((current) => {
      const next = new Set(current);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  }

  function requestSubmit() {
    if (unansweredCount > 0) setConfirmSubmit(true);
    else setSubmitted(true);
  }

  async function applyEstimatedLevel() {
    if (authState === 'checking' || authState === 'unavailable') return;
    setApplyState('saving');
    if (authState === 'signed-in') {
      try {
        const response = await fetch('/api/user/learning-level', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedLevel: estimate, selectionReason: 'current_knowledge' }),
        });
        if (!response.ok) throw new Error('Could not save the level.');
        setApplyState('saved');
      } catch {
        setApplyState('error');
      }
      return;
    }

    saveGuestLearningLevel(estimate);
    setApplyState(getGuestLearningLevel() === estimate ? 'saved' : 'error');
  }

  const copy = {
    title: isDari ? 'آزمون تمرینی تعیین سطح ترکی' : 'Turkish practice placement test',
    examLabel: isDari ? 'تمرین رایگان · ۱۵ پرسش · A1 تا C1' : 'FREE PRACTICE · 15 QUESTIONS · A1 TO C1',
    disclaimer: isDari
      ? 'این ارزیابی تمرینی و آموزشی است؛ آزمون رسمی یا گواهی TÖMER/YDS نیست.'
      : 'This is an educational practice estimate, not an official TÖMER/YDS exam or certificate.',
    startTimed: isDari ? 'شروع آزمون ۱۵ دقیقه‌ای' : 'Start 15-minute test',
    startUntimed: isDari ? 'تمرین بدون زمان' : 'Practice untimed',
    pause: isDari ? 'مکث' : 'Pause',
    resume: isDari ? 'ادامهٔ آزمون' : 'Resume test',
    flagged: isDari ? 'برای بازبینی' : 'Flag for review',
    submit: isDari ? 'ثبت پاسخ‌ها و دیدن نتیجه' : 'Submit and see results',
    score: isDari ? 'امتیاز' : 'Score',
    estimate: isDari ? 'برآورد سطح تمرینی شما' : 'Your practice level estimate',
    apply: isDari ? `ثبت ${estimate} به‌عنوان سطح فعال من` : `Set ${estimate} as My Active Level`,
    applying: isDari ? 'در حال ثبت…' : 'Saving…',
    applied: isDari ? `سطح فعال شما ${estimate} شد. پیشرفت درس‌ها تغییر نکرد.` : `${estimate} is now your active level. Lesson progress was left unchanged.`,
    applyError: isDari ? 'ثبت سطح انجام نشد. اتصال را بررسی و دوباره تلاش کنید.' : 'Could not save the level. Check your connection and try again.',
    sessionError: isDari ? 'وضعیت ورود بررسی نشد؛ صفحه را تازه‌سازی کنید و دوباره تلاش کنید.' : 'Could not check sign-in status. Refresh and try again.',
    review: isDari ? 'بازبینی پاسخ‌ها و دلیل‌ها' : 'Answer review and explanations',
  };

  return (
    <main dir={isDari ? 'rtl' : 'ltr'} className="min-h-[70vh] bg-[#F7F8FA] px-4 py-8 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex min-h-10 items-center rounded-lg text-sm font-bold text-[#0F4C81] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
          {isDari ? 'بازگشت به خانه' : 'Back to home'}
        </Link>

        {!started ? (
          <section className="mx-auto mt-5 max-w-3xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0F4C81]">TÖMER · YDS PRACTICE</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">{copy.title}</h1>
            <p className="mt-3 text-sm leading-7 text-slate-700">{isDari
              ? 'پانزده پرسش مرحله‌ای، واژگان، دستور، درک مطلب و گفت‌وگوی روزمره را از سطح A1 تا C1 می‌سنجد. می‌توانید زمان‌دار یا بدون زمان تمرین کنید.'
              : 'Fifteen progressive questions cover vocabulary, grammar, reading, and everyday communication from A1 to C1. Choose a timed test or untimed practice.'}</p>
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">{copy.disclaimer}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => startExam(true)} className="min-h-12 rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#0b3b64] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{copy.startTimed}</button>
              <button type="button" onClick={() => startExam(false)} className="min-h-12 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-extrabold text-[#0F4C81] transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{copy.startUntimed}</button>
            </div>
          </section>
        ) : !submitted ? (
          <section className="mt-5">
            <header className="mb-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F4C81]">{copy.examLabel}</p>
                  <h1 className="mt-1 text-xl font-black sm:text-2xl">{isDari ? `پرسش ${currentIndex + 1} از ${examQuestions.length}` : `Question ${currentIndex + 1} of ${examQuestions.length}`}</h1>
                </div>
                {timed && <div className={`rounded-xl px-3 py-2 text-sm font-black tabular-nums ${remainingSeconds < 60 ? 'bg-rose-50 text-rose-800' : 'bg-slate-100 text-slate-800'}`} aria-live="off">
                  {`${Math.floor(remainingSeconds / 60).toString().padStart(2, '0')}:${(remainingSeconds % 60).toString().padStart(2, '0')}`}
                  <button type="button" onClick={() => setPaused((current) => !current)} className="ms-3 rounded-lg border border-current/20 px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{paused ? copy.resume : copy.pause}</button>
                </div>}
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={examQuestions.length} aria-valuenow={answeredCount} aria-label={isDari ? 'پیشرفت پاسخ‌ها' : 'Answered questions'}>
                <div className="h-full rounded-full bg-[#0F4C81] transition-all" style={{ width: `${(answeredCount / examQuestions.length) * 100}%` }} />
              </div>
            </header>

            {paused && timed ? <div className="rounded-2xl border border-blue-200 bg-white p-8 text-center shadow-sm" role="status">
              <h2 className="text-2xl font-black">{isDari ? 'آزمون در حالت مکث است' : 'Test paused'}</h2>
              <p className="mt-2 text-sm text-slate-600">{isDari ? 'زمان متوقف است و پاسخ‌ها حفظ شده‌اند.' : 'The timer is paused and your answers are kept.'}</p>
              <button type="button" onClick={() => setPaused(false)} className="mt-5 min-h-11 rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-bold text-white">{copy.resume}</button>
            </div> : <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">
              <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-[#0F4C81]" dir="ltr">{currentQuestion.level}</span>
                  <span className="text-xs font-bold text-slate-500">{examSkills[currentQuestion.skill][lang]}</span>
                </div>
                <h2 className="mt-5 text-lg font-extrabold leading-8 sm:text-xl">{currentQuestion.prompt[lang]}</h2>
                {currentQuestion.passage && <p dir="ltr" className="mt-4 whitespace-pre-line rounded-xl border border-stone-200 bg-[#F8FAFC] p-4 text-start text-base leading-8 text-slate-900">{currentQuestion.passage}</p>}
                <div className="mt-5 grid gap-3" role="group" aria-label={isDari ? 'گزینه‌های پاسخ' : 'Answer choices'}>
                  {currentQuestion.options.map((option, optionIndex) => {
                    const selected = answers[currentQuestion.id] === optionIndex;
                    return <button key={option} type="button" dir="ltr" aria-pressed={selected} onClick={() => setAnswers((current) => ({ ...current, [currentQuestion.id]: optionIndex }))} className={`min-h-12 rounded-xl border px-4 py-3 text-start text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 ${selected ? 'border-blue-500 bg-blue-50 text-blue-950' : 'border-stone-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50/50'}`}>
                      <span className="me-3 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-current/20 text-xs font-black">{String.fromCharCode(65 + optionIndex)}</span>{option}
                    </button>;
                  })}
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
                  <button type="button" disabled={currentIndex === 0} onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))} className="min-h-11 rounded-xl border border-stone-200 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40">{isDari ? 'پرسش قبلی' : 'Previous'}</button>
                  <button type="button" onClick={toggleFlag} aria-pressed={flagged.has(currentQuestion.id)} className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-bold ${flagged.has(currentQuestion.id) ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-stone-200 text-slate-700'}`}>{flagged.has(currentQuestion.id) ? (isDari ? 'علامت بازبینی شد' : 'Flagged for review') : copy.flagged}</button>
                  <button type="button" disabled={currentIndex === examQuestions.length - 1} onClick={() => setCurrentIndex((index) => Math.min(examQuestions.length - 1, index + 1))} className="min-h-11 rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">{isDari ? 'پرسش بعدی' : 'Next question'}</button>
                </div>
              </article>

              <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-4 shadow-sm" aria-label={isDari ? 'فهرست پرسش‌ها' : 'Question navigator'}>
                <div className="flex items-center justify-between gap-2"><h2 className="font-black">{isDari ? 'فهرست پرسش‌ها' : 'Question navigator'}</h2><span className="text-xs text-slate-500">{flagged.size} {isDari ? 'بازبینی' : 'flagged'}</span></div>
                <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
                  {examQuestions.map((question, index) => {
                    const isCurrent = index === currentIndex;
                    const isAnswered = answers[question.id] !== undefined;
                    const isFlagged = flagged.has(question.id);
                    return <button key={question.id} type="button" onClick={() => setCurrentIndex(index)} aria-label={`${isDari ? 'پرسش' : 'Question'} ${index + 1}${isAnswered ? (isDari ? '، پاسخ داده شده' : ', answered') : ''}${isFlagged ? (isDari ? '، علامت‌گذاری شده' : ', flagged') : ''}`} aria-current={isCurrent ? 'step' : undefined} className={`relative min-h-10 rounded-lg border text-sm font-extrabold ${isCurrent ? 'border-[#0F4C81] bg-[#0F4C81] text-white' : isAnswered ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-stone-200 bg-white text-slate-700'}`}>
                      {index + 1}{isFlagged && <span aria-hidden="true" className="absolute -end-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500" />}
                    </button>;
                  })}
                </div>
                <button type="button" onClick={requestSubmit} className="mt-4 min-h-12 w-full rounded-xl bg-[#0F4C81] px-4 py-3 text-sm font-extrabold text-white">{copy.submit}</button>
                {confirmSubmit && <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3" role="alertdialog" aria-labelledby="submit-confirm-title">
                  <h3 id="submit-confirm-title" className="font-bold">{isDari ? `${unansweredCount} پرسش بی‌پاسخ است.` : `${unansweredCount} question(s) are unanswered.`}</h3>
                  <p className="mt-1 text-xs leading-5">{isDari ? 'می‌توانید به پرسش‌ها برگردید یا همین حالا پاسخ‌ها را ثبت کنید.' : 'You can return to them or submit your answers now.'}</p>
                  <div className="mt-3 flex gap-2"><button type="button" onClick={() => { setConfirmSubmit(false); setCurrentIndex(examQuestions.findIndex((question) => answers[question.id] === undefined)); }} className="min-h-10 rounded-lg border border-amber-300 bg-white px-3 text-xs font-bold">{isDari ? 'بازبینی' : 'Review'}</button><button type="button" onClick={() => { setSubmitted(true); setConfirmSubmit(false); }} className="min-h-10 rounded-lg bg-amber-800 px-3 text-xs font-bold text-white">{isDari ? 'ثبت نهایی' : 'Submit anyway'}</button></div>
                </div>}
              </aside>
            </div>}
          </section>
        ) : (
          <section className="mt-5 space-y-4">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0F4C81]">{isDari ? 'نتیجهٔ آزمون تمرینی' : 'PRACTICE TEST RESULTS'}</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <div><h1 className="text-3xl font-black">{copy.estimate}: <span dir="ltr">{estimate}</span></h1><p className="mt-2 text-sm leading-6 text-slate-600">{copy.disclaimer}</p></div>
                <div className="rounded-2xl bg-blue-50 px-5 py-3 text-center"><p className="text-xs font-bold text-[#0F4C81]">{copy.score}</p><p className="mt-1 text-3xl font-black text-[#0F4C81]">{score}<span className="text-base text-slate-500"> / {examQuestions.length}</span></p></div>
              </div>
              <p className="mt-4 text-sm text-slate-600">{isDari ? 'برآورد بر اساس پاسخ‌های این نمونه و عبور پیوسته از باندهاست؛ جایگزین ارزیابی رسمی نیست.' : 'The estimate uses this sample and consecutive band progression; it is not a formal assessment.'}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {skills.map(({ skill, correct, total }) => <div key={skill} className="rounded-xl border border-stone-200 p-3">
                  <div className="flex items-center justify-between gap-3 text-sm"><span className="font-bold">{examSkills[skill][lang]}</span><span className="font-extrabold tabular-nums">{correct}/{total}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#0F4C81]" style={{ width: `${total ? (correct / total) * 100 : 0}%` }} /></div>
                </div>)}
              </div>
              <div className="mt-6 rounded-2xl bg-[#F8FAFC] p-4 sm:p-5">
                <h2 className="text-lg font-black">{isDari ? 'سطح فعال' : 'Active learning level'}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">{isDari ? 'این انتخاب فقط سطح پیشنهادی را تنظیم می‌کند؛ درس‌های تکمیل‌شده و XP دست‌نخورده می‌مانند.' : 'This changes your selected starting level only. Completed lessons and XP remain untouched.'}</p>
                <button type="button" disabled={applyState === 'saving' || applyState === 'saved' || authState === 'checking' || authState === 'unavailable'} onClick={() => void applyEstimatedLevel()} className="mt-4 min-h-12 w-full rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                  {applyState === 'saving' ? copy.applying : applyState === 'saved' ? (isDari ? 'سطح ثبت شد' : 'Level saved') : copy.apply}
                </button>
                {authState === 'unavailable' && <p role="alert" className="mt-3 text-sm text-rose-700">{copy.sessionError}</p>}
                {applyState === 'saved' && <p role="status" className="mt-3 text-sm font-semibold text-emerald-800">{copy.applied}</p>}
                {applyState === 'error' && <p role="alert" className="mt-3 text-sm text-rose-700">{copy.applyError}</p>}
              </div>
            </div>

            <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7" aria-labelledby="answer-review-heading">
              <h2 id="answer-review-heading" className="text-2xl font-black">{copy.review}</h2>
              <div className="mt-4 space-y-3">
                {examQuestions.map((question, index) => {
                  const selectedIndex = answers[question.id];
                  const isCorrect = selectedIndex === question.correctIndex;
                  return <details key={question.id} className="rounded-xl border border-stone-200 p-4">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 font-bold marker:content-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100">
                      <span>{isDari ? `پرسش ${index + 1} · ${examSkills[question.skill].prs}` : `Question ${index + 1} · ${examSkills[question.skill].en}`}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs ${isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>{isCorrect ? (isDari ? 'درست' : 'Correct') : (isDari ? 'نیاز به بازبینی' : 'Review')}</span>
                    </summary>
                    <p className="mt-3 text-sm leading-6">{question.prompt[lang]}</p>
                    {question.passage && <p dir="ltr" className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-start text-sm leading-7">{question.passage}</p>}
                    <p className="mt-3 text-sm"><b>{isDari ? 'پاسخ شما:' : 'Your answer:'}</b> <span dir="ltr">{selectedIndex === undefined ? (isDari ? 'بی‌پاسخ' : 'Unanswered') : question.options[selectedIndex]}</span></p>
                    <p className="mt-1 text-sm"><b>{isDari ? 'پاسخ درست:' : 'Correct answer:'}</b> <span dir="ltr">{question.options[question.correctIndex]}</span></p>
                    <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm leading-6 text-slate-800">{question.explanation[lang]}</p>
                  </details>;
                })}
              </div>
            </section>
            <div className="flex flex-wrap gap-3"><Link href={`/learning-path/${estimate}`} className="inline-flex min-h-11 items-center rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-bold text-white">{isDari ? 'دیدن مسیر پیشنهادی' : `Explore ${estimate} path`}</Link><button type="button" onClick={() => { setStarted(false); setSubmitted(false); setCurrentIndex(0); setAnswers({}); setFlagged(new Set()); setRemainingSeconds(examDurationSeconds); setApplyState('idle'); }} className="min-h-11 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold">{isDari ? 'شروع دوباره' : 'Start again'}</button></div>
          </section>
        )}
      </div>
    </main>
  );
}
