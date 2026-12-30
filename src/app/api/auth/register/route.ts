import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createSession, hashPassword, normalizeEmail } from '@/lib/auth';
import { getAppLanguage } from '@/lib/language';
import { isLearningLevel, isLearningLevelReason } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const body = payload as Record<string, unknown>;

  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  if (password.length < 10 || password.length > 256) {
    return NextResponse.json({ error: 'Password must be between 10 and 256 characters.' }, { status: 400 });
  }
  if (!isLearningLevel(body.selectedLevel) || !isLearningLevelReason(body.selectionReason)) {
    return NextResponse.json({ error: 'Choose a learning level and tell us why it fits.' }, { status: 400 });
  }
  const selectedLevel = body.selectedLevel;
  const selectionReason = body.selectionReason;

  try {
    const passwordHash = await hashPassword(password);
    const preferredLang = await getAppLanguage();
    const user = await prisma.$transaction((tx) => tx.user.create({
      data: {
        id: randomUUID(),
        email,
        name: name || null,
        passwordHash,
        preferredLang,
        learningProfile: {
          create: {
            selectedLevel,
            selectionReason,
          },
        },
      },
      select: { id: true, email: true, name: true, xp: true, preferredLang: true },
    }));
    await createSession(user.id, user.preferredLang);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (String(error).includes('23505') || String(error).includes('P2002')) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }
    console.error('Registration failed:', error);
    return NextResponse.json({ error: 'Could not create the account right now.' }, { status: 500 });
  }
}
