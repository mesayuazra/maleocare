'use client';

import dynamic from 'next/dynamic';
import { Component, type ReactNode } from 'react';

export type HabitatZone = 'A' | 'B' | 'C' | 'Hatchery';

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
};

export function HabitatScene({ zone, onReady, fallback, onFailure, cameraPreview }: SceneProps) {
  return (
    <HabitatRenderer fallback={fallback} onFailure={onFailure}>
      {fail => {
        switch (zone) {
          case 'A': return <CoastalHabitat localized diggingOnly={cameraPreview} onReady={onReady} onUnavailable={fail} />;
          case 'B': return <Corridor onReady={onReady} />;
          case 'C': return <RiversideHabitat ready={onReady} fail={fail} />;
          case 'Hatchery': return <Hatchery cameraPreview={cameraPreview} ready={onReady} fail={fail} />;
        }
      }}
    </HabitatRenderer>
  );
}
