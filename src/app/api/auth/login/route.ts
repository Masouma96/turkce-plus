import { NextResponse } from 'next/server';
import { createSession, normalizeEmail, verifyPassword } from '@/lib/auth';
import { isLearningLevel, isLearningLevelReason } from '@/lib/learning-level';
import { needsLevelChangeConfirmation } from '@/lib/learning-level-policy';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown; selectedLevel?: unknown; selectionReason?: unknown; confirmLevelChange?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (body.selectedLevel !== undefined && body.selectedLevel !== null && !isLearningLevel(body.selectedLevel)) {
    return NextResponse.json({ error: 'Choose a supported learning level.' }, { status: 400 });
  }
  if (!email || !password || password.length > 256) {
    return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
  }
  const users = await prisma.$queryRaw<Array<{ id: string; email: string; name: string | null; xp: number; passwordHash: string | null; preferredLang: string }>>`SELECT "id", "email", "name", "xp", "passwordHash", "preferredLang" FROM "User" WHERE "email" = ${email} LIMIT 1`;
  const user = users[0];
  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
  }
  const requestedLevel = isLearningLevel(body.selectedLevel) ? body.selectedLevel : null;
  const profile = requestedLevel ? await prisma.userLearningProfile.findUnique({
    where: { userId: user.id },
    select: { selectedLevel: true },
  }) : null;
  const currentLevel = profile?.selectedLevel ?? 'A1';
  const confirmLevelChange = body.confirmLevelChange === true;
  if (requestedLevel && needsLevelChangeConfirmation(currentLevel, requestedLevel, confirmLevelChange)) {
    return NextResponse.json({
      code: 'LEVEL_CHANGE_CONFIRMATION_REQUIRED',
      currentLevel,
      requestedLevel,
    }, { status: 409 });
  }
  if (requestedLevel && currentLevel !== requestedLevel && confirmLevelChange && !isLearningLevelReason(body.selectionReason)) {
    return NextResponse.json({ error: 'Choose a reason for changing your learning level.' }, { status: 400 });
  }
  if (requestedLevel && currentLevel !== requestedLevel) {
    await prisma.userLearningProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        selectedLevel: requestedLevel,
        selectionReason: body.selectionReason as string,
      },
      update: {
        selectedLevel: requestedLevel,
        selectionReason: body.selectionReason as string,
      },
    });
  }
  await createSession(user.id, user.preferredLang);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, xp: user.xp } });
}
