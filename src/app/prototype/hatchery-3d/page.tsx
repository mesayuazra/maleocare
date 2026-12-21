import type { Metadata } from 'next';
import { Preview } from './Preview';

export const metadata: Metadata = {
  title: 'Hatchery · MaleoCare',
  robots: { index: false, follow: false },
};

export default function HatcheryPage() {
  return <Preview />;
}
