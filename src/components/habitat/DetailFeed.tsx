'use client';

import Image from 'next/image';
import { lazy, useCallback, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Site } from '@/data/cases';
import { HabitatScene, cameraZones } from './HabitatScene';
import styles from './DetailFeed.module.css';

const DetailCameraRig = lazy(() => import('./DetailCameraRig'));
const detections = {
  A: { target: 'digging-maleo', label: 'Digging Activity Detected' },
  C: { target: 'nest-terrain', label: 'Nest Site Identified' },
} as const;

export function DetailFeed({ site, pan, night }: { site: Site; pan: number; night: boolean }) {
  const zone = cameraZones[site.id];
  const detection = zone === 'A' || zone === 'C' ? detections[zone] : null;
  const indicator = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const [state, setState] = useState<'loading' | 'ready' | 'still'>('loading');
  const onReady = useCallback(() => setState('ready'), []);
  const onFailure = useCallback(() => setState('still'), []);
  const ready = state === 'ready';
  // The corridor is painted on a 2D canvas. Crop the actual artwork and
  // chick together, using the same bounded window as the WebGL cameras.
  const shift = pan*.055;
  const crop = `translateX(${-shift*100}%) scale(${1+2*Math.abs(shift)})`;
  const mode = state === 'still' ? 'SAMPLE STILL' : night ? 'SIMULATED IR' : 'SIMULATED FEED';

  return <>
    {!ready && <Image src={night ? site.nightScene : site.scene} alt={site.name} fill
      sizes="(max-width: 900px) 100vw, 62vw" style={{ objectFit: 'cover', transform: crop }} />}
    <div className={styles.scene} data-state={state} data-zone-feed={zone} data-ir={night} data-pan={pan}
      role="img" aria-label={`${site.cam} simulated ${night ? 'infrared' : 'daylight'} habitat view`}
      aria-hidden={!ready} style={{ transform: zone === 'B' ? crop : undefined }}>
      <HabitatScene zone={zone} onReady={onReady} onFailure={onFailure} fallback={null}
        cameraRig={zone === 'B' ? undefined :
          <DetailCameraRig pan={pan} reduced={reduced} target={detection?.target} indicator={indicator} />} />
    </div>
    {detection && <div ref={indicator} className={styles.detection} hidden
      data-detection={detection.target} data-active={ready}>
      <span>{detection.label}</span>
    </div>}
    <div className="feed-stamp"><span className="sample-dot"/><b>{mode}</b><span>{site.cam} · {site.name}</span></div>
  </>;
}
