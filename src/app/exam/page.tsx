import type { Metadata } from 'next';
import ExamExperience from '@/components/ExamExperience';

export const metadata: Metadata = {
  title: 'آزمون تمرینی ترکی | Türkçe Plus',
  description: 'ارزیابی تمرینی ترکی از A1 تا C1 با توضیح پاسخ‌ها و برآورد سطح.',
};

export default function ExamPage() {
  return <ExamExperience />;
}
