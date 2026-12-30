import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import type { LearningLevel, LearningLevelReason } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

const scryptAsync = promisify(scrypt);
const SESSION_COOKIE = 'turkce_plus_session';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30;

export interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  xp: number;
  streakDays: number;
  preferredLang: string;
  selectedLevel: LearningLevel;
  selectionReason: LearningLevelReason | null;
  completedLessonIds: string[];
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, 64) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, encoded: string) {
  const [scheme, salt, expectedHex] = encoded.split('$');
  if (scheme !== 'scrypt' || !salt || !expectedHex || !/^[a-f0-9]{128}$/i.test(expectedHex)) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = await scryptAsync(password, salt, expected.length) as Buffer;
  return timingSafeEqual(expected, actual);
}

function hashSessionToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, preferredLang = 'prs') {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await prisma.$executeRaw`INSERT INTO "AuthSession" ("id", "tokenHash", "userId", "expiresAt") VALUES (${randomBytes(16).toString('hex')}, ${hashSessionToken(token)}, ${userId}, ${expiresAt})`;
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
  cookieStore.set('turkce_lang', preferredLang === 'en' ? 'en' : 'prs', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function getCurrentUser(includeProgress = true): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await prisma.$queryRaw<Array<Omit<PublicUser, 'completedLessonIds'> & { expiresAt: Date }>>`SELECT u."id", u."email", u."name", u."xp", u."streakDays", u."preferredLang", COALESCE(p."selectedLevel"::text, 'A1') AS "selectedLevel", p."selectionReason", s."expiresAt" FROM "AuthSession" s JOIN "User" u ON u."id" = s."userId" LEFT JOIN "UserLearningProfile" p ON p."userId" = u."id" WHERE s."tokenHash" = ${hashSessionToken(token)} LIMIT 1`;
  const session = rows[0];
  if (!session) return null;
  if (session.expiresAt <= new Date()) return null;
  const progress = includeProgress
    ? await prisma.$queryRaw<Array<{ lessonId: string }>>`SELECT "lessonId" FROM "UserLessonProgress" WHERE "userId" = ${session.id} AND "isCompleted" = true`
    : [];
  return { id: session.id, email: session.email, name: session.name, xp: session.xp, streakDays: session.streakDays, preferredLang: session.preferredLang, selectedLevel: session.selectedLevel, selectionReason: session.selectionReason, completedLessonIds: progress.map((item) => item.lessonId) };
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.$executeRaw`DELETE FROM "AuthSession" WHERE "tokenHash" = ${hashSessionToken(token)}`;
  }
  cookieStore.delete(SESSION_COOKIE);
}
