'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import AccountMenu from '@/components/AccountMenu';
import ConversationPractice from '@/components/ConversationPractice';
import HomepageExperience from '@/components/HomepageExperience';
import { learningLevelCopy, learningLevels, type LearningLevel } from '@/lib/learning-level';
import { getGuestLearningLevel, getGuestProgressForHomepage, getGuestProgressServerSnapshot, saveGuestLearningLevel, subscribeGuestProgress } from '@/lib/guest-progress';
import type { SkillDiagnosis } from '@/lib/skill-diagnosis';

interface LessonSummary {
  id: string;
  level: string;
  order: number;
  titleFa: string;
  titlePrs: string;
  titleTr: string;
  exerciseCount: number;
  isRequired: boolean;
  prerequisiteLessonIds: string[];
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
  const requiredLessons = new Map(lessons.filter((lesson) => lesson.isRequired).map((lesson) => [lesson.id, lesson]));
  const completed = [...requiredLessons.keys()].filter((lessonId) => completedIds.has(lessonId)).length;
  const total = requiredLessons.size;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : null };
}

interface Props {
  modules: ModuleSummary[];
  pathTitle: { titlePrs: string; titleEn: string } | null;
  reviewDueCount: number | null;
  completedLessonIds: string[];
  currentExerciseIndex: number;
  currentExerciseCount: number;
  pathVersionId: string | null;
  selectedLevel: LearningLevel;
  isExploringLevel: boolean;
  hasExplicitLevelQuery: boolean;
  publishedLevels: LearningLevel[] | null;
  publishedLessonCounts: Partial<Record<LearningLevel, number>>;
  lastCompletedLesson: { id: string; titleFa: string; titlePrs: string; titleTr: string } | null;
  isAuthenticated: boolean;
  learningDashboard: boolean;
  dataUnavailable: boolean;
  skillDiagnosis: SkillDiagnosis | null;
}

const levelInteractiveCopy: Record<LearningLevel, {
  builderTitle: { prs: string; en: string };
  stem: string;
  suffixes: Array<{ text: string; active: boolean }>;
  meaning: { prs: string; en: string };
}> = {
  A1: { builderTitle: { prs: 'ماشین زنده‌ی پسوندساز', en: 'Live suffix builder' }, stem: 'Ev', suffixes: [{ text: 'ler', active: true }, { text: 'im', active: true }, { text: 'de', active: true }], meaning: { prs: 'در خانه‌هایم', en: 'In my houses' } },
  A2: { builderTitle: { prs: 'ساختن عبارت سفر', en: 'Build a travel phrase' }, stem: 'Otobüs', suffixes: [{ text: 'le', active: true }, { text: 'git', active: true }, { text: 'iyorum', active: false }], meaning: { prs: 'با اتوبوس می‌روم', en: 'I go by bus' } },
  B1: { builderTitle: { prs: 'ساختن عبارت تجربه', en: 'Build an experience phrase' }, stem: 'Türkçe', suffixes: [{ text: 'yi', active: true }, { text: 'öğren', active: true }, { text: 'iyorum', active: false }], meaning: { prs: 'ترکی یاد می‌گیرم', en: 'I am learning Turkish' } },
  B2: { builderTitle: { prs: 'ساختن عبارت استدلالی', en: 'Build an argument' }, stem: 'Ancak', suffixes: [{ text: 'veri', active: true }, { text: 'göster', active: true }, { text: 'meli', active: false }], meaning: { prs: 'داده‌ها باید تحلیل شود', en: 'The data should be analysed' } },
  C1: { builderTitle: { prs: 'ساختن عبارت آکادمیک', en: 'Build an academic phrase' }, stem: 'Araştırma', suffixes: [{ text: 'nın', active: true }, { text: 'bulgu', active: true }, { text: 'ları', active: false }], meaning: { prs: 'یافته‌های پژوهش', en: 'Research findings' } },
  C2: { builderTitle: { prs: 'ساختن عبارت بلاغی', en: 'Build a rhetorical phrase' }, stem: 'Metin', suffixes: [{ text: 'sel', active: true }, { text: 'kanıt', active: true }, { text: 'larla', active: false }], meaning: { prs: 'با شواهد متنی', en: 'With textual evidence' } },
};

const levelSkillObjectives: Record<LearningLevel, Record<'listening' | 'speaking' | 'reading' | 'writing', { en: string; prs: string }>> = {
  A1: {
    listening: { en: 'Follow short, clearly spoken everyday dialogues.', prs: 'گفت‌وگوهای کوتاه و روشن روزمره را دنبال کن.' },
    speaking: { en: 'Introduce yourself and make a simple request.', prs: 'خودت را معرفی کن و یک درخواست ساده داشته باش.' },
    reading: { en: 'Understand familiar words, signs, and short messages.', prs: 'واژه‌های آشنا، تابلوها و پیام‌های کوتاه را بفهم.' },
    writing: { en: 'Write basic personal details and simple sentences.', prs: 'اطلاعات شخصی و جمله‌های ساده بنویس.' },
  },
  A2: {
    listening: { en: 'Catch key details in familiar daily conversations.', prs: 'جزئیات اصلی گفت‌وگوهای آشنای روزمره را بگیر.' },
    speaking: { en: 'Describe routines, past events, and near-future plans.', prs: 'روال روزانه، رویداد گذشته و برنامهٔ آینده را شرح بده.' },
    reading: { en: 'Read short practical texts about travel and daily life.', prs: 'متن‌های کاربردی کوتاه دربارهٔ سفر و زندگی روزمره بخوان.' },
    writing: { en: 'Connect simple ideas in a short message or paragraph.', prs: 'ایده‌های ساده را در پیام یا بند کوتاه پیوند بده.' },
  },
  B1: {
    listening: { en: 'Identify main points and reasons in clear speech.', prs: 'نکته‌های اصلی و دلیل‌ها را در گفتار روشن پیدا کن.' },
    speaking: { en: 'Narrate an experience and explain an opinion.', prs: 'تجربه‌ای را روایت کن و نظرت را توضیح بده.' },
    reading: { en: 'Understand the main ideas of familiar factual texts.', prs: 'ایده‌های اصلی متن‌های واقعی و آشنا را بفهم.' },
    writing: { en: 'Write connected paragraphs about familiar topics.', prs: 'دربارهٔ موضوع‌های آشنا بندهای پیوسته بنویس.' },
  },
  B2: {
    listening: { en: 'Follow extended discussion and distinguish viewpoints.', prs: 'بحث طولانی را دنبال و دیدگاه‌ها را از هم جدا کن.' },
    speaking: { en: 'Support a position with reasons and examples.', prs: 'از دیدگاهت با دلیل و نمونه پشتیبانی کن.' },
    reading: { en: 'Interpret demanding texts on concrete and abstract topics.', prs: 'متن‌های دشوار دربارهٔ موضوع‌های عینی و انتزاعی را تفسیر کن.' },
    writing: { en: 'Organize a clear argument with relevant evidence.', prs: 'استدلالی روشن را با شواهد مرتبط سامان بده.' },
  },
  C1: {
    listening: { en: 'Track implicit meaning and shifts in complex speech.', prs: 'معنای ضمنی و تغییرهای گفتار پیچیده را دنبال کن.' },
    speaking: { en: 'Present nuanced ideas fluently in formal contexts.', prs: 'ایده‌های ظریف را روان و رسمی ارائه کن.' },
    reading: { en: 'Interpret demanding academic and professional texts.', prs: 'متن‌های دشوار دانشگاهی و حرفه‌ای را تفسیر کن.' },
    writing: { en: 'Produce structured writing with precise register.', prs: 'نوشته‌ای ساختارمند با لحن دقیق تولید کن.' },
  },
  C2: {
    listening: { en: 'Understand subtle distinctions across complex speech.', prs: 'تمایزهای ظریف را در گفتار پیچیده درک کن.' },
    speaking: { en: 'Express precise ideas flexibly for different audiences.', prs: 'ایده‌های دقیق را متناسب با مخاطبان گوناگون بیان کن.' },
    reading: { en: 'Interpret nuanced literary, academic, and rhetorical texts.', prs: 'متن‌های ادبی، دانشگاهی و بلاغیِ ظریف را تفسیر کن.' },
    writing: { en: 'Develop sophisticated analysis with controlled style.', prs: 'تحلیلی پیشرفته با سبکی سنجیده بنویس.' },
  },
};

function CEFRLevelNavigation({ selectedLevel, publishedLevels, publishedLessonCounts, lang, isPreviewing }: { selectedLevel: LearningLevel; publishedLevels: LearningLevel[] | null; publishedLessonCounts: Partial<Record<LearningLevel, number>>; lang: 'prs' | 'en'; isPreviewing: boolean }) {
  return <section aria-labelledby="cefr-navigation-title" className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-wide text-sky-800">{lang === 'prs' ? 'از مبتدی تا تسلط' : 'FROM BEGINNER TO PROFICIENCY'}</p><h2 id="cefr-navigation-title" className="mt-1 text-2xl font-black leading-tight sm:text-3xl">{lang === 'prs' ? 'مسیرهای شش‌گانهٔ CEFR' : 'Choose your Turkish level'}</h2></div>
      <Link href="/learning-paths" className="inline-flex min-h-11 items-center rounded-lg px-2 font-bold text-[#0F4C81] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">{lang === 'prs' ? 'همهٔ مسیرها' : 'All learning paths'} →</Link>
    </div>
    <div className="flex snap-x gap-2 overflow-x-auto pb-2">
      {learningLevels.map((level) => {
        const available = publishedLevels?.includes(level) ?? false;
        const current = level === selectedLevel;
        return <Link key={level} href={`/learning-path/${level}`} aria-current={current ? 'page' : undefined} className={`flex min-w-36 snap-start flex-1 flex-col rounded-xl border p-3 text-start transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 sm:min-w-0 sm:p-4 ${current ? 'border-[#0F4C81] bg-sky-50 ring-1 ring-[#0F4C81]' : 'border-stone-200 bg-white hover:border-sky-500'}`}>
          <span className="flex items-center justify-between gap-2"><span dir="ltr" className="text-lg font-black text-slate-950">{level}</span><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${publishedLevels === null ? 'bg-slate-300' : available ? 'bg-emerald-500' : 'bg-[#E05A47]'}`} /></span>
          <span className="mt-1 text-xs font-bold text-slate-800">{learningLevelCopy[level][lang]}</span>
          <span className="mt-1 text-[11px] leading-4 text-slate-600">{publishedLevels === null ? (lang === 'prs' ? 'وضعیت نامشخص' : 'Status unavailable') : available ? (lang === 'prs' ? `${publishedLessonCounts[level]} درس منتشرشده` : `${publishedLessonCounts[level]} lessons`) : (lang === 'prs' ? 'به‌زودی' : 'Coming soon')}</span>
          {current && <span className="mt-2 text-[10px] font-extrabold uppercase tracking-wide text-[#0F4C81]">{isPreviewing ? (lang === 'prs' ? 'پیش‌نمایش' : 'Previewing') : (lang === 'prs' ? 'سطح من' : 'My level')}</span>}
        </Link>;
      })}
    </div>
  </section>;
}
export default function LandingClient({ modules, pathTitle, reviewDueCount, completedLessonIds, currentExerciseIndex, currentExerciseCount, pathVersionId, selectedLevel, isExploringLevel, hasExplicitLevelQuery, publishedLevels, publishedLessonCounts, lastCompletedLesson, isAuthenticated, learningDashboard, dataUnavailable, skillDiagnosis }: Props) {
  const { lang } = useLanguage();
  const router = useRouter();
  const [levelError, setLevelError] = useState<string | null>(null);
  const [isChangingLevel, setIsChangingLevel] = useState(false);
  const [suffixSelection, setSuffixSelection] = useState<{ level: LearningLevel; suffixes: string[] } | null>(null);
  const guestProgress = useSyncExternalStore(subscribeGuestProgress, getGuestProgressForHomepage, getGuestProgressServerSnapshot);
  const guestSelectedLevel = guestProgress.selectedLevel ?? guestProgress.placementLevel ?? null;
  const guestCompletedLessonIds = guestProgress.completedLessonIds;
  const guestInProgressLessons = guestProgress.inProgressLessons;
  const isRTL = lang === 'prs';
  const isPreviewingLevel = isAuthenticated ? isExploringLevel : hasExplicitLevelQuery && guestSelectedLevel !== selectedLevel;
  const showLearningDashboard = isAuthenticated || learningDashboard || hasExplicitLevelQuery;

  useEffect(() => {
    if (isAuthenticated) return;
    const guestLevel = getGuestLearningLevel();
    if (!hasExplicitLevelQuery && guestLevel && guestLevel !== selectedLevel) {
      router.replace(`${learningDashboard ? '/learn' : '/'}?level=${guestLevel}`);
    }
  }, [hasExplicitLevelQuery, isAuthenticated, learningDashboard, router, selectedLevel]);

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

  const lessons = modules.flatMap((module) => module.units.flatMap((unit) => unit.lessons)).map((lesson) => ({
    ...lesson,
    isLocked: lesson.prerequisiteLessonIds.some((prerequisiteId) => !completedLessonSet.has(prerequisiteId)),
  }));
  const requiredLessonIds = [...new Set(lessons.filter((lesson) => lesson.isRequired).map((lesson) => lesson.id))];
  const effectiveCompletedLessonIds = isAuthenticated ? completedLessonIds : guestCompletedLessonIds;
  const completedLessonSet = new Set(effectiveCompletedLessonIds);
  const lessonHref = (lessonId: string) => `/lesson/${lessonId}${pathVersionId ? `?pathVersion=${pathVersionId}` : ''}`;
  const firstRequiredLesson = lessons.find((lesson) => lesson.isRequired && !lesson.isLocked);
  const firstLessonHref = firstRequiredLesson ? lessonHref(firstRequiredLesson.id) : '/learning-paths';
  const requiredProgress = getRequiredLessonProgress(lessons, completedLessonSet);
  const completedCount = showLearningDashboard ? requiredProgress.completed : 0;
  const pathProgress = showLearningDashboard ? requiredProgress.percent : null;
  const currentLesson = lessons.find((lesson) => lesson.isRequired && !completedLessonSet.has(lesson.id) && !lesson.isLocked);
  const pathComplete = showLearningDashboard && requiredLessonIds.length > 0 && completedCount === requiredLessonIds.length;
  const noLevelContent = !dataUnavailable && requiredLessonIds.length === 0;
  const levelLabel = learningLevelCopy[selectedLevel][lang === 'prs' ? 'prs' : 'en'];
  const localizedPathTitle = pathTitle
    ? (lang === 'prs' ? pathTitle.titlePrs : pathTitle.titleEn)
    : null;
  const currentGuestProgress = currentLesson ? guestInProgressLessons[currentLesson.id] : undefined;
  const activeExerciseIndex = isAuthenticated ? currentExerciseIndex : currentGuestProgress?.currentStep ?? 0;
  const activeExerciseCount = isAuthenticated ? currentExerciseCount : currentLesson?.exerciseCount ?? 0;
  const lessonProgress = showLearningDashboard && activeExerciseCount
    ? Math.min(100, Math.round((activeExerciseIndex / activeExerciseCount) * 100))
    : null;
  const pathHref = pathVersionId ? `/learning-path/${selectedLevel}` : '/learning-paths';
  const skillCards = (['listening', 'speaking', 'reading', 'writing'] as const).map((id) => ({
    id,
    title: ({ listening: { prs: 'شنیداری', en: 'Listening' }, speaking: { prs: 'گفتاری', en: 'Speaking' }, reading: { prs: 'خواندن', en: 'Reading' }, writing: { prs: 'نوشتن', en: 'Writing' } })[id][lang],
    description: levelSkillObjectives[selectedLevel][id][lang],
    href: id === 'speaking' && showLearningDashboard ? '#speaking-practice' : currentLesson ? `${lessonHref(currentLesson.id)}&skill=${id.toUpperCase()}` : '/learning-paths',
  }));
  const activeLevelWidget = levelInteractiveCopy[selectedLevel];
  const selectedSuffixes = suffixSelection?.level === selectedLevel
    ? suffixSelection.suffixes
    : activeLevelWidget.suffixes.filter((suffix) => suffix.active).map((suffix) => suffix.text);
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

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen w-full min-w-0 bg-[#F9FAFB] text-slate-900 selection:bg-blue-200 selection:text-blue-900">
      <header className="sticky top-0 z-20 border-b border-blue-200/80 bg-[#e8f0f8]/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:py-4">
          <Link href="/" aria-label="Türkçe Plus home" className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
            <div dir="ltr" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C81] text-lg font-black text-white shadow-sm">T+</div>
            <div><span dir="ltr" className="block text-lg font-extrabold leading-none tracking-tight">Türkçe Plus</span><span className="mt-1 hidden text-xs text-stone-600 sm:block">{lang === 'prs' ? 'آموزش مدرن ترکی استانبولی' : 'Modern Istanbul Turkish'}</span></div>
          </Link>
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <nav aria-label={lang === 'prs' ? 'پیمایش اصلی' : 'Main navigation'}>
              <Link href="/learning-paths" className="inline-flex min-h-10 items-center rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 transition hover:border-blue-400 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
                {lang === 'prs' ? 'همهٔ مسیرها' : 'All paths'}
              </Link>
            </nav>
            <LanguageSwitcher />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl min-w-0 space-y-14 px-4 py-8 sm:space-y-20 sm:py-12">
        <section aria-labelledby="homepage-hero-title" className="grid overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-[0_24px_70px_-44px_rgba(30,41,59,.45)] lg:grid-cols-[1.02fr_.98fr]">
          <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#0F4C81]">TÜRKÇE PLUS <span aria-hidden="true">·</span> {lang === 'prs' ? 'از نخستین واژه تا گفت‌وگوی روان' : 'A more human way to learn Turkish'}</p>
            <h1 id="homepage-hero-title" className="mt-5 max-w-xl text-4xl font-black leading-[1.08] tracking-[-.04em] text-slate-950 sm:text-5xl lg:text-6xl">{lang === 'prs' ? 'ترکی واقعی را، پسوند به پسوند یاد بگیرید.' : 'Master real Turkish, suffix by suffix.'}</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">{lang === 'prs' ? 'با درس‌های ساختارمند CEFR از A1 تا C2، به دری/فارسی یا انگلیسی یاد بگیرید.' : 'Learn with a clear CEFR path from A1 to C2, in Dari/Persian or English.'}</p>
            <div className="mt-7 flex w-full flex-wrap gap-3">
              <Link href={currentLesson ? lessonHref(currentLesson.id) : firstLessonHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#0F4C81] px-5 py-3 font-extrabold text-white shadow-md shadow-blue-900/15 transition hover:bg-[#0b3b64] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{currentLesson && lessonProgress && lessonProgress > 0 ? (lang === 'prs' ? 'ادامهٔ یادگیری' : 'Continue learning') : (lang === 'prs' ? 'رایگان شروع کنید' : 'Start learning free')} <span className="ms-2" aria-hidden="true">{lang === 'prs' ? '←' : '→'}</span></Link>
              <Link href="#quick-preview" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-3 font-bold text-slate-800 transition hover:border-blue-400 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{lang === 'prs' ? 'دیدن نمونهٔ درس' : 'Explore a lesson preview'}</Link>
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-600"><span dir="ltr" className="font-black text-[#0F4C81]">{selectedLevel}</span> {lang === 'prs' ? '· سطح انتخاب‌شده' : '· your learning level'}{isPreviewingLevel ? ` · ${lang === 'prs' ? 'در حال پیش‌نمایش' : 'previewing'}` : ''}</p>
          </div>
          <div className="flex min-w-0 flex-col justify-center bg-[#F9FAFB] p-5 sm:p-7 lg:border-s lg:border-stone-200">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0F4C81]">{lang === 'prs' ? 'آزمایشگاه واژه و پسوند' : 'LIVE TURKISH WORD & SUFFIX LAB'}</p><p className="mt-1 text-sm font-bold text-slate-700">{lang === 'prs' ? 'ساختار واژه را با هر پسوند ببینید' : 'Build a word, suffix by suffix'}</p></div><button type="button" onClick={() => speakTurkish(`${activeLevelWidget.stem} ${activeLevelWidget.suffixes.filter((suffix) => selectedSuffixes.includes(suffix.text)).map((suffix) => suffix.text).join(' ')}`)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-stone-300 bg-white px-3 text-xs font-bold text-[#0F4C81] hover:border-sky-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">{lang === 'prs' ? '🔊 شنیدن' : '🔊 Listen'}</button></div>
            <div dir="ltr" className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex min-h-20 flex-wrap items-center justify-center gap-1 text-3xl font-black tracking-tight sm:text-4xl"><span>{activeLevelWidget.stem}</span>{activeLevelWidget.suffixes.filter((suffix) => selectedSuffixes.includes(suffix.text)).map((suffix) => <span key={suffix.text} className="rounded-lg bg-[#0F4C81] px-2 py-1 text-white">-{suffix.text}</span>)}</div>
              <p dir={isRTL ? 'rtl' : 'ltr'} aria-live="polite" className="mt-2 text-center text-sm font-semibold text-slate-700">{activeLevelWidget.meaning[lang]}</p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label={lang === 'prs' ? 'پسوندها را روشن یا خاموش کنید' : 'Toggle suffixes'}>{activeLevelWidget.suffixes.map((suffix, index) => { const active = selectedSuffixes.includes(suffix.text); return <button key={suffix.text} type="button" aria-pressed={active} onClick={() => setSuffixSelection({ level: selectedLevel, suffixes: active ? selectedSuffixes.filter((item) => item !== suffix.text) : [...selectedSuffixes, suffix.text] })} className={`min-h-11 rounded-xl border px-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 ${active ? 'border-[#0F4C81] bg-[#0F4C81] text-white' : 'border-stone-300 bg-white text-slate-700 hover:border-sky-500'}`}><span className="block text-[10px] opacity-75">{lang === 'prs' ? `پسوند ${index + 1}` : `SUFFIX ${index + 1}`}</span><span dir="ltr" className="font-mono">-{suffix.text}</span></button>; })}</div>
            <p className="mt-3 text-xs leading-5 text-slate-600">{lang === 'prs' ? 'پسوندها را انتخاب کنید تا ساخت واژه را ببینید.' : 'Toggle suffixes to see how Turkish words are built.'}</p>
          </div>        </section>
        {showLearningDashboard && (
        <>
        <section id="learning-path" aria-labelledby="resume-learning-title" className="rounded-3xl border-2 border-blue-200 bg-white p-5 shadow-[0_18px_48px_-32px_rgba(29,78,216,0.55)] sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#0F4C81]">{isPreviewingLevel ? (lang === 'prs' ? 'پیش‌نمایش مسیر' : 'EXPLORING THIS LEVEL') : (lang === 'prs' ? 'ادامهٔ یادگیری' : 'YOUR LEARNING JOURNEY')}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span dir="ltr" className="rounded-full bg-[#0F4C81] px-3 py-1.5 text-sm font-black text-white">{selectedLevel}</span>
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
              {lastCompletedLesson && (
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  <span className="font-bold">{lang === 'prs' ? 'آخرین درس:' : 'Last lesson:'}</span>{' '}
                  {lang === 'prs' ? lastCompletedLesson.titlePrs || lastCompletedLesson.titleFa : lastCompletedLesson.titleTr}
                  {currentLesson && <><span className="mx-2 text-slate-500" aria-hidden="true">{lang === 'prs' ? '←' : '→'}</span><span className="font-bold">{lang === 'prs' ? 'درس بعدی:' : 'Next lesson:'}</span>{' '}{lang === 'prs' ? currentLesson.titlePrs || currentLesson.titleFa : currentLesson.titleTr}</>}
                </p>
              )}
              {currentLesson && <p dir="ltr" className={`mt-1 text-sm font-medium text-slate-600 ${lang === 'prs' ? 'text-right' : 'text-left'}`}>
                {currentLesson.level} · {lang === 'prs' ? `درس ${currentLesson.order} · ${requiredLessonIds.length} درس الزامی` : `Lesson ${currentLesson.order} · ${requiredLessonIds.length} required lessons`}
              </p>}
              {currentLesson && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
                {lessonProgress !== null && <span>{lang === 'prs' ? 'پیشرفت این درس:' : 'Lesson progress:'} <strong className="font-black">{lessonProgress.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')}%</strong></span>}
                {pathProgress !== null && <span>{completedCount.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')} / {requiredLessonIds.length.toLocaleString(lang === 'prs' ? 'fa-AF' : 'en-US')} {lang === 'prs' ? 'درس الزامی تکمیل‌شده' : 'required lessons completed'} · {pathProgress}%</span>}
                {!isAuthenticated && <span>{lang === 'prs' ? 'برای ذخیرهٔ پیشرفت شخصی وارد حساب شوید.' : 'Sign in to save your personal progress.'}</span>}
              </div>}
              {dataUnavailable && <p role="status" className="mt-3 text-sm leading-6 text-amber-900">{lang === 'prs' ? 'پیشرفت یا محتوای آزمایشی نمایش داده نمی‌شود. کمی بعد دوباره تلاش کنید.' : 'No sample progress or curriculum is shown. Please try again shortly.'}</p>}
              {noLevelContent && <p className="mt-3 text-sm leading-6 text-slate-600">{lang === 'prs' ? `هنوز درس الزامی منتشرشده‌ای برای ${levelLabel} در دسترس نیست؛ پیشرفت این مسیر نامشخص است.` : `There are no published required lessons for ${levelLabel} yet, so path progress is unknown.`} <Link href="/learning-paths" className="font-bold text-[#0F4C81] underline">{lang === 'prs' ? 'دیدن همهٔ مسیرها' : 'Browse all paths'}</Link></p>}
              {pathProgress !== null && <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-blue-100" role="progressbar" aria-label={lang === 'prs' ? 'پیشرفت مسیر یادگیری' : 'Learning path progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pathProgress}>
                <div className="h-full rounded-full bg-[#0F4C81] transition-all" style={{ width: `${pathProgress}%` }} />
              </div>}
              {lessonProgress !== null && <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-blue-100" role="progressbar" aria-label={lang === 'prs' ? 'پیشرفت درس فعلی' : 'Current lesson progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={lessonProgress}>
                <div className="h-full rounded-full bg-[#0F4C81] transition-all" style={{ width: `${lessonProgress}%` }} />
              </div>}
            </div>
            <Link href={currentLesson ? lessonHref(currentLesson.id) : pathComplete && reviewDueCount && reviewDueCount > 0 ? '/review' : '/learning-paths'} className="inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F4C81] px-6 py-4 text-base font-black text-white shadow-[0_12px_24px_-12px_rgba(29,78,216,0.9)] transition hover:bg-[#0b3b64] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:w-auto">
              {currentLesson
                ? isPreviewingLevel
                  ? (lang === 'prs' ? 'پیش‌نمایش درس' : 'Preview lesson')
                  : lessonProgress !== null && lessonProgress > 0
                    ? (lang === 'prs' ? 'ادامهٔ درس' : 'Continue learning')
                    : (lang === 'prs' ? 'شروع یادگیری' : 'Start learning')
                : pathComplete
                  ? reviewDueCount && reviewDueCount > 0
                    ? (lang === 'prs' ? 'مرور واژگان' : 'Review vocabulary')
                    : (lang === 'prs' ? 'دیدن مسیرهای دیگر' : 'Explore other paths')
                  : (lang === 'prs' ? 'دیدن مسیرهای آماده' : 'Browse available paths')}
              <span aria-hidden="true">{lang === 'prs' ? '←' : '→'}</span>
            </Link>
            {isPreviewingLevel && <button type="button" onClick={() => void changeLevel(selectedLevel)} disabled={isChangingLevel} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-blue-300 bg-white px-4 py-3 text-sm font-bold text-blue-900 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:opacity-60 sm:w-auto">{lang === 'prs' ? `ثبت ${selectedLevel} به‌عنوان سطح من` : `Set ${selectedLevel} as my level`}</button>}
            {levelError && <p role="alert" className="w-full text-sm font-semibold text-red-800">{levelError}</p>}
          </div>
        </section>
        <CEFRLevelNavigation selectedLevel={selectedLevel} publishedLevels={publishedLevels} publishedLessonCounts={publishedLessonCounts} lang={lang} isPreviewing={isPreviewingLevel} />
        <section aria-label={lang === 'prs' ? 'ابزارهای تمرین سریع' : 'Quick practice tools'} className="grid gap-3 sm:grid-cols-3">
          <Link href="/review" className="flex min-h-20 items-center justify-between rounded-2xl border border-blue-200 bg-white p-4 shadow-sm transition hover:border-blue-500">
            <div><p className="text-xs font-bold text-[#0F4C81]">SRS</p><h2 className="mt-1 font-black">{lang === 'prs' ? 'مرور واژگان' : 'Vocabulary review'}</h2><p className="mt-1 text-xs text-slate-500">{reviewDueCount === null ? (lang === 'prs' ? 'بررسی واژه‌های آماده' : 'Check due words') : `${reviewDueCount} ${lang === 'prs' ? 'واژه موعددار' : 'due'}`}</p></div><span aria-hidden="true" className="text-2xl">🧠</span>
          </Link>
          <Link href="#speaking-practice" className="flex min-h-20 items-center justify-between rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm transition hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200">
            <div><p className="text-xs font-bold text-emerald-800">{selectedLevel} · {lang === 'prs' ? 'تمرین تعاملی' : 'LEVEL PRACTICE'}</p><h2 className="mt-1 font-black">{lang === 'prs' ? 'گفت‌وگو و پاسخ گفتاری' : 'Conversation practice'}</h2><p className="mt-1 text-xs font-medium text-slate-700">{lang === 'prs' ? 'موقعیت متناسب با سطح انتخابی' : 'A scenario for your selected level'}</p></div><span aria-hidden="true" className="text-2xl">🗣️</span>
          </Link>
          <Link href={pathHref} className="flex min-h-20 items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-blue-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
            <div><p className="text-xs font-bold text-slate-700">{selectedLevel} · {lang === 'prs' ? 'ترکی عمومی' : 'GENERAL TURKISH'}</p><h2 className="mt-1 font-black">{lang === 'prs' ? 'نقشهٔ درس‌ها' : 'Learning path'}</h2><p className="mt-1 text-xs font-medium text-slate-700">{pathVersionId ? (lang === 'prs' ? 'درس‌ها و واحدهای همین مسیر' : 'Lessons and units for this path') : (lang === 'prs' ? 'دیدن مسیرهای منتشرشده' : 'Explore published paths')}</p></div><span aria-hidden="true" className="text-2xl">🧭</span>
          </Link>
        </section>
        </>
        )}

        {showLearningDashboard && (
        <section id="learning-path-map" aria-labelledby="learning-path-title" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#0F4C81]">{selectedLevel} · {localizedPathTitle ?? (lang === 'prs' ? 'مسیر یادگیری' : 'Learning path')}</p>
              <h2 id="learning-path-title" className="mt-1 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{lang === 'prs' ? 'نقشهٔ مسیر یادگیری' : 'Your learning roadmap'}</h2>
            </div>
            <Link href={pathHref} className="text-sm font-bold text-[#0F4C81] underline underline-offset-4">{lang === 'prs' ? 'جزئیات مسیر ←' : 'Path details →'}</Link>
          </div>

          {modules.length > 0 ? (
            <div className="space-y-4">
              {modules.map((module, moduleIndex) => {
                const moduleLessons = module.units.flatMap((unit) => unit.lessons);
                const moduleProgress = getRequiredLessonProgress(moduleLessons, completedLessonSet);
                const modulePercent = showLearningDashboard ? moduleProgress.percent : null;

                return (
                  <article key={module.id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-slate-500">{lang === 'prs' ? `ماژول ${moduleIndex + 1}` : `MODULE ${moduleIndex + 1}`}</p>
                        <h3 className="mt-1 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{lang === 'prs' ? module.titlePrs || module.titleFa : module.titleEn || module.titleTr}</h3>
                      </div>
                      {modulePercent !== null && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#0F4C81]">{moduleProgress.completed}/{moduleProgress.total} · {modulePercent}%</span>}
                    </div>
                    {modulePercent !== null && <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={lang === 'prs' ? 'پیشرفت ماژول' : 'Module progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={modulePercent}><div className="h-full rounded-full bg-blue-600" style={{ width: `${modulePercent}%` }} /></div>}

                    <div className={`mt-4 grid gap-3 ${module.units.length === 1 ? 'lg:grid-cols-1' : 'lg:grid-cols-2'}`}>
                      {module.units.map((unit, unitIndex) => {
                        const unitProgress = getRequiredLessonProgress(unit.lessons, completedLessonSet);
                        const unitPercent = showLearningDashboard ? unitProgress.percent : null;

                        return (
                          <section key={unit.id} className="rounded-2xl border border-stone-200 bg-[#F9FAFB] p-4">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-bold text-slate-500">{lang === 'prs' ? `واحد ${unitIndex + 1}` : `UNIT ${unitIndex + 1}`}</p>
                                <h4 className="mt-1 font-extrabold">{lang === 'prs' ? unit.titlePrs || unit.titleFa : unit.titleEn || unit.titleTr}</h4>
                              </div>
                              {unitPercent !== null && <span className="text-xs font-bold text-[#0F4C81]">{unitProgress.completed}/{unitProgress.total} · {unitPercent}%</span>}
                            </div>
                            <ul className="mt-3 space-y-2">
                              {unit.lessons.map((lesson) => {
                                const isCompleted = showLearningDashboard && completedLessonSet.has(lesson.id);
                                const isCurrent = currentLesson?.id === lesson.id;
                                const isLocked = lesson.prerequisiteLessonIds.some((prerequisiteId) => !completedLessonSet.has(prerequisiteId));
                                return (
                                  <li key={lesson.id}>
                                    {isLocked ? <div aria-disabled="true" className="flex min-h-14 items-center gap-3 rounded-xl border border-stone-200 bg-slate-100 px-3 py-3 text-slate-700">
                                      <span dir="ltr" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-xs font-black">{lesson.order}</span>
                                      <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{lang === 'prs' ? lesson.titlePrs || lesson.titleFa : lesson.titleTr}</span><span className="mt-1 block text-xs font-semibold">{lang === 'prs' ? 'پس از تکمیل پیش‌نیازها باز می‌شود' : 'Locked until prerequisites are complete'}</span></span><span aria-hidden="true">🔒</span>
                                    </div> : <Link href={lessonHref(lesson.id)} className={`flex min-h-14 items-center gap-3 rounded-xl border bg-white px-3 py-3 transition hover:border-blue-400 ${isCurrent ? 'border-blue-300 ring-2 ring-blue-100' : 'border-stone-200'}`}>
                                      <span dir="ltr" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-black ${isCompleted ? 'bg-[#0F4C81] text-white' : 'bg-slate-100 text-slate-700'}`}>{isCompleted ? '✓' : lesson.order}</span>
                                      <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{lang === 'prs' ? lesson.titlePrs || lesson.titleFa : lesson.titleTr}</span>{lang === 'prs' && <span dir="ltr" className="mt-1 block text-left text-xs font-medium text-slate-700">{lesson.titleTr}</span>}</span>
                                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">{lesson.isRequired ? (lang === 'prs' ? 'الزامی' : 'Required') : (lang === 'prs' ? 'اختیاری' : 'Optional')}</span>
                                    </Link>}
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


        {showLearningDashboard && <section id="speaking-practice" className="scroll-mt-24 rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
          <details>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-2 font-black text-slate-900 outline-none focus-visible:ring-4 focus-visible:ring-blue-200">{lang === 'prs' ? 'پیش‌نمایش مکالمهٔ همین سطح' : `Try ${['A1', 'A2'].includes(selectedLevel) ? 'an' : 'a'} ${selectedLevel} conversation preview`}<span aria-hidden="true" className="text-emerald-800">＋</span></summary>
            <div className="mt-4"><ConversationPractice level={selectedLevel} isAuthenticated={isAuthenticated} /></div>
          </details>
        </section>}

        {!showLearningDashboard && (
        <>
        <CEFRLevelNavigation selectedLevel={selectedLevel} publishedLevels={publishedLevels} publishedLessonCounts={publishedLessonCounts} lang={lang} isPreviewing={isPreviewingLevel} />

        <section aria-label={lang === 'prs' ? 'گام‌های یادگیری' : 'Learning steps'} className="rounded-2xl border border-stone-200 bg-white px-4 py-4 shadow-sm sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:divide-x sm:divide-stone-200">
            {([
              { number: '01', prs: 'یک درس کوتاه', en: 'Start with a short lesson', detailPrs: 'واژه و مکالمه‌ی تازه', detailEn: 'Learn words and dialogue' },
              { number: '02', prs: 'تمرین و ارزیابی', en: 'Practice and check', detailPrs: 'تمرین تعاملی و مرور', detailEn: 'Interactive practice and review' },
              { number: '03', prs: 'پیگیری پیشرفت', en: 'Track your progress', detailPrs: 'XP و درس‌های تکمیل‌شده', detailEn: 'XP and completed lessons' },
            ] as const).map((step) => <div key={step.number} className="flex items-start gap-3 sm:px-4 first:sm:ps-0 last:sm:pe-0"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-black text-[#0F4C81]">{step.number}</span><div><h2 className="text-base font-bold text-slate-900">{step[lang]}</h2><p className="mt-1 text-sm leading-5 text-slate-600">{lang === 'prs' ? step.detailPrs : step.detailEn}</p></div></div>)}
          </div>
        </section>
        </>
        )}

        <HomepageExperience lang={lang} level={selectedLevel} skills={skillCards} isAuthenticated={isAuthenticated} continuationHref={currentLesson ? lessonHref(currentLesson.id) : pathHref} skillDiagnosis={skillDiagnosis} dataUnavailable={dataUnavailable} />
      </main>
    </div>
  );
}
