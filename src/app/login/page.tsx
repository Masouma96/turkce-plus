import AuthForm from '@/components/AuthForm';
import { isLearningLevel, type LearningLevel } from '@/lib/learning-level';
import { prisma } from '@/lib/prisma';

export const instant = false;

export default async function LoginPage() {
  let availableLevels: LearningLevel[] | null = null;
  try {
    const lessons = await prisma.lesson.findMany({ distinct: ['level'], orderBy: { level: 'asc' }, select: { level: true } });
    availableLevels = [...new Set(lessons.map(({ level }) => level).filter(isLearningLevel))];
  } catch (error) {
    console.error('Loading available learning levels failed:', error);
  }
  return <AuthForm availableLevels={availableLevels} />;
}
