import { connection } from 'next/server';
import GameHub from '@/components/GameHub';
import type { GameVocabulary } from '@/components/VocabularyHuntGame';
import { prisma } from '@/lib/prisma';

export default async function GamePage() {
  await connection();
  let vocabulary: GameVocabulary[] = [];
  try {
    const publishedVersions = await prisma.pathVersion.findMany({
      where: { status: 'PUBLISHED', path: { track: 'standard' } },
      select: { modules: { select: { units: { select: { placements: { where: { isRequired: true }, select: { lessonId: true } } } } } } },
    });
    const lessonIds = [...new Set(publishedVersions.flatMap((version) => version.modules.flatMap((module) => module.units.flatMap((unit) => unit.placements.map((placement) => placement.lessonId)))))];
    const words = await prisma.vocabulary.findMany({
      where: { lessonId: { in: lessonIds } },
      orderBy: [{ lesson: { level: 'asc' } }, { wordTr: 'asc' }],
      take: 300,
      select: { id: true, wordTr: true, meaningPrs: true, meaningEn: true, lesson: { select: { level: true } } },
    });
    vocabulary = words.map((word) => ({ id: word.id, wordTr: word.wordTr, meaningPrs: word.meaningPrs, meaningEn: word.meaningEn, level: word.lesson.level }));
  } catch (error) {
    console.error('Loading the game vocabulary failed:', error);
  }
  return <GameHub vocabulary={vocabulary} />;
}
