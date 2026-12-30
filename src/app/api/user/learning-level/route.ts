import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { isLearningLevel, isLearningLevelReason } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

export async function PATCH(request: Request) {
  const user = await getCurrentUser(false);
  if (!user) return NextResponse.json({ error: 'Sign in to change your learning level.' }, { status: 401 });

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

  if (!isLearningLevel(body.selectedLevel) || !isLearningLevelReason(body.selectionReason)) {
    return NextResponse.json({ error: 'Choose a supported learning level and reason.' }, { status: 400 });
  }
  const selectedLevel = body.selectedLevel;
  const selectionReason = body.selectionReason;

  try {
    const profile = await prisma.userLearningProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, selectedLevel, selectionReason },
      update: { selectedLevel, selectionReason },
      select: { selectedLevel: true },
    });
    return NextResponse.json({ selectedLevel: profile.selectedLevel });
  } catch (error) {
    console.error('Updating learning level failed:', error);
    return NextResponse.json({ error: 'Could not update your learning level.' }, { status: 500 });
  }
}
