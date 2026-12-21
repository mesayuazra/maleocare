'use client';

import Image from 'next/image';
import { Camera } from 'lucide-react';

const ASSET_BASE = '/assets/zones/nest-a';

type Props = {
  mode?: 'habitat' | 'camera';
  onOpenCamera?: () => void;
  night?: boolean;
  pan?: number;
};

/**
 * A single reusable illustrated Nest Zone A simulation.
 * These are independent PNG sprites with CSS motion, NOT recorded/live footage.
 * Reuse in CAM 01's full detail feed after integrating that page.
 */
export function NestAScene({ mode = 'habitat', onOpenCamera, night = false, pan = 0 }: Props) {
  const cameraMode = mode === 'camera';

  return (
    <div className={`nest-a-scene ${cameraMode ? 'nest-a-scene-camera' : 'nest-a-scene-habitat'} ${night ? 'nest-a-scene-ir' : ''}`}>
      <div
        className="nest-a-scene-world"
        style={cameraMode ? { transform: `scale(1.44) translateX(${pan * -3}%)` } : undefined}
      >
        <Image
          className="nest-a-background"
          src={`${ASSET_BASE}/background.png`}
          alt=""
          fill
          sizes={cameraMode ? '420px' : '(max-width:700px) 96vw, 1500px'}
          draggable={false}
        />
        <div className="nest-a-sunlight" aria-hidden="true" />
        <div className="nest-a-forest-shadow" aria-hidden="true" />

        <div className="nest-a-bird nest-a-bird-digger" aria-hidden="true">
          <span className="nest-a-bird-shadow" />
          <Image className="nest-a-digger-pose nest-a-dig-pose" src={`${ASSET_BASE}/maleo-digging.png`} alt="" width={1254} height={1254} sizes={cameraMode ? '150px' : '(max-width:700px) 30vw, 270px'} draggable={false} />
          <Image className="nest-a-digger-pose nest-a-idle-pose" src={`${ASSET_BASE}/maleo-idle.png`} alt="" width={1254} height={1254} sizes={cameraMode ? '150px' : '(max-width:700px) 30vw, 270px'} draggable={false} />
        </div>

        <div className="nest-a-bird nest-a-bird-walker" aria-hidden="true">
          <span className="nest-a-bird-shadow" />
          <Image src={`${ASSET_BASE}/maleo-walking.png`} alt="" width={1254} height={1254} sizes={cameraMode ? '115px' : '(max-width:700px) 23vw, 210px'} draggable={false} />
        </div>

        <span className="nest-a-forest-leaf nest-a-forest-leaf-one" aria-hidden="true" />
        <span className="nest-a-forest-leaf nest-a-forest-leaf-two" aria-hidden="true" />
      </div>

      {!cameraMode && onOpenCamera && (
        <button
          type="button"
          className="nest-a-camera-hotspot"
          onClick={onOpenCamera}
          aria-label="Open CAM 01 animated camera observation"
          title="View CAM 01"
        >
          <span className="nest-a-camera-ring"><Camera size={17} /></span>
          <span className="nest-a-camera-caption">CAM 01</span>
        </button>
      )}
      {cameraMode && <span className="nest-a-camera-stamp">ANIMATED SAMPLE · NOT LIVE FOOTAGE</span>}
    </div>
  );
}
