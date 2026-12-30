'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import AccountMenu from '@/components/AccountMenu';
import ConversationPractice from '@/components/ConversationPractice';
import { learningLevelCopy, learningLevels, type LearningLevel } from '@/lib/learning-level';
import { saveGuestLearningLevel } from '@/lib/guest-progress';

interface LessonSummary {
  id: string;
  level: string;
  order: number;
  titleFa: string;
  titlePrs: string;
  titleTr: string;
  exerciseCount: number;
  isRequired: boolean;
}

interface UnitSummary {
  id: string;
  titleFa: string;
  titlePrs: string;
  titleEn: string;
  titleTr: string;
  lessons: LessonSummary[];
}

interface ModuleSummary {
  id: string;
  titleFa: string;
  titlePrs: string;
  titleEn: string;
  titleTr: string;
  units: UnitSummary[];
}

function getRequiredLessonProgress(lessons: LessonSummary[], completedIds: ReadonlySet<string>) {
  const requiredLessons = lessons.filter((lesson) => lesson.isRequired);
  const completed = requiredLessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const total = requiredLessons.length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : null };
}

interface Props {
  modules: ModuleSummary[];
  pathTitle: { titlePrs: string; titleEn: string } | null;
  vocabCount: number | null;
  reviewDueCount: number | null;
  completedLessonIds: string[];
  currentExerciseIndex: number;
  currentExerciseCount: number;
  pathVersionId: string | null;
  selectedLevel: LearningLevel;
  isAuthenticated: boolean;
  learningDashboard: boolean;
  dataUnavailable: boolean;
}

const streetComparisons = [
  { formal: 'Ne yapıyorsun?', spoken: 'Napıyosun?', prs: 'چه کار می‌کنی؟', en: 'What are you doing?' },
  { formal: 'Bir dakika bekle, geliyorum.', spoken: 'Bi dakka bekle, geliyom.', prs: 'یک دقیقه صبر کن، می‌آیم.', en: 'Wait a minute, I am coming.' },
  { formal: 'Bilmiyorum, sormam lazım.', spoken: 'Bilmiyom, sormam lazım.', prs: 'نمی‌دانم، باید بپرسم.', en: 'I don’t know, I need to ask.' },
];

const sharedWords = [
  { tr: 'Kitap', prs: 'کتاب', en: 'Book', warning: false },
  { tr: 'Misafir', prs: 'مهمان / مسافر', en: 'Guest', warning: false },
  { tr: 'Çay', prs: 'چای', en: 'Tea', warning: false },
  { tr: 'Hasta', prs: 'مریض / بیمار (نه خسته!)', en: 'Sick (false friend)', warning: true },
];

const levelInteractiveCopy: Record<LearningLevel, {
  builderTitle: { prs: string; en: string };
  stem: string;
  suffixes: Array<{ text: string; active: boolean }>;
  meaning: { prs: string; en: string };
}> = {
  A1: { builderTitle: { prs: 'ماشین زنده‌ی پسوندساز', en: 'Live suffix builder' }, stem: 'Ev', suffixes: [{ text: 'ler', active: true }, { text: 'im', active: true }, { text: 'de', active: false }], meaning: { prs: 'در خانه‌ام', en: 'In my house' } },
  A2: { builderTitle: { prs: 'ساختن عبارت سفر', en: 'Build a travel phrase' }, stem: 'Otobüs', suffixes: [{ text: 'le', active: true }, { text: 'git', active: true }, { text: 'iyorum', active: false }], meaning: { prs: 'با اتوبوس می‌روم', en: 'I go by bus' } },
  B1: { builderTitle: { prs: 'ساختن عبارت تجربه', en: 'Build an experience phrase' }, stem: 'Türkçe', suffixes: [{ text: 'yi', active: true }, { text: 'öğren', active: true }, { text: 'iyorum', active: false }], meaning: { prs: 'ترکی یاد می‌گیرم', en: 'I am learning Turkish' } },
  B2: { builderTitle: { prs: 'ساختن عبارت استدلالی', en: 'Build an argument' }, stem: 'Ancak', suffixes: [{ text: 'veri', active: true }, { text: 'göster', active: true }, { text: 'meli', active: false }], meaning: { prs: 'داده‌ها باید تحلیل شود', en: 'The data should be analysed' } },
  C1: { builderTitle: { prs: 'ساختن عبارت آکادمیک', en: 'Build an academic phrase' }, stem: 'Araştırma', suffixes: [{ text: 'nın', active: true }, { text: 'bulgu', active: true }, { text: 'ları', active: false }], meaning: { prs: 'یافته‌های پژوهش', en: 'Research findings' } },
  C2: { builderTitle: { prs: 'ساختن عبارت بلاغی', en: 'Build a rhetorical phrase' }, stem: 'Metin', suffixes: [{ text: 'sel', active: true }, { text: 'kanıt', active: true }, { text: 'larla', active: false }], meaning: { prs: 'با شواهد متنی', en: 'With textual evidence' } },
};

const levelStreetCopy: Record<LearningLevel, Array<{ formal: string; spoken: string; prs: string; en: string }>> = {
  A1: streetComparisons,
  A2: [
    { formal: 'Yarın sinemaya gidebilir miyiz?', spoken: 'Yarın sinemaya gidebilir miyiz?', prs: 'فردا می‌توانیم برویم سینما؟', en: 'Could we go to the cinema tomorrow?' },
    { formal: 'Otobüs saat kaçta kalkıyor?', spoken: 'Otobüs kaçta kalkıyo?', prs: 'اتوبوس چه ساعتی حرکت می‌کند؟', en: 'What time does the bus leave?' },
  ],
  B1: [
    { formal: 'Geçen hafta yeni bir kursa başladım.', spoken: 'Geçen hafta bi kursa başladım.', prs: 'هفتهٔ گذشته دورهٔ جدیدی شروع کردم.', en: 'I started a new course last week.' },
    { formal: 'Bu olayı nasıl yorumluyorsunuz?', spoken: 'Bu olayı nasıl yorumluyosunuz?', prs: 'این اتفاق را چگونه تفسیر می‌کنید؟', en: 'How do you interpret this event?' },
  ],
  B2: [
    { formal: 'Teknolojinin eğitimdeki rolünü tartışabiliriz.', spoken: 'Teknolojinin eğitimdeki rolünü tartışabiliriz.', prs: 'می‌توانیم نقش فناوری در آموزش را بحث کنیم.', en: 'We can discuss the role of technology in education.' },
    { formal: 'Veriler bu görüşü destekliyor olsa da istisnalar var.', spoken: 'Veriler bu görüşü destekliyo olsa da istisnalar var.', prs: 'هرچند داده‌ها این نظر را تأیید می‌کنند، موارد استثنایی وجود دارد.', en: 'Although the data supports this view, there are exceptions.' },
  ],
  C1: [
    { formal: 'Araştırmanın bulguları varsayımları sorgulamaya değerdir.', spoken: 'Araştırmanın bulguları varsayımları sorgulamaya değerdir.', prs: 'یافته‌های پژوهش ارزش پرسش از فرضیه‌ها را دارند.', en: 'The findings warrant questioning the assumptions.' },
    { formal: 'Kurumsal sorumluluk bireysel tercihlerden önce gelir.', spoken: 'Kurumsal sorumluluk bireysel tercihlerden önce gelir.', prs: 'مسئولیت سازمانی بر ترجیح‌های فردی مقدم است.', en: 'Institutional responsibility precedes individual preferences.' },
  ],
  C2: [
    { formal: 'Metnin ikircikli üslubu niyetin tamamen açık olmadığını gösterir.', spoken: 'Metnin ikircikli üslubu niyetin tamamen açık olmadığını gösterir.', prs: 'سبک دوپهلوی متن نشان می‌دهد قصد کاملاً آشکار نیست.', en: 'The text’s ambiguous style suggests that the intention is not fully explicit.' },
    { formal: 'Alt metin yüzeydeki anlatının ötesine geçer.', spoken: 'Alt metin yüzeydeki anlatının ötesine geçer.', prs: 'متن ضمنی فراتر از روایت سطحی می‌رود.', en: 'The subtext extends beyond the surface narrative.' },
  ],
};

const levelSharedWordCopy: Record<LearningLevel, Array<{ tr: string; prs: string; en: string; warning: boolean }>> = {
  A1: sharedWords,
  A2: [
    { tr: 'Otobüs', prs: 'اتوبوس', en: 'Bus', warning: false },
    { tr: 'Uçak', prs: 'هواپیما', en: 'Plane', warning: false },
    { tr: 'Rezervasyon', prs: 'رزرو', en: 'Reservation', warning: false },
  ],
  B1: [
    { tr: 'Deneyim', prs: 'تجربه', en: 'Experience', warning: false },
    { tr: 'Amaç', prs: 'هدف', en: 'Purpose', warning: false },
    { tr: 'Öneri', prs: 'پیشنهاد', en: 'Suggestion', warning: false },
  ],
  B2: [
    { tr: 'Bağlam', prs: 'زمینه / بافتار', en: 'Context', warning: false },
    { tr: 'Varsayım', prs: 'فرضیه', en: 'Assumption', warning: false },
    { tr: 'Sav', prs: 'ادعا / استدلال', en: 'Claim', warning: false },
  ],
  C1: [
    { tr: 'Bulgular', prs: 'یافته‌ها', en: 'Findings', warning: false },
    { tr: 'Sorgulamak', prs: 'پرسش و بررسی کردن', en: 'To question', warning: false },
    { tr: 'Sorumluluk', prs: 'مسئولیت', en: 'Responsibility', warning: false },
  ],
  C2: [
    { tr: 'Alt metin', prs: 'متن ضمنی', en: 'Subtext', warning: false },
    { tr: 'İkircikli', prs: 'دوپهلو / مبهم', en: 'Ambiguous', warning: false },
    { tr: 'Üslup', prs: 'سبک بیان', en: 'Style', warning: false },
  ],
};

const goalCopy = {
  daily: { prs: 'برای مکالمه‌های روزمره از سلام و معرفی شروع کن.', en: 'Start with greetings and introductions for everyday conversations.', href: '/lesson/a1-01' },
  tomer: { prs: 'درس‌های سطح‌بندی‌شده را قدم‌به‌قدم پیش برو و گرامر را تمرین کن.', en: 'Follow the level-based lessons and practice grammar step by step.', href: '/lesson/a1-01' },
  travel: { prs: 'واژه‌ها و عبارت‌های کاربردی سفر را با الفبا و مکالمه تمرین کن.', en: 'Practice useful travel phrases with the alphabet and dialogues.', href: '/alphabet' },
};

export default function LandingClient({ modules, pathTitle, vocabCount, reviewDueCount, completedLessonIds, currentExerciseIndex, currentExerciseCount, pathVersionId, selectedLevel, isAuthenticated, learningDashboard, dataUnavailable }: Props) {
  const { lang } = useLanguage();
  const router = useRouter();
  const [isSpokenMode, setIsSpokenMode] = useState(false);
  const [levelError, setLevelError] = useState<string | null>(null);
  const [isChangingLevel, setIsChangingLevel] = useState(false);
  const selectedGoal: keyof typeof goalCopy = 'daily';
  const isRTL = lang === 'prs';
  const showLearningDashboard = isAuthenticated || learningDashboard;

  function speakTurkish(text: string) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  async function changeLevel(level: LearningLevel) {
    setLevelError(null);
    setIsChangingLevel(true);
    try {
      if (isAuthenticated) {
        const response = await fetch('/api/user/learning-level', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedLevel: level, selectionReason: 'current_knowledge' }),
        });
        if (!response.ok) {
          setLevelError(lang === 'prs' ? 'ذخیرهٔ سطح انجام نشد. دوباره تلاش کنید.' : 'Could not save your level. Please try again.');
          return;
        }
      } else {
        saveGuestLearningLevel(level);
      }
      router.push(`${learningDashboard ? '/learn' : '/'}?level=${level}`);
    } catch {
      setLevelError(lang === 'prs' ? 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.' : 'Could not reach the server. Please try again.');
    } finally {
      setIsChangingLevel(false);
    }
  }

  const copy = lang === 'prs'
    ? { start: 'شروع رایگان یادگیری', lab: 'آزمایشگاه الفبا و تلفظ 🔊', builder: 'ماشین زنده‌ی پسوندساز', plural: 'جمع', possessive: 'مالکیت من', location: 'مکان: در', review: 'مرور هوشمند واژگان', game: 'بازی سرعتی پسوندها', speak: 'شنیدن تلفظ 🔊' }
    : { start: 'Start learning free', lab: 'Alphabet & sound lab 🔊', builder: 'Live Turkish word builder', plural: 'Plural', possessive: 'Possessive', location: 'Location: in', review: 'Smart vocabulary review', game: 'Suffix speed game', speak: 'Listen 🔊' };

  const lessons = modules.flatMap((module) => module.units.flatMap((unit) => unit.lessons));
  const requiredLessonIds = lessons.filter((lesson) => lesson.isRequired).map((lesson) => lesson.id);
  const completedLessonSet = new Set(completedLessonIds);
  const lessonHref = (lessonId: string) => `/lesson/${lessonId}${pathVersionId ? `?pathVersion=${pathVersionId}` : ''}`;
  const firstRequiredLesson = lessons.find((lesson) => lesson.isRequired);
  const firstLessonHref = firstRequiredLesson ? lessonHref(firstRequiredLesson.id) : '/learning-paths';
  const selectedGoalCopy = goalCopy[selectedGoal];
  const selectedGoalLessonId = selectedGoalCopy.href.startsWith('/lesson/') ? selectedGoalCopy.href.slice('/lesson/'.length) : null;
  const selectedGoalHref = selectedGoalLessonId && lessons.some((lesson) => lesson.id === selectedGoalLessonId)
    ? lessonHref(selectedGoalLessonId)
    : firstLessonHref;
  const requiredProgress = getRequiredLessonProgress(lessons, completedLessonSet);
  const completedCount = isAuthenticated ? requiredProgress.completed : 0;
  const pathProgress = isAuthenticated ? requiredProgress.percent : null;
  const currentLesson = lessons.find((lesson) => lesson.isRequired && !completedLessonSet.has(lesson.id));
  const pathComplete = isAuthenticated && requiredLessonIds.length > 0 && completedCount === requiredLessonIds.length;
  const noLevelContent = !dataUnavailable && requiredLessonIds.length === 0;
  const levelLabel = learningLevelCopy[selectedLevel][lang === 'prs' ? 'prs' : 'en'];
  const localizedPathTitle = pathTitle
    ? (lang === 'prs' ? pathTitle.titlePrs : pathTitle.titleEn)
    : null;
  const lessonProgress = isAuthenticated && currentExerciseCount
    ? Math.min(100, Math.round((currentExerciseIndex / currentExerciseCount) * 100))
    : null;
  const remainingMinutes = Math.max(1, Math.ceil((currentExerciseCount - currentExerciseIndex) * 2));
  const pathHref = pathVersionId ? `/learning-path/${selectedLevel}` : '/learning-paths';
  const activeLevelWidget = levelInteractiveCopy[selectedLevel];
  const activeStreetCopy = levelStreetCopy[selectedLevel];
  const activeSharedWords = levelSharedWordCopy[selectedLevel];
  const currentLocation = currentLesson
    ? modules
        .map((module, moduleIndex) => ({
          module,
          moduleIndex,
          unit: module.units.find((unit) => unit.lessons.some((lesson) => lesson.id === currentLesson.id)),
          unitIndex: module.units.findIndex((unit) => unit.lessons.some((lesson) => lesson.id === currentLesson.id)),
        }))
        .find((location) => Boolean(location.unit)) ?? null
    : null;
  const completedInOrder = lessons.filter((lesson) => completedLessonSet.has(lesson.id));
  const lastCompletedLesson = completedInOrder.at(-1) ?? null;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen w-full min-w-0 bg-[#FAF9F6] text-slate-900 selection:bg-blue-200 selection:text-blue-900">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div dir="ltr" className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-lg font-black text-white shadow-sm">T+</div>
            <div><span dir="ltr" className="block text-lg font-extrabold leading-none tracking-tight">Türkçe Plus</span><span className="mt-1 hidden text-xs text-stone-600 sm:block">{lang === 'prs' ? 'آموزش مدرن ترکی استانبولی' : 'Modern Istanbul Turkish'}</span></div>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <Link href="/learning-paths" className="hidden rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-400 hover:text-blue-800 sm:inline-flex">
              {lang === 'prs' ? 'همهٔ مسیرها' : 'All paths'}
            </Link>
            <LanguageSwitcher />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl min-w-0 space-y-10 px-4 py-8 sm:space-y-12 sm:py-10">
        {showLearningDashboard && (
        <>
        <section id="learning-path" aria-labelledby="resume-learning-title" className="rounded-3xl border-2 border-blue-200 bg-white p-5 shadow-[0_18px_48px_-32px_rgba(29,78,216,0.55)] sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-blue-800">{lang === 'prs' ? 'ادامهٔ یادگیری' : 'CONTINUE LEARNING'}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span dir="ltr" className="rounded-full bg-blue-700 px-3 py-1.5 text-sm font-black text-white">{selectedLevel}</span>
                <label className="sr-only" htmlFor="dashboard-level-switcher">{lang === 'prs' ? 'تغییر سطح' : 'Change learning level'}</label>
                <select id="dashboard-level-switcher" value={selectedLevel} disabled={isChangingLevel} onChange={(event) => void changeLevel(event.target.value as LearningLevel)} className="min-h-10 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-wait disabled:opacity-70">
                  {learningLevels.map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
                <span className="text-sm font-bold text-slate-600">{lang === 'prs' ? 'سطح انتخابی' : 'Selected level'}: {levelLabel}</span>
                <span className="text-sm font-bold text-slate-500">·</span>
                <span className="text-sm font-bold text-slate-700">{localizedPathTitle ?? (lang === 'prs' ? `مسیر ترکی ${levelLabel}` : `${levelLabel} Turkish path`)}</span>
              </div>
              <h2 id="resume-learning-title" className="mt-1 text-2xl font-black leading-snug text-slate-950">
                {currentLesson
                  ? (lang === 'prs' ? currentLesson.titlePrs || currentLesson.titleFa : currentLesson.titleTr)
                  : pathComplete
                    ? (lang === 'prs' ? 'مسیر یادگیری را به پایان رساندی!' : 'You completed this learning path!')
                    : dataUnavailable
                      ? (lang === 'prs' ? 'اطلاعات مسیر فعلاً در دسترس نیست' : 'Learning path data is unavailable')
                      : (lang === 'prs' ? `محتوای سطح ${selectedLevel} در حال آماده‌سازی است` : `${selectedLevel} lessons are being prepared`)}
              </h2>
              {currentLocation?.unit && (
                <p className="mt-2 text-xs font-bold text-slate-600">
                  {lang === 'prs'
                    ? `ماژول ${currentLocation.moduleIndex + 1}: ${currentLocation.module.titlePrs || currentLocation.module.titleFa} · واحد ${currentLocation.unitIndex + 1}: ${currentLocation.unit.titlePrs || currentLocation.unit.titleFa}`
                    : `Module ${currentLocation.moduleIndex + 1}: ${currentLocation.module.titleEn || currentLocation.module.titleTr} · Unit ${currentLocation.unitIndex + 1}: ${currentLocation.unit.titleEn || currentLocation.unit.titleTr}`}
                </p>
              )}
              {lastCompletedLesson && currentLesson && (
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  <span className="font-bold">{lang === 'prs' ? 'آخرین درس:' : 'Last lesson:'}</span>{' '}
                  {lang === 'prs' ? lastCompletedLesson.titlePrs || lastCompletedLesson.titleFa : lastCompletedLesson.titleTr}
                  <span className="mx-2 text-stone-300" aria-hidden="true">{lang === 'prs' ? '←' : '→'}</span>
                  <span className="font-bold">{lang === 'prs' ? 'درس بعدی:' : 'Next lesson:'}</span>{' '}
                  {lang === 'prs' ? currentLesson.titlePrs || currentLesson.titleFa : currentLesson.titleTr}
                </p>
              )}
              {currentLesson && <p dir="ltr" className={`mt-1 text-sm font-medium text-slate-600 ${lang === 'prs' ? 'text-right' : 'text-left'}`}>
                {currentLesson.level} · {lang === 'prs' ? `درس ${currentLesson.order} · ${requiredLessonIds.length} درس الزامی` : `Lesson ${currentLesson.order} · ${requiredLessonIds.length} required lessons`}
              </p>}
              {currentLesson && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
                {lessonProgress !== null && <span>{lang === 'prs' ? 'پیشرفت این درس:' : 'Lesson progress:'} <strong className="font-black">{lessonProgress.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')}%</strong></span>}
                {currentExerciseCount > 0 && <span>{lang === 'prs' ? 'زمان تقریبی:' : 'About:'} <strong className="font-black">{remainingMinutes.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')} {lang === 'prs' ? 'دقیقه' : 'min'}</strong></span>}
                {pathProgress !== null && <span>{completedCount.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')} / {requiredLessonIds.length.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')} {lang === 'prs' ? 'درس الزامی تکمیل‌شده' : 'required lessons completed'} · {pathProgress}%</span>}
                {!isAuthenticated && <span>{lang === 'prs' ? 'برای ذخیرهٔ پیشرفت شخصی وارد حساب شوید.' : 'Sign in to save your personal progress.'}</span>}
              </div>}
              {dataUnavailable && <p role="status" className="mt-3 text-sm leading-6 text-amber-900">{lang === 'prs' ? 'پیشرفت یا محتوای آزمایشی نمایش داده نمی‌شود. کمی بعد دوباره تلاش کنید.' : 'No sample progress or curriculum is shown. Please try again shortly.'}</p>}
              {noLevelContent && <p className="mt-3 text-sm leading-6 text-slate-600">{lang === 'prs' ? `هنوز درس الزامی منتشرشده‌ای برای ${levelLabel} در دسترس نیست؛ پیشرفت این مسیر نامشخص است.` : `There are no published required lessons for ${levelLabel} yet, so path progress is unknown.`} <Link href="/learning-paths" className="font-bold text-blue-800 underline">{lang === 'prs' ? 'دیدن همهٔ مسیرها' : 'Browse all paths'}</Link></p>}
              {pathProgress !== null && <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-blue-100" role="progressbar" aria-label={lang === 'prs' ? 'پیشرفت مسیر یادگیری' : 'Learning path progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pathProgress}>
                <div className="h-full rounded-full bg-blue-700 transition-all" style={{ width: `${pathProgress}%` }} />
              </div>}
              {lessonProgress !== null && <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-blue-100" role="progressbar" aria-label={lang === 'prs' ? 'پیشرفت درس فعلی' : 'Current lesson progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={lessonProgress}>
                <div className="h-full rounded-full bg-blue-700 transition-all" style={{ width: `${lessonProgress}%` }} />
              </div>}
            </div>
            <Link href={currentLesson ? lessonHref(currentLesson.id) : pathComplete ? '/review' : firstLessonHref} className="inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-4 text-base font-black text-white shadow-[0_12px_24px_-12px_rgba(29,78,216,0.9)] transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:w-auto">
              {currentLesson
                ? (lang === 'prs' ? 'ادامهٔ درس' : 'Continue lesson')
                : pathComplete
                  ? (lang === 'prs' ? 'مرور واژگان' : 'Review vocabulary')
                  : (lang === 'prs' ? 'دیدن مسیرهای آماده' : 'Browse available paths')}
              <span aria-hidden="true">{lang === 'prs' ? '←' : '→'}</span>
            </Link>
          </div>
        </section>
        <section aria-label={lang === 'prs' ? 'ابزارهای تمرین سریع' : 'Quick practice tools'} className="grid gap-3 sm:grid-cols-3">
          <Link href="/review" className="flex min-h-20 items-center justify-between rounded-2xl border border-blue-200 bg-white p-4 shadow-sm transition hover:border-blue-500">
            <div><p className="text-xs font-bold text-blue-700">SRS</p><h2 className="mt-1 font-black">{lang === 'prs' ? 'مرور واژگان' : 'Vocabulary review'}</h2><p className="mt-1 text-xs text-slate-500">{reviewDueCount === null ? (lang === 'prs' ? 'بررسی واژه‌های آماده' : 'Check due words') : `${reviewDueCount} ${lang === 'prs' ? 'واژه موعددار' : 'due'}`}</p></div><span aria-hidden="true" className="text-2xl">🧠</span>
          </Link>
          <Link href="/game" className="flex min-h-20 items-center justify-between rounded-2xl border border-orange-200 bg-white p-4 shadow-sm transition hover:border-orange-500">
            <div><p className="text-xs font-bold text-orange-700">{lang === 'prs' ? '۱۰ دقیقه' : '10 minutes'}</p><h2 className="mt-1 font-black">{lang === 'prs' ? 'بازی پسوندها' : 'Suffix game'}</h2></div><span aria-hidden="true" className="text-2xl">⚡</span>
          </Link>
          <Link href="/placement" className="flex min-h-20 items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-blue-500">
            <div><p className="text-xs font-bold text-slate-600">{lang === 'prs' ? '۵ دقیقه' : '5 minutes'}</p><h2 className="mt-1 font-black">{lang === 'prs' ? 'آزمون تعیین سطح' : 'Placement test'}</h2></div><span aria-hidden="true" className="text-2xl">🎯</span>
          </Link>
        </section>
        </>
        )}

        {showLearningDashboard && (
        <section id="learning-path-map" aria-labelledby="learning-path-title" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{selectedLevel} · {localizedPathTitle ?? (lang === 'prs' ? 'مسیر یادگیری' : 'Learning path')}</p>
              <h2 id="learning-path-title" className="mt-1 text-2xl font-black">{lang === 'prs' ? 'نقشهٔ مسیر یادگیری' : 'Your learning roadmap'}</h2>
            </div>
            <Link href={pathHref} className="text-sm font-bold text-blue-800 underline underline-offset-4">{lang === 'prs' ? 'جزئیات مسیر ←' : 'Path details →'}</Link>
          </div>

          {modules.length > 0 ? (
            <div className="space-y-4">
              {modules.map((module, moduleIndex) => {
                const moduleLessons = module.units.flatMap((unit) => unit.lessons);
                const moduleProgress = getRequiredLessonProgress(moduleLessons, completedLessonSet);
                const modulePercent = isAuthenticated ? moduleProgress.percent : null;

                return (
                  <article key={module.id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-slate-500">{lang === 'prs' ? `ماژول ${moduleIndex + 1}` : `MODULE ${moduleIndex + 1}`}</p>
                        <h3 className="mt-1 text-xl font-black">{lang === 'prs' ? module.titlePrs || module.titleFa : module.titleEn || module.titleTr}</h3>
                      </div>
                      {modulePercent !== null && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">{moduleProgress.completed}/{moduleProgress.total} · {modulePercent}%</span>}
                    </div>
                    {modulePercent !== null && <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={lang === 'prs' ? 'پیشرفت ماژول' : 'Module progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={modulePercent}><div className="h-full rounded-full bg-blue-600" style={{ width: `${modulePercent}%` }} /></div>}

                    <div className={`mt-4 grid gap-3 ${module.units.length === 1 ? 'lg:grid-cols-1' : 'lg:grid-cols-2'}`}>
                      {module.units.map((unit, unitIndex) => {
                        const unitProgress = getRequiredLessonProgress(unit.lessons, completedLessonSet);
                        const unitPercent = isAuthenticated ? unitProgress.percent : null;

                        return (
                          <section key={unit.id} className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-bold text-slate-500">{lang === 'prs' ? `واحد ${unitIndex + 1}` : `UNIT ${unitIndex + 1}`}</p>
                                <h4 className="mt-1 font-extrabold">{lang === 'prs' ? unit.titlePrs || unit.titleFa : unit.titleEn || unit.titleTr}</h4>
                              </div>
                              {unitPercent !== null && <span className="text-xs font-bold text-blue-800">{unitProgress.completed}/{unitProgress.total} · {unitPercent}%</span>}
                            </div>
                            <ul className="mt-3 space-y-2">
                              {unit.lessons.map((lesson) => {
                                const isCompleted = isAuthenticated && completedLessonSet.has(lesson.id);
                                const isCurrent = currentLesson?.id === lesson.id;
                                return (
                                  <li key={lesson.id}>
                                    <Link href={lessonHref(lesson.id)} className={`flex items-center gap-3 rounded-xl border bg-white p-3 transition hover:border-blue-400 ${isCurrent ? 'border-blue-300 ring-2 ring-blue-100' : 'border-stone-200'}`}>
                                      <span dir="ltr" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${isCompleted ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'}`}>{isCompleted ? '✓' : lesson.order}</span>
                                      <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-bold">{lang === 'prs' ? lesson.titlePrs || lesson.titleFa : lesson.titleTr}</span>
                                        {lang === 'prs' && <span dir="ltr" className="mt-1 block text-left text-xs text-stone-500">{lesson.titleTr}</span>}
                                      </span>
                                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">{lesson.isRequired ? (lang === 'prs' ? 'الزامی' : 'Required') : (lang === 'prs' ? 'اختیاری' : 'Optional')}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </section>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              {dataUnavailable
                ? (lang === 'prs' ? 'ساختار مسیر فعلاً بارگذاری نشد؛ پیشرفت ساختگی نمایش داده نمی‌شود.' : 'The path could not be loaded. No sample progress is shown.')
                : (lang === 'prs' ? `هنوز ماژول منتشرشده‌ای برای سطح ${selectedLevel} در دسترس نیست.` : `No published modules are available for ${selectedLevel} yet.`)}
              {' '}<Link href="/learning-paths" className="font-bold underline">{lang === 'prs' ? 'دیدن همهٔ مسیرها' : 'Browse all paths'}</Link>
            </p>
          )}
        </section>
        )}

        {showLearningDashboard && (
        <section aria-labelledby="skills-title" className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{lang === 'prs' ? 'مهارت‌های زبانی' : 'LANGUAGE SKILLS'}</p>
            <h2 id="skills-title" className="mt-1 text-xl font-black">{lang === 'prs' ? 'چهار مهارت، یک مسیر یادگیری' : 'Four skills, one learning path'}</h2>
          </div>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {([
              { id: 'listening', en: 'Listening', prs: 'شنیداری', icon: '🎧', detailEn: 'Hear and select the correct word or sentence', detailPrs: 'شنیدن و انتخاب واژه یا جملهٔ درست', targetEn: '1 listening check', targetPrs: '۱ بررسی شنیداری' },
              { id: 'speaking', en: 'Speaking', prs: 'گفتاری', icon: '🗣️', detailEn: 'Answer a prompt aloud and compare the response', detailPrs: 'پاسخ گفتاری به یک پرسش و مقایسهٔ پاسخ', targetEn: '1 spoken response', targetPrs: '۱ پاسخ گفتاری' },
              { id: 'reading', en: 'Reading', prs: 'خواندن', icon: '📖', detailEn: 'Understand a short text and answer its meaning', detailPrs: 'درک یک متن کوتاه و پاسخ به مفهوم آن', targetEn: '1 comprehension check', targetPrs: '۱ بررسی فهم خواندن' },
              { id: 'writing', en: 'Writing', prs: 'نوشتن', icon: '✍️', detailEn: 'Build a complete Turkish sentence from words', detailPrs: 'ساختن یک جملهٔ کامل ترکی از واژه‌ها', targetEn: '1 sentence activity', targetPrs: '۱ فعالیت جمله‌سازی' },
            ] as const).map((skill) => (
              <Link
                key={skill.id}
                href={currentLesson
                  ? `${lessonHref(currentLesson.id)}${lessonHref(currentLesson.id).includes('?') ? '&' : '?'}skill=${skill.id.toUpperCase()}`
                  : skill.id === 'listening'
                    ? '/alphabet'
                    : skill.id === 'speaking'
                      ? '#speaking-practice'
                      : skill.id === 'reading'
                        ? '/review'
                        : '/game'}
                className="group min-h-36 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-blue-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:p-5"
              >
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="text-2xl">{skill.icon}</span>
                  <div>
                    <h3 className="font-black group-hover:text-blue-800">{lang === 'prs' ? skill.prs : skill.en}</h3>
                    {lang === 'prs' && <p dir="ltr" className="text-xs text-stone-500">{skill.en}</p>}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{lang === 'prs' ? skill.detailPrs : skill.detailEn}</p>
                <p className="mt-3 text-xs font-bold text-blue-800">{lang === 'prs' ? skill.targetPrs : skill.targetEn}</p>
              </Link>
            ))}
          </div>
          <p className="text-xs leading-5 text-stone-500">{lang === 'prs' ? 'درصد پیشرفت مهارت‌ها تا فراهم‌شدن دادهٔ ارزیابی معتبر نمایش داده نمی‌شود.' : 'Skill progress percentages will appear only when reliable assessment data is available.'}</p>
        </section>
        )}

        {!showLearningDashboard && (
        <section className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">{lang === 'prs' ? 'مسیر روشن برای شروع یادگیری' : 'A clear path to get started'}</span>
            <h1 className="text-3xl font-black leading-tight text-slate-900 sm:text-4xl">{lang === 'prs' ? <>ترکی را از <span className="text-blue-700">امروز</span> شروع کن!</> : <>Start learning Turkish <span className="text-blue-700">today.</span></>}</h1>
            <p className="max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">{lang === 'prs' ? 'از درس‌های کوتاه و ساده شروع کن؛ واژه‌ها، تلفظ و مکالمه‌ی واقعی را قدم‌به‌قدم یاد بگیر.' : 'Begin with short, practical lessons and build your Turkish through vocabulary, pronunciation, and real dialogue.'}</p>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="hero-level-switcher" className="text-sm font-bold text-slate-800">{lang === 'prs' ? 'سطح شروع' : 'Starting level'}</label>
              <select id="hero-level-switcher" value={selectedLevel} disabled={isChangingLevel} onChange={(event) => void changeLevel(event.target.value as LearningLevel)} className="min-h-10 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-black text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-wait disabled:opacity-70">
                {learningLevels.map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
              <span className="text-sm font-bold text-slate-700">{levelLabel}</span>
              {levelError && <span role="alert" className="basis-full text-xs font-semibold text-red-800">{levelError}</span>}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={selectedGoalHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-6 py-3 text-sm font-black text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{copy.start} <span className="ms-2" aria-hidden="true">{isRTL ? '←' : '→'}</span></Link>
              <Link href="/placement" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-bold text-blue-800 transition hover:border-blue-500 hover:bg-blue-50">{lang === 'prs' ? 'تعیین سطح هوشمند · ۵ دقیقه' : 'Smart placement test · 5 min'}</Link>
            </div>
          </div>

          <section aria-label={copy.builder} className="min-w-0 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">{activeLevelWidget.builderTitle[lang === 'prs' ? 'prs' : 'en']}</span><button type="button" onClick={() => speakTurkish(`${activeLevelWidget.stem} ${activeLevelWidget.suffixes.map((suffix) => suffix.text).join(' ')}`)} className="rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-blue-50 hover:text-blue-800">{copy.speak}</button></div>
            <div dir="ltr" className="mb-5 rounded-2xl border border-dashed border-stone-300 bg-[#FAF9F6] px-4 py-7 text-center">
              <div className="flex flex-wrap items-center justify-center text-3xl font-black tracking-wide sm:text-4xl">
                <span>{activeLevelWidget.stem}</span>
                {activeLevelWidget.suffixes.map((suffix, index) => <span key={suffix.text} className={`ml-1 rounded-lg px-2 py-0.5 text-2xl sm:text-3xl ${index % 2 === 0 ? 'bg-orange-500 text-white' : 'bg-blue-600 text-white'}`}>{suffix.text}</span>)}
              </div>
              <div dir={isRTL ? 'rtl' : 'ltr'} className="mt-3 text-sm font-semibold text-stone-600">{activeLevelWidget.meaning[lang === 'prs' ? 'prs' : 'en']}</div>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {activeLevelWidget.suffixes.map((suffix, index) => <div key={suffix.text} className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-3 text-xs font-bold text-blue-900"><span>{lang === 'prs' ? `پسوند ${index + 1}` : `Suffix ${index + 1}`}</span><span dir="ltr" className="font-mono">-{suffix.text}</span></div>)}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-stone-500">{lang === 'prs' ? 'هر پسوند را روشن یا خاموش کنید و ببینید معنا چگونه تغییر می‌کند.' : 'Toggle suffixes to see how the word and its meaning change.'}</p>
          </section>
        </section>
        )}

        {!showLearningDashboard && (
        <>
        <section aria-labelledby="roadmap-title" className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-blue-800">{lang === 'prs' ? 'مسیر یادگیری' : 'YOUR ROADMAP'}</p>
              <h2 id="roadmap-title" className="mt-1 text-xl font-black text-slate-950">{lang === 'prs' ? 'از جمله‌های روزمره تا بیان نظر' : 'From everyday Turkish to confident discussion'}</h2>
            </div>
            <Link href="/learning-paths" className="text-sm font-bold text-blue-800 underline decoration-blue-300 underline-offset-4 hover:text-blue-950">{lang === 'prs' ? 'دیدن نقشهٔ کامل' : 'Explore all paths'}</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {([
              { level: 'A1', en: 'Build the basics', prs: 'پایه‌ها را بساز', detailEn: 'Introductions, numbers, and simple requests', detailPrs: 'معرفی، عددها و درخواست‌های ساده' },
              { level: 'A2', en: 'Handle daily life', prs: 'از پس کارهای روزمره بربیای', detailEn: 'Past events, travel, and everyday plans', detailPrs: 'گذشته، سفر و برنامه‌های روزانه' },
              { level: 'B1', en: 'Speak independently', prs: 'مستقل‌تر صحبت کن', detailEn: 'Tell stories, compare, and explain reasons', detailPrs: 'روایت، مقایسه و توضیح دلیل' },
              { level: 'B2', en: 'Make your case', prs: 'از دیدگاهت دفاع کن', detailEn: 'Build arguments and communicate formally', detailPrs: 'استدلال و ارتباط رسمی' },
            ] as const).map((step) => <button key={step.level} type="button" onClick={() => void changeLevel(step.level)} className={`rounded-2xl border p-4 text-start transition hover:border-blue-500 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 ${selectedLevel === step.level ? 'border-blue-500 bg-white shadow-sm' : 'border-blue-100 bg-white/70'}`}>
              <span dir="ltr" className="inline-flex rounded-lg bg-blue-700 px-2.5 py-1 text-xs font-black text-white">{step.level}</span>
              <h3 className="mt-3 text-base font-black text-slate-950">{step[lang]}</h3>
              <p className="mt-1 text-sm leading-5 text-slate-700">{lang === 'prs' ? step.detailPrs : step.detailEn}</p>
            </button>)}
          </div>
        </section>

        <section aria-label={lang === 'prs' ? 'گام‌های یادگیری' : 'Learning steps'} className="rounded-2xl border border-stone-200 bg-white px-4 py-4 shadow-sm sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:divide-x sm:divide-stone-200">
            {([
              { number: '01', prs: 'یک درس کوتاه', en: 'Start with a short lesson', detailPrs: 'واژه و مکالمه‌ی تازه', detailEn: 'Learn words and dialogue' },
              { number: '02', prs: 'تمرین و ارزیابی', en: 'Practice and check', detailPrs: 'تمرین تعاملی و مرور', detailEn: 'Interactive practice and review' },
              { number: '03', prs: 'پیگیری پیشرفت', en: 'Track your progress', detailPrs: 'XP و درس‌های تکمیل‌شده', detailEn: 'XP and completed lessons' },
            ] as const).map((step) => <div key={step.number} className="flex items-start gap-3 sm:px-4 first:sm:ps-0 last:sm:pe-0"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-black text-blue-700">{step.number}</span><div><h2 className="text-base font-bold text-slate-900">{step[lang]}</h2><p className="mt-1 text-sm leading-5 text-slate-600">{lang === 'prs' ? step.detailPrs : step.detailEn}</p></div></div>)}
          </div>
        </section>

        <div className="space-y-5 rounded-3xl border border-blue-100 bg-blue-50/70 p-4 sm:p-6">
        <section aria-label={lang === 'prs' ? 'پیش‌نمایش تمرین‌ها' : 'Exercise previews'} className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{lang === 'prs' ? 'پیش‌نمایش کوتاه' : 'QUICK PREVIEW'}</p>
            <h2 className="mt-1 text-xl font-black">{lang === 'prs' ? 'تمرین‌های تعاملی همین‌جا را آزمایش کن' : 'Try a quick practice preview'}</h2>
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold text-blue-700">SOKAK DİLİ</p><h2 className="mt-1 text-xl font-black">{lang === 'prs' ? 'ترکی کتابی و گفتاری' : 'Textbook and spoken Turkish'}</h2></div><button type="button" role="switch" aria-checked={isSpokenMode} onClick={() => setIsSpokenMode((value) => !value)} className={`rounded-xl px-3 py-2 text-xs font-bold transition ${isSpokenMode ? 'bg-orange-100 text-orange-800' : 'bg-stone-100 text-stone-700'}`}>{isSpokenMode ? (lang === 'prs' ? 'گفتاری ✓' : 'Spoken ✓') : (lang === 'prs' ? 'نمایش گفتاری' : 'Show spoken')}</button></div>
            <div className="mt-4 space-y-3">{activeStreetCopy.map((line) => <div key={line.formal} className="rounded-2xl bg-[#FAF9F6] p-4"><p dir="ltr" className="text-left text-sm font-bold text-slate-900">{isSpokenMode ? line.spoken : line.formal}</p>            <div className="mt-2 flex items-center justify-between gap-3"><p dir={isRTL ? 'rtl' : 'ltr'} className={`text-xs text-slate-700 ${isRTL ? 'text-right' : 'text-left'}`}>{line[lang]}</p><button type="button" onClick={() => speakTurkish(isSpokenMode ? line.spoken : line.formal)} aria-label={lang === 'prs' ? `پخش جمله: ${isSpokenMode ? line.spoken : line.formal}` : `Play sentence: ${isSpokenMode ? line.spoken : line.formal}`} title={lang === 'prs' ? 'شنیدن تلفظ ترکی' : 'Listen to Turkish'} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm transition hover:bg-blue-50">🔊</button></div>{isSpokenMode && <p dir="ltr" className="mt-2 text-left text-xs font-medium text-slate-700">{lang === 'prs' ? 'کتابی: ' : 'Formal: '}{line.formal}</p>}</div>)}</div>
          </article>

          <article className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold text-orange-700">{lang === 'prs' ? 'واژه‌های مشترک' : 'SHARED VOCABULARY'}</p><h2 className="mt-1 text-xl font-black">{lang === 'prs' ? 'واژه‌هایی که آشنا به نظر می‌رسند' : 'Words that may look familiar'}</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{activeSharedWords.map((word) => <div key={word.tr} className={`rounded-2xl border p-4 ${word.warning ? 'border-amber-200 bg-amber-50' : 'border-stone-200 bg-[#FAF9F6]'}`}><div dir="ltr" className="text-lg font-black">{word.tr}</div><div className="mt-1 text-sm text-slate-700">{word[lang]}</div>{word.warning && <div className="mt-2 text-xs font-bold text-amber-900">{lang === 'prs' ? 'به معنی خسته نیست' : 'Not “tired”'}</div>}</div>)}</div>
          </article>
        </section>

        <div id="speaking-practice" className="scroll-mt-24">
          <ConversationPractice level={selectedLevel} isAuthenticated={isAuthenticated} />
        </div>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/alphabet" className="group flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-blue-500"><div><span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">{lang === 'prs' ? 'قدم اول' : 'FIRST STEP'}</span><h2 className="mt-2 text-lg font-bold group-hover:text-blue-700">{lang === 'prs' ? 'الفبا و راهنمای تلفظ ترکی' : 'Turkish alphabet and pronunciation'}</h2><p className="mt-1 text-xs font-medium text-slate-700">{lang === 'prs' ? 'حروف و صداهای ترکی را بشنوید' : 'Listen to Turkish letters and sounds'}</p></div><span className="text-3xl">🔤</span></Link>
          <Link href="/review" className="group flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-blue-500"><div><span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">SRS</span><h2 className="mt-2 text-lg font-bold group-hover:text-blue-700">{copy.review}</h2><p className="mt-1 text-xs font-medium text-slate-700">{dataUnavailable ? (lang === 'prs' ? 'اطلاعات موقتاً در دسترس نیست' : 'Data temporarily unavailable') : reviewDueCount === null ? (lang === 'prs' ? `${vocabCount ?? 0} واژه در مجموعه` : `${vocabCount ?? 0} words in the collection`) : (lang === 'prs' ? `${reviewDueCount} واژه موعد مرور` : `${reviewDueCount} words due for review`)}</p></div><span className="text-3xl">🧠</span></Link>
          <Link href="/game" className="group flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-orange-400"><div><span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">{lang === 'prs' ? '۳۰ ثانیه · واکنش سریع' : '30 seconds · quick reaction'}</span><h2 className="mt-2 text-lg font-bold group-hover:text-orange-700">{copy.game}</h2><p className="mt-1 text-xs font-medium text-slate-700">{lang === 'prs' ? 'هماهنگی واکه‌ها را با بازی تمرین کن.' : 'Practice vowel harmony with a quick game.'}</p></div><span className="text-3xl">⚡</span></Link>
        </section>
        </>
        )}

      </main>
      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">Türkçe Plus · {lang === 'prs' ? 'ترکی را قدم‌به‌قدم بیاموزید' : 'Learn Turkish step by step'}</footer>
    </div>
  );
}
