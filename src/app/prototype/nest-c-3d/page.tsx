import type { Metadata } from 'next';
import { Preview } from './Preview';

export const metadata: Metadata = {
  title: 'Nest Zone C · MaleoCare',
  robots: { index: false, follow: false },
};

export default function NestCPage() {
  return <Preview />;
}
