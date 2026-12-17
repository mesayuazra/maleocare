'use client';

import dynamic from 'next/dynamic';
import { Component, startTransition, useCallback, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { NestAScene } from './NestAScene';
import styles from './NestZoneALocalized.module.css';

type Props = { onClose: () => void; onOpenCamera: () => void };

const CoastalHabitat = dynamic(
  () => import('./NestA3DPrototype').then(module => module.NestA3DPrototype),
  { ssr: false },
);

class HabitatRenderer extends Component<{
  children: (onUnavailable: () => void) => ReactNode;
  fallback: ReactNode;
}, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  unavailable = () => this.setState({ failed: true });

  render() {
    return this.state.failed ? this.props.fallback : this.props.children(this.unavailable);
  }
}

export function NestZoneALocalized({ onClose, onOpenCamera }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hotspot = useRef<HTMLButtonElement>(null);
  const placeCamera = useCallback((left: number, top: number, height: number) => {
    const button = hotspot.current;
    if (!button) return;
    button.style.left = `${left}%`;
    button.style.top = `${top}%`;
    button.style.setProperty('--trap-size', `${height}px`);
    button.hidden = false;
  }, []);

  useLayoutEffect(() => {
    const panel = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    panel.showModal();
    return () => {
      panel.close();
      root.style.overflow = overflow;
    };
  }, []);

  const openDetails = () => startTransition(onOpenCamera);

  return (
    <dialog ref={dialog} className={styles.habitat} aria-label="Nest Zone A habitat close-up"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <button type="button" className={styles.back} onClick={onClose}>
        <ArrowLeft size={17} aria-hidden /> Back to Habitat Map
      </button>
      <HabitatRenderer fallback={<NestAScene mode="habitat" onOpenCamera={openDetails} />}>
        {onUnavailable => (
          <>
            <CoastalHabitat onUnavailable={onUnavailable} onCameraAnchor={placeCamera} />
            <button type="button" ref={hotspot} hidden className={styles.camera}
              aria-label="Open CAM 01, Nest Zone A" onClick={openDetails}>
              <span>CAM 01 &mdash; View Details</span>
            </button>
          </>
        )}
      </HabitatRenderer>
    </dialog>
  );
}
