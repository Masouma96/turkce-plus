'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth';
import { LANGUAGE_COOKIE, type AppLang } from '@/lib/language';
import { prisma } from '@/lib/prisma';

export async function setAppLanguage(value: AppLang) {
  const lang: AppLang = value === 'en' ? 'en' : 'prs';
  const cookieStore = await cookies();
  cookieStore.set(LANGUAGE_COOKIE, lang, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });

  try {
    const user = await getCurrentUser(false);
    if (user) await prisma.user.update({ where: { id: user.id }, data: { preferredLang: lang } });
  } catch (error) {
    console.error('Could not synchronize the account language:', error);
  }

  revalidatePath('/', 'layout');
  return lang;
}
