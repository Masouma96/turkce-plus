'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/components/LanguageProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import LearningLevelPicker from '@/components/LearningLevelPicker';
import { learningLevelReasonCopy, learningLevelReasons, type LearningLevel, type LearningLevelReason } from '@/lib/learning-level';
import { parseLearningLevelQuery } from '@/lib/learning-level-policy';
import { getGuestLearningLevel, syncGuestProgressAfterAuth } from '@/lib/guest-progress';

export default function AuthForm({ availableLevels }: { availableLevels: LearningLevel[] | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const urlLevel = parseLearningLevelQuery(searchParams.getAll('level'));
  const validUrlLevel: LearningLevel | null = urlLevel.valid ? urlLevel.level : null;
  const [mode, setMode] = useState<'login' | 'register'>(validUrlLevel ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(urlLevel.valid ? '' : (isDari ? 'سطح موجود در نشانی معتبر نیست. از A1 تا C2 انتخاب کنید.' : 'The level in this link is invalid. Choose a level from A1 to C2.'));
  const [pending, setPending] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<LearningLevel | null>(validUrlLevel);
  const [selectionReason, setSelectionReason] = useState<LearningLevelReason | null>(validUrlLevel ? 'current_knowledge' : null);
  const [levelConfirmation, setLevelConfirmation] = useState<{ currentLevel: LearningLevel; requestedLevel: LearningLevel } | null>(null);

  function changeMode(nextMode: 'login' | 'register') {
    setMode(nextMode);
    setError('');
    setLevelConfirmation(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const levelChoice = submitter?.dataset.levelChoice;
    const confirmLevelChange = levelChoice === 'change';
    const keepCurrentLevel = levelChoice === 'keep';
    if (!urlLevel.valid) {
      setError(isDari ? 'سطح موجود در نشانی معتبر نیست. از A1 تا C2 انتخاب کنید.' : 'The level in this link is invalid. Choose a level from A1 to C2.');
      return;
    }
    if (mode === 'register' && (!selectedLevel || !selectionReason)) {
      setError(isDari ? 'لطفاً سطح و دلیل انتخاب خود را مشخص کنید.' : 'Choose a learning level and tell us why it fits.');
      return;
    }
    if (confirmLevelChange && !selectionReason) {
      setError(isDari ? 'دلیل تغییر سطح را انتخاب کنید.' : 'Choose a reason for changing your level.');
      return;
    }
    setPending(true);
    setError('');
    try {
      const response = await fetch(`/api/auth/${mode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          name,
          selectedLevel: keepCurrentLevel ? null : selectedLevel ?? (mode === 'login' ? getGuestLearningLevel() : null),
          selectionReason,
          confirmLevelChange,
        }),
      });
      const result = await response.json() as { error?: string; code?: string; currentLevel?: LearningLevel; requestedLevel?: LearningLevel };
      if (!response.ok) {
        if (response.status === 409 && result.code === 'LEVEL_CHANGE_CONFIRMATION_REQUIRED' && result.currentLevel && result.requestedLevel) {
          setLevelConfirmation({ currentLevel: result.currentLevel, requestedLevel: result.requestedLevel });
          setSelectionReason(null);
          return;
        }
        const message = response.status === 409
          ? (isDari ? 'با این ایمیل قبلاً حساب ساخته شده است؛ وارد شوید.' : 'An account with this email already exists. Sign in instead.')
          : response.status === 401
            ? (isDari ? 'ایمیل یا گذرواژه درست نیست.' : 'Email or password is incorrect.')
            : response.status === 400
              ? mode === 'register'
                ? (isDari ? 'ایمیل، گذرواژه و انتخاب سطح و دلیل را بررسی کنید.' : result.error || 'Check your registration details, including your level and reason.')
                : (isDari ? 'ایمیل یا گذرواژه را بررسی کنید؛ گذرواژه باید دست‌کم ۱۰ نویسه داشته باشد.' : 'Check your email and password. Passwords need at least 10 characters.')
              : (isDari ? 'درخواست انجام نشد. کمی بعد دوباره تلاش کنید.' : result.error || 'Request failed. Please try again.');
        setError(message);
        return;
      }
      setLevelConfirmation(null);
      await syncGuestProgressAfterAuth();
      router.push('/learn');
      router.refresh();
    } catch {
      setError(isDari ? 'اتصال برقرار نشد. دوباره تلاش کنید.' : 'Could not connect. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f5fa] px-4 py-6 sm:py-10" dir={isDari ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-blue-700"><span aria-hidden="true">{isDari ? '→' : '←'}</span>{isDari ? 'بازگشت به صفحهٔ اصلی' : 'Back to home'}</Link>
          <LanguageSwitcher />
        </div>

        <section className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_80px_-38px_rgba(15,23,42,0.35)] md:min-h-[610px] md:grid-cols-2">
          <aside className="relative isolate overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-7 text-white sm:p-10 md:flex md:flex-col md:justify-between">
            <div aria-hidden="true" className="absolute -left-20 -top-20 -z-10 h-64 w-64 rounded-full border border-white/10" />
            <div aria-hidden="true" className="absolute -bottom-28 -right-20 -z-10 h-80 w-80 rounded-full border border-white/10" />
            <div>
              <Link href="/" className="inline-flex items-center gap-3">
                <span dir="ltr" className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lg font-black">T+</span>
                <span dir="ltr" className="text-lg font-extrabold tracking-tight">Türkçe Plus</span>
              </Link>
              <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-blue-200">{isDari ? 'یادگیری که ادامه پیدا می‌کند' : 'Learning that stays with you'}</p>
              <h2 className="mt-3 max-w-sm text-3xl font-black leading-tight sm:text-4xl">{isDari ? 'هر درس، یک قدم به ترکی روان‌تر.' : 'Every lesson, one step closer to fluent Turkish.'}</h2>
              <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100/80">{isDari ? 'با ورود به حساب، امتیازها و درس‌های تکمیل‌شده‌ات را در دستگاه‌های مختلف نگه دار.' : 'Sign in to keep your XP and completed lessons saved to your account.'}</p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 md:mt-12">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4"><span className="text-xl">⭐</span><p className="mt-3 text-sm font-bold">{isDari ? 'XP تو محفوظ می‌ماند' : 'Your XP is saved'}</p><p className="mt-1 text-xs leading-5 text-blue-100/70">{isDari ? 'امتیاز تمرین‌ها را از دست نمی‌دهی.' : 'Keep the points you earn from practice.'}</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4"><span className="text-xl">📚</span><p className="mt-3 text-sm font-bold">{isDari ? 'از همان‌جا ادامه بده' : 'Pick up where you left off'}</p><p className="mt-1 text-xs leading-5 text-blue-100/70">{isDari ? 'درس‌های تکمیل‌شده ثبت می‌شوند.' : 'Completed lessons stay on your account.'}</p></div>
            </div>
          </aside>

          <div className="flex items-center p-6 sm:p-10 lg:p-14">
            <div className="mx-auto w-full max-w-sm">
              <div className="mb-7">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">{mode === 'login' ? (isDari ? 'خوش برگشتی' : 'WELCOME BACK') : (isDari ? 'حساب تازه' : 'YOUR NEW ACCOUNT')}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{mode === 'login' ? (isDari ? 'ورود به حساب' : 'Sign in') : (isDari ? 'ساخت حساب' : 'Create your account')}</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">{isDari ? 'ایمیل و گذرواژه‌ات را وارد کن تا به مسیر یادگیری برگردی.' : 'Enter your details to continue your learning journey.'}</p>
              </div>

              <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1.5 text-sm font-bold" role="tablist" aria-label={isDari ? 'نوع ورود' : 'Account access'}>
                <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => changeMode('login')} className={`rounded-xl px-4 py-3 transition ${mode === 'login' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{isDari ? 'ورود' : 'Sign in'}</button>
                <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => changeMode('register')} className={`rounded-xl px-4 py-3 transition ${mode === 'register' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{isDari ? 'ثبت‌نام' : 'Register'}</button>
              </div>

              <form onSubmit={submit} className="space-y-4">
                {mode === 'register' && <label className="block text-sm font-bold text-slate-800">{isDari ? 'نام' : 'Name'} <span className="font-normal text-slate-400">{isDari ? '(اختیاری)' : '(optional)'}</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoComplete="name" placeholder={isDari ? 'نامی که در حساب دیده شود' : 'How should we address you?'} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>}
                {mode === 'register' && <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <p className="text-base font-black text-slate-900">{isDari ? 'در چه سطحی از ترکی هستید؟' : 'What is your current Turkish level?'}</p>
                    <p className="mt-1 text-sm leading-5 text-slate-600">{isDari ? 'سطحی را انتخاب کنید که فکر می‌کنید مناسب شماست؛ هر زمان می‌توانید تغییرش دهید.' : 'Choose the level that feels right. You can change it at any time.'}</p>
                  </div>
                  <LearningLevelPicker selectedLevel={selectedLevel} availableLevels={availableLevels} onSelect={setSelectedLevel} isDari={isDari} />
                  <p className="text-xs leading-5 text-slate-600">{availableLevels === null
                    ? (isDari ? 'وضعیت محتوای سطح‌ها فعلاً قابل دریافت نیست؛ هر سطحی را می‌توانید انتخاب کنید.' : 'Lesson availability could not be checked. You can still choose any level.')
                    : (isDari ? 'سطح‌های بدون درس آماده را هم می‌توانید انتخاب کنید؛ مجبور به انتخاب سطح پایین‌تر نیستید.' : 'You can choose a level even if its lessons are not ready; you do not have to choose a lower level.')}</p>
                  <fieldset>
                    <legend className="mb-2 text-sm font-bold text-slate-800">{isDari ? 'چرا این سطح را انتخاب کردید؟' : 'Why did you choose this level?'}</legend>
                    <div className="space-y-2">
                      {learningLevelReasons.map((reason) => <label key={reason} className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-slate-700">
                        <input type="radio" name="selectionReason" value={reason} checked={selectionReason === reason} onChange={() => setSelectionReason(reason)} className="mt-1 accent-blue-700" />
                        <span>{learningLevelReasonCopy[reason][isDari ? 'prs' : 'en']}</span>
                      </label>)}
                    </div>
                  </fieldset>
                  <p className="text-xs leading-5 text-slate-600">{isDari ? 'این انتخاب فقط نقطهٔ شروع شماست و سطح واقعی یا آزمون‌شده محسوب نمی‌شود.' : 'This is only your starting point, not a verified proficiency assessment.'}</p>
                </div>}
                <label className="block text-sm font-bold text-slate-800">{isDari ? 'ایمیل' : 'Email address'}<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} placeholder="name@example.com" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-left text-sm font-normal outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100" dir="ltr" /></label>
                <label className="block text-sm font-bold text-slate-800">{isDari ? 'گذرواژه' : 'Password'}<span className="relative mt-2 block"><input required type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={mode === 'register' ? 10 : undefined} maxLength={256} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pe-16 text-left text-sm font-normal outline-none transition hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100" dir="ltr" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 end-3 my-auto h-8 rounded-lg px-2 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-blue-700">{showPassword ? (isDari ? 'پنهان' : 'Hide') : (isDari ? 'نمایش' : 'Show')}</button></span>{mode === 'register' && <span className="mt-2 block text-xs font-normal text-slate-500">{isDari ? 'حداقل ۱۰ نویسه' : 'Use at least 10 characters.'}</span>}</label>

                {levelConfirmation && mode === 'login' && <fieldset className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
                  <legend className="px-1 text-sm font-black text-amber-950">{isDari ? 'تأیید تغییر سطح' : 'Confirm level change'}</legend>
                  <p className="text-sm leading-6 text-amber-950">{isDari
                    ? `سطح حساب شما ${levelConfirmation.currentLevel} است و سطح مهمان ${levelConfirmation.requestedLevel}. آیا سطح حساب را تغییر دهیم؟`
                    : `Your account is set to ${levelConfirmation.currentLevel}, while your guest choice is ${levelConfirmation.requestedLevel}. Would you like to change your account level?`}</p>
                  <div className="space-y-2">
                    {learningLevelReasons.map((reason) => <label key={reason} className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-slate-800">
                      <input type="radio" name="levelChangeReason" checked={selectionReason === reason} onChange={() => setSelectionReason(reason)} className="mt-1 accent-blue-700" />
                      <span>{learningLevelReasonCopy[reason][isDari ? 'prs' : 'en']}</span>
                    </label>)}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button type="submit" data-level-choice="change" disabled={pending} className="min-h-11 rounded-xl bg-blue-700 px-3 py-2 text-sm font-black text-white hover:bg-blue-800 disabled:opacity-60">{pending ? (isDari ? 'لطفاً صبر کنید…' : 'Please wait…') : isDari ? `تغییر به ${levelConfirmation.requestedLevel} و ورود` : `Change to ${levelConfirmation.requestedLevel} and sign in`}</button>
                    <button type="submit" data-level-choice="keep" disabled={pending} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60">{isDari ? `حفظ ${levelConfirmation.currentLevel} و ورود` : `Keep ${levelConfirmation.currentLevel} and sign in`}</button>
                  </div>
                </fieldset>}
                {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-800">{error}</p>}
                {!levelConfirmation && <button disabled={pending} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_-10px_rgba(29,78,216,0.8)] transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-wait disabled:opacity-60">{pending && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}{pending ? (isDari ? 'لطفاً صبر کنید…' : 'Please wait…') : mode === 'login' ? (isDari ? 'ورود امن' : 'Sign in securely') : (isDari ? 'ساخت حساب و شروع' : 'Create account')}</button>}
              </form>

              <p className="mt-6 text-center text-xs leading-5 text-slate-400">{isDari ? 'با ساخت حساب، پیشرفت درس و امتیاز تمرین‌ها در حساب تو ذخیره می‌شود.' : 'Your lesson progress and practice XP are saved to your account.'}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
