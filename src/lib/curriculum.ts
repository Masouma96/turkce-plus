import { prisma } from '@/lib/prisma';

export interface RequiredProgress {
  completed: number;
  total: number;
  percent: number | null;
}

export interface CurriculumPlacementSummary {
  lessonId: string;
  isRequired: boolean;
}

export async function getCompletedLessonIds(userId: string | undefined, lessonIds: string[]) {
  if (!userId || lessonIds.length === 0) return new Set<string>();
  const rows = await prisma.userLessonProgress.findMany({
    where: { userId, lessonId: { in: lessonIds }, isCompleted: true },
    select: { lessonId: true },
  });
  return new Set(rows.map((row) => row.lessonId));
}

export function calculateRequiredProgress(
  placements: CurriculumPlacementSummary[],
  completedLessonIds: ReadonlySet<string>,
): RequiredProgress {
  const requiredLessonIds = new Set(placements.filter((placement) => placement.isRequired).map((placement) => placement.lessonId));
  const completed = [...requiredLessonIds].filter((lessonId) => completedLessonIds.has(lessonId)).length;
  const total = requiredLessonIds.size;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : null };
}

export async function resolvePathVersion(pathId: string, userId?: string, preferredVersionId?: string, assignIfMissing = true) {
  if (userId) {
    const savedProgress = await prisma.userPathProgress.findUnique({
      where: { userId_pathId: { userId, pathId } },
      select: { pathVersionId: true },
    });
    if (savedProgress) {
      return prisma.pathVersion.findUnique({ where: { id: savedProgress.pathVersionId } });
    }
  }

  const preferredVersion = preferredVersionId
    ? await prisma.pathVersion.findFirst({
        where: { id: preferredVersionId, pathId, status: 'PUBLISHED' },
      })
    : null;
  const latestPublished = preferredVersion ?? await prisma.pathVersion.findFirst({
    where: { pathId, status: 'PUBLISHED' },
    orderBy: { version: 'desc' },
  });
  if (!latestPublished || !userId || !assignIfMissing) return latestPublished;

  const pinnedProgress = await prisma.userPathProgress.upsert({
    where: { userId_pathId: { userId, pathId } },
    create: { userId, pathId, pathVersionId: latestPublished.id },
    update: {},
    select: { pathVersionId: true },
  });
  return pinnedProgress.pathVersionId === latestPublished.id
    ? latestPublished
    : prisma.pathVersion.findUnique({ where: { id: pinnedProgress.pathVersionId } });
}
