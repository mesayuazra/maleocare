'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Component, useState, type ReactNode } from 'react';
import styles from './preview.module.css';

const River = dynamic(() => import('./River'), { ssr: false });

function Still({ failed = false }) {
  return <div className={styles.still} role="status">
    <span>{failed ? '3D unavailable · Still view' : 'Entering the clearing…'}</span>
  </div>;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <Still failed /> : this.props.children; }
}

export function Preview() {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  return <main className={styles.scene} data-state={state} aria-label="Nest Zone C riverside nesting clearing">
    {state === 'loading' && <Still />}
    <Boundary>
      {state === 'failed' ? <Still failed /> :
        <River ready={() => setState('ready')} fail={() => setState('failed')} />}
    </Boundary>
    <header className={styles.header}>
      <Link href="/habitat"><ArrowLeft size={16} /> Habitat map</Link>
      <h1>Nest Zone C</h1>
    </header>
  </main>;
}
