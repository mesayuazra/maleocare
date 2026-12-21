import { trackLabels, type PredatorSighting } from '@/data/field-records';

export function PredatorTrackOverlay({ sighting }: { sighting: PredatorSighting }) {
  const { track, x, y } = sighting;
  const [left, top] = track.labelAt;
  const path = track.kind === 'estimated'
    ? `${track.approach} Q${track.bend.join(' ')} ${x} ${y}`
    : `M${track.observations.map(point => point.join(' ')).join(' L')} L${x} ${y}`;

  return <div className="predator-track" data-track={track.kind}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"
      fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path}
        vectorEffect="non-scaling-stroke" stroke="currentColor"
        strokeWidth={track.kind === 'verified' ? 3.5 : 3}
        strokeDasharray={track.kind === 'estimated' ? '8 6' : undefined}/>
      {track.kind === 'verified' && track.observations.map(([cx, cy]) =>
        <path key={`${cx}-${cy}`} d={`M${cx} ${cy}h0`} vectorEffect="non-scaling-stroke"
          stroke="#ffe3af" strokeWidth="7"/>)}
    </svg>
    <span style={{ left: `${left}%`, top: `${top}%` }}>{trackLabels[track.kind]}</span>
  </div>;
}
