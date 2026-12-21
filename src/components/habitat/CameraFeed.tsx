'use client';

import Image from 'next/image';
import { useCallback, useState } from 'react';
import type { Site, SiteId } from '@/data/cases';
import { HabitatScene, type HabitatZone } from './HabitatScene';

const zones = {
  'site-01': 'A',
  'site-02': 'Hatchery',
  'site-03': 'C',
  'site-04': 'B',
} satisfies Record<SiteId, HabitatZone>;

type Props = { site: Site; pan: number; night: boolean; reduced: boolean };

export function CameraFeed({ site, pan, night, reduced }: Props) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setReady(false), []);
  const zone = zones[site.id];
  // Keep the native composition at centre. Add just enough overscan when panning.
  const transform = `translateX(${pan * 7}%) scale(${1 + Math.abs(pan) * .14})`;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transform,
        transition: reduced ? 'none' : 'transform .5s ease' }}>
        {!ready && <Image src={night ? site.nightScene : site.scene} alt={site.name}
          fill sizes="400px" style={{ objectFit: 'cover' }} />}
        <div role="img" aria-label={site.name} aria-hidden={!ready} data-zone-feed={zone} data-ready={ready}
          style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0,
            filter: night ? 'grayscale(1) sepia(.85) hue-rotate(65deg) saturate(3.7) brightness(.83) contrast(1.25)' : undefined }}>
          <HabitatScene zone={zone} cameraPreview onReady={onReady} onFailure={onFailure} fallback={null} />
        </div>
      </div>
      <span className="feed-live"><i/> {ready && !reduced ? 'ANIMATED SAMPLE' : 'SAMPLE STILL'}</span>
    </>
  );
}
