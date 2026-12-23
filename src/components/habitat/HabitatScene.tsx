'use client';

import type { SiteId } from '@/data/cases';
import dynamic from 'next/dynamic';
import { Component, type ReactNode } from 'react';

export type HabitatZone = 'A' | 'B' | 'C' | 'Hatchery';

export const cameraZones = {
  'site-01': 'A',
  'site-02': 'Hatchery',
  'site-03': 'C',
  'site-04': 'B',
} satisfies Record<SiteId, HabitatZone>;

const Corridor = dynamic(() => import('./NestBCorridor').then(module => module.NestBCorridor), { ssr: false });
const CoastalHabitat = dynamic(
  () => import('./NestA3DPrototype').then(module => module.NestA3DPrototype),
  { ssr: false },
);

const RiversideHabitat = dynamic(() => import('@/app/prototype/nest-c-3d/River'), { ssr: false });
const Hatchery = dynamic(() => import('@/app/prototype/hatchery-3d/Facility'), { ssr: false });

class HabitatRenderer extends Component<{
  children: (onUnavailable: () => void) => ReactNode;
  fallback: ReactNode;
  onFailure?: () => void;
}, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate() {
    if (this.state.failed) this.props.onFailure?.();
  }

  unavailable = () => this.setState({ failed: true });

  render() {
    return this.state.failed ? this.props.fallback : this.props.children(this.unavailable);
  }
}

type SceneProps = {
  zone: HabitatZone;
  onReady: () => void;
  fallback: ReactNode;
  onFailure?: () => void;
  cameraPreview?: boolean;
  cameraDetail?: boolean;
  cameraRig?: ReactNode;
};

export function HabitatScene({ zone, onReady, fallback, onFailure, cameraPreview, cameraDetail, cameraRig }: SceneProps) {
  return (
    <HabitatRenderer fallback={fallback} onFailure={onFailure}>
      {fail => {
        switch (zone) {
          case 'A': return <CoastalHabitat localized diggingOnly={cameraPreview || Boolean(cameraRig)} cameraRig={cameraRig} onReady={onReady} onUnavailable={fail} />;
          case 'B': return <Corridor onReady={onReady} onFailure={cameraPreview || cameraDetail ? fail : undefined} />;
          case 'C': return <RiversideHabitat cameraRig={cameraRig} ready={onReady} fail={fail} />;
          case 'Hatchery': return <Hatchery cameraRig={cameraRig} cameraPreview={cameraPreview} ready={onReady} fail={fail} />;
        }
      }}
    </HabitatRenderer>
  );
}
