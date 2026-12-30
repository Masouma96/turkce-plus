import type { Metadata } from 'next';
import PlacementTest from '@/components/PlacementTest';

export const metadata: Metadata = {
  title: 'آزمون کوتاه تعیین نقطهٔ شروع | Türkçe Plus',
  description: 'با پنج پرسش کوتاه، درس مناسب برای شروع یادگیری ترکی استانبولی را پیدا کنید.',
};

export default function PlacementPage() {
  return <PlacementTest />;
}
