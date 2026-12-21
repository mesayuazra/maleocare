'use client';

import Image from 'next/image';
import { HabitatScene, type HabitatZone } from './HabitatScene';
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { ArrowLeft } from 'lucide-react';
import { NestAScene } from './NestAScene';
import styles from './NestZoneLocalized.module.css';

type Props = { zone: HabitatZone; origin: RefObject<HTMLElement | null>; onClose: () => void };

// Use the rendered cover-sized artwork coordinates, including map pan and zoom.
// Only the cached illustration moves. The modal keeps the live overview inert.
function positionPush(layer: HTMLElement, marker: HTMLElement) {
  const artwork = marker.closest('.map-markers-layer');
  const image = artwork?.parentElement?.querySelector<HTMLImageElement>('.map-art');
  if (!artwork || !image?.naturalWidth) return;
  // Panoramic scenery extends beyond the original marker coordinate plane.
  const map = (image.offsetWidth > artwork.clientWidth ? image : artwork).getBoundingClientRect();
  const zone = marker.getBoundingClientRect();
  const x = zone.left + zone.width / 2;
  const y = zone.top + zone.height / 2;
  const scale = Math.max(1.15, Math.min(5, Math.max(
    innerWidth * 0.75 / zone.width, innerHeight * 0.75 / zone.height,
  )));
  Object.assign(layer.style, {
    left: map.left + 'px', top: map.top + 'px',
    width: map.width + 'px', height: map.height + 'px',
    backgroundImage: `url("${image.currentSrc}")`,
    transformOrigin: `${x - map.left}px ${y - map.top}px`,
  });
  layer.style.setProperty('--push', `translate(${innerWidth / 2 - x}px, ${innerHeight / 2 - y}px) scale(${scale})`);
}

export function NestZoneLocalized({ zone, origin, onClose }: Props) {
  const title = zone === 'Hatchery' ? zone : `Nest Zone ${zone}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [focused, setFocused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Allow the first shadowed frame to reach the compositor before fading in.
  const frame = useRef(0);
  const onReady = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => setReady(true));
    });
  }, []);
  const visible = ready && (focused || reduced) && !leaving;
  const exit = () => {
    if (leaving) return;
    if (reduced || !focused) onClose();
    else setLeaving(true);
  };
  useLayoutEffect(() => {
    const panel = dialog.current!;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    panel.showModal();
    return () => {
      cancelAnimationFrame(frame.current);
      panel.close();
      root.style.overflow = overflow;
    };
  }, []);

  useLayoutEffect(() => {
    if (reduced) return;
    if (layer.current && origin.current) positionPush(layer.current, origin.current);
    // Navigation also completes when CSS animations are disabled.
    const timer = window.setTimeout(() => {
      if (leaving) onClose();
      else setFocused(true);
    }, leaving ? 720 : 640);
    return () => window.clearTimeout(timer);
  }, [origin, reduced, leaving, onClose]);

  return (
    <dialog ref={dialog} className={styles.habitat} aria-label={`${title} habitat close-up`}
      data-leaving={leaving} data-ready={visible}
      onCancel={event => { event.preventDefault(); exit(); }}>
      {!reduced && <div ref={layer} aria-hidden className={styles.push} />}
      {!ready && !leaving && <span className={styles.loading} role="status">Entering {title}&hellip;</span>}
      <button type="button" className={styles.back} onClick={exit}>
        <ArrowLeft size={17} aria-hidden /> Back to Habitat Map
      </button>
      <div className={styles.scene} inert={!visible}>
        <HabitatScene zone={zone} onReady={onReady} fallback={zone === 'B' ? (
          <Image src="/assets/zones/nest-b.webp" alt="Nest Zone B coastal corridor" fill sizes="100vw"
            style={{ objectFit: 'cover' }} onLoad={onReady} onError={onReady} />
        ) : zone !== 'A' ? (
          <Image src={zone === 'Hatchery' ? '/assets/zones/hatchery/still.webp' : '/assets/zones/nest-c-still.webp'}
            alt={zone === 'Hatchery' ? 'Hatchery incubation beds' : 'Nest Zone C riverside clearing'} fill sizes="100vw"
            style={{ objectFit: 'cover' }} onLoad={onReady} onError={onReady} />
        ) : (
          <div className={styles.fallback} onLoadCapture={event => {
            if (event.target instanceof HTMLImageElement && event.target.matches('.nest-a-background')) onReady();
          }} onErrorCapture={onReady}>
            <NestAScene mode="habitat" />
          </div>
        )} />
        {zone !== 'A' && <span className={styles.title}>{title}</span>}
      </div>
    </dialog>
  );
}
