import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { parseLearningLevelQuery } from '@/lib/learning-level-policy';

export const instant = false;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  const user = await getCurrentUser(false);
  if (!user) redirect('/login');

  const { level: rawLevel } = await searchParams;
  const parsedLevel = parseLearningLevelQuery(rawLevel);
  if (!parsedLevel.valid) redirect('/');
  if (parsedLevel.level && parsedLevel.level !== user.selectedLevel) redirect(`/?level=${parsedLevel.level}`);
  redirect('/');
}
