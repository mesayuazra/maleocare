'use client';

import { useCallback, useState } from 'react';
import type { Site } from '@/data/cases';
import { HabitatScene, cameraZones } from './HabitatScene';

type Props = { site: Site; pan: number; night: boolean; reduced: boolean };

export function CameraFeed({ site, pan, night, reduced }: Props) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const ready = state === 'ready';
  const onReady = useCallback(() => setState(current => current === 'failed' ? current : 'ready'), []);
  const onFailure = useCallback(() => setState('failed'), []);
  const zone = cameraZones[site.id];
  // Keep the native composition at centre. Add just enough overscan when panning.
  const transform = `translateX(${pan * 7}%) scale(${1 + Math.abs(pan) * .14})`;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transform,
        transition: reduced ? 'none' : 'transform .5s ease' }}>
        <div role="img" aria-label={site.name} aria-hidden={!ready} data-zone-feed={zone} data-ready={ready}
          style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0,
            filter: night ? 'grayscale(1) sepia(.85) hue-rotate(65deg) saturate(3.7) brightness(.83) contrast(1.25)' : undefined }}>
          <HabitatScene zone={zone} cameraPreview onReady={onReady} onFailure={onFailure} fallback={null} />
        </div>
      </div>
      {ready ? (
        <span className="feed-live"><i/> {reduced ? 'SAMPLE VIEW' : 'ANIMATED SAMPLE'}</span>
      ) : (
        <div role="status" style={{ position: 'absolute', inset: 0, background: '#0b3225',
          color: '#e2eddf', display: 'grid', placeItems: 'center', alignContent: 'center',
          gap: 9, fontSize: 12, pointerEvents: 'none' }}>
          {state === 'loading' && !reduced && <span aria-hidden style={{ width: 18, height: 18,
            border: '2px solid #ffffff30', borderTopColor: '#bdd8b4', borderRadius: '50%',
            animation: 'spin 1s linear infinite' }} />}
          {state === 'loading' ? 'Initializing Camera Feed...' : 'Camera feed unavailable'}
        </div>
      )}
    </>
  );
}
