'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Component, useCallback, useState, type ReactNode } from 'react';
import styles from './preview.module.css';

const Facility = dynamic(() => import('./Facility'), { ssr: false });

class Boundary extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function Preview() {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const fail = useCallback(() => setState('failed'), []);
  const ready = useCallback(() => setState(current => current === 'failed' ? current : 'ready'), []);
  return <main className={styles.scene} data-state={state} aria-label="Protected sandy incubation beds in a tropical conservation shelter">
    {state !== 'failed' && <Boundary fail={fail}><Facility ready={ready} fail={fail} /></Boundary>}
    {state !== 'ready' && <div className={styles.still} role="status">
      <span>{state === 'failed' ? '3D unavailable · Still view' : 'Entering the hatchery…'}</span>
    </div>}
    <header className={styles.header}>
      <Link href="/habitat"><ArrowLeft size={16} /> Habitat map</Link>
      <h1>Hatchery</h1>
    </header>
  </main>;
}
