'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

interface UserSummary { id: string; email: string; name: string | null; xp: number; streakDays: number }

export default function AccountMenu() {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [user, setUser] = useState<UserSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      fetch('/api/auth/session', { cache: 'no-store' })
        .then((response) => response.json())
        .then((data: { user: UserSummary | null }) => { if (active) setUser(data.user); })
        .catch(() => { if (active) setUser(null); })
        .finally(() => { if (active) setLoading(false); });
    };
    refresh();
    window.addEventListener('tp-auth-updated', refresh);
    return () => { active = false; window.removeEventListener('tp-auth-updated', refresh); };
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.dispatchEvent(new Event('tp-auth-updated'));
  }

  if (loading) return <span aria-hidden="true" className="h-8 w-20 animate-pulse rounded-lg bg-stone-200" />;
  if (!user) return <Link href="/login" className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-500 hover:text-blue-800 sm:px-3">{isDari ? 'ورود / ثبت‌نام' : 'Sign in'}</Link>;

  return <div className="flex items-center gap-2">
    <Link href="/learn" className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-800">
      <span className="sm:hidden">{isDari ? 'یادگیری' : 'Learn'}</span>
      <span className="hidden sm:inline">{isDari ? 'ورود به داشبورد یادگیری' : 'Open learning dashboard'}</span>
      <span aria-hidden="true">{isDari ? '←' : '→'}</span>
    </Link>
    <span className="hidden rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900 sm:inline">⭐ {user.xp} XP</span>
    <span className="hidden rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 md:inline">🔥 {user.streakDays} {isDari ? 'روز' : user.streakDays === 1 ? 'day' : 'days'}</span>
    <span className="hidden max-w-28 truncate text-xs font-semibold text-slate-600 sm:inline sm:max-w-36">{user.name || user.email}</span>
    <button type="button" onClick={logout} className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-700 sm:px-3">{isDari ? 'خروج' : 'Sign out'}</button>
  </div>;
}
