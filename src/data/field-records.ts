import type { SiteId } from '@/data/cases';

export type CameraId = 'CAM01' | 'CAM02' | 'CAM03' | 'CAM04';
export type EventCategory = 'maleo' | 'predator' | 'nest' | 'system';
export type EventTarget =
  | { kind: 'tracker'; trackerId: string }
  | { kind: 'predator'; sightingId: string }
  | { kind: 'site'; siteId: SiteId }
  | { kind: 'camera'; sourceCameraId: CameraId }
  | { kind: 'map' };

export type FieldEvent = {
  eventId: string;
  category: EventCategory;
  title: string;
  description: string;
  occurredAt: string;
  timeLabel: string;
  location: string;
  wildlifeId?: string;
  status?: string;
  source: string;
  sourceCameraId?: CameraId;
  target: EventTarget;
};

export type TrackerStatus = 'active' | 'last-seen';
export type TrackerLifeStage = 'adult' | 'chick';
export type TrackingObservation = {
  observationId: string;
  location: string;
  observedAt: string;
  source: string;
};
export type MaleoTracker = {
  trackerId: string;
  lifeStage: TrackerLifeStage;
  status: TrackerStatus;
  location: string;
  x: number;
  y: number;
  trailPath: string;
  color: string;
  durationSeconds: number;
  movementLoop: Array<{ x: number; y: number }>;
  lastObservation: TrackingObservation;
  movementHistory: TrackingObservation[];
};

// Coordinates use the same percentage space as the last-seen marker.
type TrackPoint = readonly [number, number];
export type PredatorTrack = (
  | { kind: 'estimated'; approach: string; bend: TrackPoint }
  | { kind: 'verified'; observations: readonly [TrackPoint, TrackPoint, ...TrackPoint[]] }
) & { labelAt: TrackPoint };

export const trackLabels = {
  estimated: 'Estimated hunting track',
  verified: 'Verified observation track',
} as const;

export type PredatorSighting = {
  track: PredatorTrack;
  sightingId: string;
  species: string;
  location: string;
  x: number;
  y: number;
  lastSeenLabel: string;
  observedAt: string;
  source: string;
  nearbySite: string;
  risk: 'Review recommended' | 'Monitor';
  riskExplanation: string;
};

const today = '2026-12-07';
const at = (time: string) => `${today}T${time}:00+08:00`;

export const maleoTrackers: MaleoTracker[] = [
  {
    trackerId: 'ML-001', lifeStage: 'adult', status: 'active', location: 'Western forest corridor',
    x: 35, y: 48, color: '#73c56d', durationSeconds: 16,
    movementLoop: [{ x: 35, y: 48 }, { x: 38, y: 44 }, { x: 42, y: 46 }, { x: 40, y: 50 }, { x: 35, y: 48 }],
    trailPath: 'M 31 57 C 33 53 33 51 35 48 S 40 43 46 42',
    lastObservation: { observationId: 'fix-ml001-04', location: 'Western forest corridor', observedAt: '08:10 · 6 Dec 2026', source: '' },
    movementHistory: [
      { observationId: 'fix-ml001-01', location: 'Upper forest', observedAt: '07:42 · 6 Dec 2026', source: '' },
      { observationId: 'fix-ml001-02', location: 'Western forest corridor', observedAt: '07:56 · 6 Dec 2026', source: '' },
      { observationId: 'fix-ml001-04', location: 'Western forest corridor', observedAt: '08:10 · 6 Dec 2026', source: '' },
    ],
  },
  {
    trackerId: 'ML-002', lifeStage: 'adult', status: 'active', location: 'East forest corridor',
    x: 73, y: 45, color: '#56bfc6', durationSeconds: 20,
    movementLoop: [{ x: 73, y: 45 }, { x: 74, y: 41 }, { x: 76, y: 42 }, { x: 75, y: 45 }, { x: 73, y: 45 }],
    trailPath: 'M 54 58 C 60 52 66 54 71 49 S 78 45 84 42',
    lastObservation: { observationId: 'fix-ml002-04', location: 'East forest corridor', observedAt: '08:12 · 6 Dec 2026', source: '' },
    movementHistory: [
      { observationId: 'fix-ml002-01', location: 'River edge', observedAt: '07:44 · 6 Dec 2026', source: '' },
      { observationId: 'fix-ml002-02', location: 'East forest corridor', observedAt: '07:58 · 6 Dec 2026', source: '' },
      { observationId: 'fix-ml002-04', location: 'East forest corridor', observedAt: '08:12 · 6 Dec 2026', source: '' },
    ],
  },
  {
    trackerId: 'ML-003', lifeStage: 'chick', status: 'active', location: 'Post-hatch corridor',
    x: 75, y: 65, color: '#d69a37', durationSeconds: 22,
    movementLoop: [
      { x: 75, y: 65 },
      { x: 74, y: 65.5 },
      { x: 73, y: 66.5 },
      { x: 73.5, y: 67 },
      { x: 74.5, y: 66 },
      { x: 75, y: 65 },
    ],
    trailPath: 'M 75 65 L 74 65.5 73 66.5 73.5 67 74.5 66 Z',
    lastObservation: { observationId: 'sighting-ml003-01', location: 'Post-hatch corridor', observedAt: '06:35 · 6 Dec 2026', source: 'Camera sighting · CAM 04' },
    movementHistory: [
      { observationId: 'sighting-ml003-01', location: 'Post-hatch corridor', observedAt: '06:35 · 6 Dec 2026', source: 'Camera sighting · CAM 04' },
    ],
  },
];

export const predatorSightings: PredatorSighting[] = [
  {
    sightingId: 'LIZ-OBS-001', species: 'Monitor lizard · Varanus sp.', location: 'Nest Zone B edge',
    x: 83, y: 49, lastSeenLabel: '13 min ago', observedAt: at('22:28'), source: 'Observation source not recorded',
    nearbySite: 'Nest Zone B', risk: 'Review recommended',
    track: {
      kind: 'estimated', labelAt: [78, 25],
      approach: 'M77 28 C76 33 79 37 83 39 S87 43 85 45', bend: [83, 47],
    },
    riskExplanation: 'Observed near a nesting area. This sighting alone does not confirm an attack or egg loss.',
  },
  {
    sightingId: 'LIZ-OBS-002', species: 'Monitor lizard · Varanus sp.', location: 'South river edge',
    x: 26, y: 70, lastSeenLabel: '27 min ago', observedAt: at('22:14'), source: 'Observation source not recorded',
    nearbySite: 'Nest Zone C', risk: 'Monitor',
    track: {
      kind: 'estimated', labelAt: [10, 51],
      approach: 'M10 54 C8 57 11 60 15 60 S20 60 21 63', bend: [23, 66],
    },
    riskExplanation: 'A separate sighting near the southern habitat edge. Continue observation; no predation is confirmed.',
  },
];

export const seedEvents: FieldEvent[] = [
  {
    eventId: 'EV-PRED-001', category: 'predator', title: 'Monitor lizard sighting', description: 'Observed near a nesting area.',
    occurredAt: at('22:28'), timeLabel: '13 min ago', location: 'Nest Zone B edge', wildlifeId: 'LIZ-OBS-001',
    status: 'Sighting only · no attack confirmed', source: 'Observation source not recorded', target: { kind: 'predator', sightingId: 'LIZ-OBS-001' },
  },
  {
    eventId: 'EV-MALEO-002', category: 'maleo', title: 'Camera captured Maleo', description: 'ML-002 observed at the coastal trail.',
    occurredAt: at('22:23'), timeLabel: '18 min ago', location: 'Coastal trail', wildlifeId: 'ML-002',
    status: 'Sighting recorded · source camera not recorded', source: 'Camera sighting', target: { kind: 'tracker', trackerId: 'ML-002' },
  },
  {
    eventId: 'EV-PRED-002', category: 'predator', title: 'Monitor lizard sighting', description: 'A separate observation at the south river edge.',
    occurredAt: at('22:14'), timeLabel: '27 min ago', location: 'South river edge', wildlifeId: 'LIZ-OBS-002',
    status: 'Observation only', source: 'Observation source not recorded', target: { kind: 'predator', sightingId: 'LIZ-OBS-002' },
  },
  {
    eventId: 'EV-NEST-003', category: 'nest', title: 'Nest activity detected', description: 'Nest activity is under ranger review.',
    occurredAt: at('22:09'), timeLabel: '32 min ago', location: 'Nest Zone C', status: 'Review pending', source: 'Site observation',
    target: { kind: 'site', siteId: 'site-03' },
  },
  {
    eventId: 'EV-MALEO-001', category: 'maleo', title: 'Maleo movement detected', description: 'Tracking fixes recorded along the western corridor.',
    occurredAt: at('21:41'), timeLabel: '1 hr ago', location: 'Western forest corridor', wildlifeId: 'ML-001',
    status: 'Active sample track', source: '', target: { kind: 'tracker', trackerId: 'ML-001' },
  },
  {
    eventId: 'EV-SYSTEM-HATCHERY', category: 'system', title: 'Hatchery status updated', description: 'Incubation record · Day 34.',
    occurredAt: at('20:41'), timeLabel: '2 hr ago', location: 'Hatchery Zone', status: 'Protected', source: 'Hatchery fixture',
    target: { kind: 'site', siteId: 'site-02' },
  },
  {
    eventId: 'EV-MALEO-CAM01', category: 'maleo', title: 'Maleo digging activity observed', description: 'Ranger inspection recorded; no egg found.',
    occurredAt: at('19:35'), timeLabel: '3 hr ago', location: 'Nest Zone A', wildlifeId: 'CAM01', status: 'Continue monitoring',
    source: 'Camera observation', sourceCameraId: 'CAM01', target: { kind: 'camera', sourceCameraId: 'CAM01' },
  },
  {
    eventId: 'EV-MALEO-003', category: 'maleo', title: 'Chick tracking simulation', description: 'ML-003 follows a simulated movement route in the post-hatch corridor.',
    occurredAt: at('18:35'), timeLabel: '4 hr ago', location: 'Post-hatch corridor', wildlifeId: 'ML-003',
    status: 'Active sample track', source: 'Camera sighting · CAM 04', sourceCameraId: 'CAM04', target: { kind: 'tracker', trackerId: 'ML-003' },
  },
  {
    eventId: 'EV-NEST-CAM03', category: 'nest', title: 'Egg verification recorded', description: 'Ranger confirmed a buried egg; specialist decision is pending.',
    occurredAt: at('17:35'), timeLabel: '5 hr ago', location: 'Nest Zone C', status: 'Specialist review pending',
    source: 'Ranger inspection', sourceCameraId: 'CAM03', target: { kind: 'camera', sourceCameraId: 'CAM03' },
  },
  {
    eventId: 'EV-MALEO-CHICK', category: 'maleo', title: 'Post-hatch observation recorded', description: 'Chick follow-up remains observational; tracker concept only.',
    occurredAt: at('16:35'), timeLabel: '6 hr ago', location: 'Post-hatch corridor', wildlifeId: 'ML-003',
    status: 'Follow-up watch', source: 'Camera observation', sourceCameraId: 'CAM04', target: { kind: 'camera', sourceCameraId: 'CAM04' },
  },
  {
    eventId: 'EV-NEST-HATCHERY', category: 'nest', title: 'Protected egg status checked', description: 'Buried hatchery egg remains in incubation monitoring.',
    occurredAt: at('15:35'), timeLabel: '7 hr ago', location: 'Hatchery Zone', status: 'Incubating ·',
    source: 'Hatchery fixture', target: { kind: 'site', siteId: 'site-02' },
  },
  {
    eventId: 'EV-SYSTEM-REVIEW', category: 'system', title: 'Habitat records reviewed', description: 'Local sample records remain available for this presentation.',
    occurredAt: at('14:35'), timeLabel: '8 hr ago', location: 'Habitat network', status: 'Local sample data', source: 'Scenario record',
    target: { kind: 'map' },
  },
];
