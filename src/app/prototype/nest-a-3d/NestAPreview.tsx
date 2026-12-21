'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useState, type ReactNode } from 'react';
import styles from './preview.module.css';

const NestA3DPrototype = dynamic(
  () => import('@/components/habitat/NestA3DPrototype').then((module) => module.NestA3DPrototype),
  { ssr: false, loading: () => <PreviewImage message="Loading the 3D environment…" /> },
);

function PreviewImage({ message }: { message: string }) {
  return (
    <>
      <Image
        src="/assets/zones/nest-a/background.png"
        alt="Painted reference of the sandy Nest Zone A clearing beside a forest river"
        fill
        sizes="100vw"
        className={styles.fallbackImage}
      />
      <p role="status" className={styles.message}>{message}</p>
    </>
  );
}

const fallbackMessage = '3D rendering is unavailable. Showing the original habitat illustration.';

class PreviewErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <PreviewImage message={fallbackMessage} /> : this.props.children;
  }
}

export function NestAPreview() {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <figure className={styles.figure} aria-label="Nest Zone A sandy clearing, tropical forest and river">
      <div className={styles.viewport}>
        <PreviewErrorBoundary>
          {unavailable
            ? <PreviewImage message={fallbackMessage} />
            : <NestA3DPrototype onUnavailable={() => setUnavailable(true)} />}
        </PreviewErrorBoundary>
      </div>
    </figure>
  );
}
