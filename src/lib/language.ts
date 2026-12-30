import { cookies } from 'next/headers';
import { getCurrentUser } from '@/lib/auth';

export type AppLang = 'prs' | 'en';
export const LANGUAGE_COOKIE = 'turkce_lang';

export async function getAppLanguage(): Promise<AppLang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANGUAGE_COOKIE)?.value;
  if (cookieLang === 'prs' || cookieLang === 'en') return cookieLang;

  try {
    const user = await getCurrentUser(false);
    if (user?.preferredLang === 'prs' || user?.preferredLang === 'en') return user.preferredLang;
  } catch {
    // The default language remains available when the database is offline.
  }
  return 'prs';
}
