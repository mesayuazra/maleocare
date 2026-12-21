import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { NestAPreview } from './NestAPreview';
import styles from './preview.module.css';

export const metadata: Metadata = {
  title: 'Nest Zone A · MaleoCare',
  robots: { index: false, follow: false },
};

export default function NestAPrototypePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href="/habitat" className={styles.back}>
            <ArrowLeft size={16} aria-hidden="true" /> Habitat map
          </Link>
          <h1>Nest Zone A</h1>
        </div>
        <p>3D environment preview</p>
      </header>
      <NestAPreview />
    </main>
  );
}
