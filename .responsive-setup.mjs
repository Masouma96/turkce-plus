import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const email = `codex-responsive-${Date.now()}-${randomUUID().slice(0, 8)}@example.test`;
const password = `Responsive-${randomUUID()}-Test`;
try {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, name: 'Disposable responsive test', selectedLevel: 'B2', selectionReason: 'current_knowledge' }),
  });
  if (response.status !== 201) throw new Error(`local sign-up returned ${response.status}: ${await response.text()}`);
  const user = await prisma.user.findUniqueOrThrow({ where: { email }, select: { id: true } });
  const vocab = await prisma.vocabulary.findFirst({ where: { lesson: { level: 'A1' } }, select: { id: true } });
  if (!vocab) throw new Error('No A1 vocabulary exists for the flashcard viewport check.');
  await prisma.userVocabSRS.create({
    data: { userId: user.id, vocabId: vocab.id, nextReviewDate: new Date(Date.now() - 60_000) },
  });
  await writeFile(new URL('./public/responsive-auth.json', import.meta.url), JSON.stringify({ email, password }), { flag: 'wx' });
  console.log(`RESPONSIVE_TEST_ACCOUNT_READY ${email}`);
} catch (error) {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } }).catch(() => null);
  if (user) {
    await prisma.$transaction(async (tx) => {
      await tx.userVocabSRS.deleteMany({ where: { userId: user.id } });
      await tx.authSession.deleteMany({ where: { userId: user.id } });
      await tx.userLearningProfile.deleteMany({ where: { userId: user.id } });
      await tx.user.delete({ where: { id: user.id } });
    });
  }
  throw error;
} finally {
  await prisma.$disconnect();
}
