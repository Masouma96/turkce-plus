import { Suspense } from 'react';
import LearningLandingPage from '@/components/LearningLandingPage';

export default function LearnPage({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4"><div role="status" aria-label="Loading" className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" /></main>}>
      <LearningLandingPage searchParams={searchParams} mode="learn" />
    </Suspense>
  );
}
