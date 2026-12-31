import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, type PublicUser } from '@/lib/auth';
import ReviewClient from '@/components/ReviewClient';
import type { VocabItem } from '@/components/FlashcardDeck';

async function ReviewContent() {
  let user: PublicUser | null = null;
  try {
    user = await getCurrentUser();
  } catch { /* The sign-in screen remains available if PostgreSQL is offline. */ }
  if (!user) return <ReviewClient authenticated={false} words={[]} futureCount={0} />;
  const roadmapHref = `/learning-path/${user.selectedLevel}`;

  const now = new Date();
  let words: VocabItem[] = [];
  let futureCount = 0;
  let hasError = false;
  try {
    const [dueRows, futureRows] = await Promise.all([
      prisma.userVocabSRS.findMany({
        where: { userId: user.id, nextReviewDate: { lte: now } },
        orderBy: [{ nextReviewDate: 'asc' }, { vocab: { lesson: { order: 'asc' } } }, { vocab: { wordTr: 'asc' } }],
        include: { vocab: { include: { lesson: { select: { order: true, titleFa: true, titlePrs: true, titleTr: true } } } } },
        take: 100,
      }),
      prisma.userVocabSRS.count({ where: { userId: user.id, nextReviewDate: { gt: now } } }),
    ]);
    words = dueRows.map(({ vocab }) => ({
      id: vocab.id,
      wordTr: vocab.wordTr,
      spokenTr: vocab.spokenTr,
      meaningFa: vocab.meaningFa,
      meaningPrs: vocab.meaningPrs,
      vowelType: vocab.vowelType,
      lessonOrder: vocab.lesson.order,
      lessonTitleFa: vocab.lesson.titleFa,
      lessonTitlePrs: vocab.lesson.titlePrs,
      lessonTitleTr: vocab.lesson.titleTr,
    }));
    futureCount = futureRows;
  } catch {
    hasError = true;
  }
  return <ReviewClient authenticated words={words} futureCount={futureCount} hasError={hasError} roadmapHref={roadmapHref} />;
}

export default function ReviewPage() {
  return <Suspense fallback={<main className="flex min-h-[50vh] items-center justify-center"><div role="status" aria-label="Loading" className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" /></main>}><ReviewContent /></Suspense>;
}
