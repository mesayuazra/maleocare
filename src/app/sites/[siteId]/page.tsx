'use client';

import { use, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity, AlertTriangle, ArrowLeft, ArrowRight, Binoculars, Bird, Camera, Check,
  ChevronLeft, ChevronRight, CircleCheck, ClipboardCheck, CloudSun, Droplets, Egg,
  Leaf, MapPin, Moon, ShieldCheck, Sun, Thermometer, Wind,
} from 'lucide-react';
import { predatorSightings } from '@/data/field-records';
import { sites } from '@/data/cases';
import { NestAScene } from '@/components/habitat/NestAScene';
import { PredatorSightingPopup } from '@/components/habitat/PredatorSightingPopup';
import { useAtlasStore } from '@/store/useAtlasStore';
import './site.css';

type MilestoneState = 'done' | 'current' | 'future';
type Milestone = { label: string; note: string; state: MilestoneState };

const timelines: Record<string, { title: string; progress: number; badge?: string; steps: Milestone[] }> = {
  'site-01': {
    title: 'Observation Timeline', progress: 100,
    steps: [
      { label: 'Activity detected', note: 'Observation recorded', state: 'done' },
      { label: 'Ranger inspection', note: 'Field check complete', state: 'done' },
      { label: 'No egg found', note: 'Verification complete', state: 'done' },
      { label: 'Monitoring continues', note: 'Current status', state: 'current' },
    ],
  },
  'site-02': {
    title: 'Incubation Timeline', progress: 38, badge: 'Active egg · Day 34 / 90',
    steps: [
      { label: 'Egg verified', note: 'Day 0', state: 'done' },
      { label: 'Transfer approved', note: 'Day 7', state: 'done' },
      { label: 'Hatchery protected', note: 'Day 15', state: 'done' },
      { label: 'Ongoing incubation', note: 'Day 34 · current', state: 'current' },
      { label: 'Late incubation', note: 'Estimated · Day 60', state: 'future' },
      { label: 'Hatching estimate', note: 'Estimated · Day 90', state: 'future' },
    ],
  },
  'site-03': {
    title: 'Protection Review Timeline', progress: 68,
    steps: [
      { label: 'Activity detected', note: 'Observation recorded', state: 'done' },
      { label: 'Egg verified', note: 'Ranger confirmed', state: 'done' },
      { label: 'Ranger assessment', note: 'Risk review submitted', state: 'done' },
      { label: 'Specialist review', note: 'Current stage', state: 'current' },
      { label: 'Final decision', note: 'Awaiting review', state: 'future' },
    ],
  },
  'site-04': {
    title: 'Post-Hatch Timeline', progress: 82,
    steps: [
      { label: 'Hatch confirmed', note: 'Observation record', state: 'done' },
      { label: 'Chick observed', note: 'Post-hatch record', state: 'done' },
      { label: 'Tracking concept', note: 'Sample observation', state: 'done' },
      { label: 'Predator sighting', note: 'Habitat record', state: 'done' },
      { label: 'Continued monitoring', note: 'Current stage', state: 'current' },
    ],
  },
};

// Values shown in the approved scenario mockups. These are sample readings, not a live sensor feed.
const environmentBySite = {
  'site-01': { temperature: '32.1°C', humidity: '75%', soil: '37%', soilLabel: 'Soil moisture', wind: '2.3 m/s', trend: 'M0 36 C38 36 40 18 78 18 S120 36 158 36 S200 22 238 22 S280 36 318 36 S360 19 400 19' },
  'site-02': { temperature: '32.0°C', humidity: '76%', soil: 'Good', soilLabel: 'Substrate', wind: '0.6 m/s', trend: 'M0 31 C36 31 38 13 76 13 S116 32 154 32 S196 15 234 15 S276 31 314 31 S360 13 400 13' },
  'site-03': { temperature: '32.0°C', humidity: '76%', soil: '38%', soilLabel: 'Soil moisture', wind: '2.4 m/s', trend: 'M0 34 C38 34 40 15 78 15 S120 35 158 35 S200 18 238 18 S280 33 318 33 S360 14 400 14' },
  'site-04': { temperature: '33.1°C', humidity: '72%', soil: '41%', soilLabel: 'Soil moisture', wind: '2.3 m/s', trend: 'M0 35 C38 35 40 19 78 19 S120 36 158 36 S200 16 238 16 S280 34 318 34 S360 17 400 17' },
} as const;

function Timeline({ siteId, pendingDecision }: { siteId: string; pendingDecision: boolean }) {
  const timeline = timelines[siteId];
  const steps = timeline.steps.map((step) => siteId === 'site-03' && !pendingDecision && step.label === 'Final decision'
    ? { ...step, state: 'done' as const, note: 'Decision recorded' }
    : step);
  const progress = siteId === 'site-03' && !pendingDecision ? 100 : timeline.progress;

  return <section className="timeline-card" aria-labelledby="timeline-title">
    <header className="timeline-head">
      <div><span className="timeline-icon"><Activity aria-hidden="true"/></span><div><h2 id="timeline-title">{timeline.title}</h2><p>Case milestones and current status</p></div></div>
      {timeline.badge && <span className="timeline-badge"><Egg aria-hidden="true"/>{timeline.badge}</span>}
    </header>
    <div className="milestone-track" style={{ '--timeline-progress': `${progress}%` } as React.CSSProperties}>
      <div className="milestones" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => <div className={`milestone ${step.state}`} key={`${step.label}-${index}`}>
          <span className="milestone-marker" aria-label={step.state === 'done' ? 'Completed' : step.state === 'current' ? 'Current milestone' : 'Upcoming'}>
            {step.state === 'done' ? <Check aria-hidden="true"/> : step.state === 'current' ? <i/> : <span>{index + 1}</span>}
          </span>
          <b>{step.label}</b><small>{step.note}</small>
        </div>)}
      </div>
    </div>
    <div className="timeline-progress" aria-label={`${progress}% of scenario milestones recorded`}><span style={{ width: `${progress}%` }}/></div>
  </section>;
}

function EnvironmentPanel({ siteId }: { siteId: keyof typeof environmentBySite }) {
  const readings = environmentBySite[siteId];
  return <article className="detail-card environment-card">
    <header className="card-title"><span className="card-icon sage"><Leaf aria-hidden="true"/></span><div><h2>Environmental Monitoring</h2></div><span className="stable-badge"><CircleCheck aria-hidden="true"/>Stable</span></header>
    <div className="sensor-grid">
      <div className="sensor-chip temperature"><Thermometer/><small>Temperature</small><b>{readings.temperature}</b></div>
      <div className="sensor-chip humidity"><Droplets/><small>Humidity</small><b>{readings.humidity}</b></div>
      <div className="sensor-chip soil"><CloudSun/><small>{readings.soilLabel}</small><b>{readings.soil}</b></div>
      <div className="sensor-chip wind"><Wind/><small>Wind</small><b>{readings.wind}</b></div>
    </div>
  </article>;
}

export default function SitePage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = use(params);
  const site = sites.find((item) => item.id === siteId);
  const views = useAtlasStore((state) => state.cameraViews);
  const setView = useAtlasStore((state) => state.setCameraView);
  const restore = useAtlasStore((state) => state.restore);
  const selectedSightingId = useAtlasStore((state) => state.selectedSightingId);
  const openSighting = useAtlasStore((state) => state.openSighting);
  const closeSighting = useAtlasStore((state) => state.close);
  const alertSentSightingIds = useAtlasStore((state) => state.alertSentSightingIds);
  const sendRangerAlert = useAtlasStore((state) => state.sendRangerAlert);
  const [decision, setDecision] = useState<'in-situ' | 'hatchery' | null>(null);
  const [fromNestA, setFromNestA] = useState(false);
  const view = site ? views[site.id] ?? { night: false, pan: 0 } : { night: false, pan: 0 };

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setFromNestA(query.get('from') === 'nest-a');
    if (query.get('restore') === '1') {
      try {
        const saved = sessionStorage.getItem('maleocare-map-state');
        if (saved) restore(JSON.parse(saved));
      } catch { /* A stale map snapshot should not block the case page. */ }
    }
    if (site && query.has('viewNight')) {
      const nextPan = Number(query.get('viewPan') ?? 0);
      setView(site.id, { night: query.get('viewNight') === '1', pan: Number.isFinite(nextPan) ? Math.max(-2, Math.min(2, nextPan)) : 0 });
    }
  }, [restore, setView, site]);

  if (!site) return <main className="missing"><h1>Site not found</h1><Link href="/habitat">Back to Habitat Map</Link></main>;

  const is01 = site.id === 'site-01';
  const is02 = site.id === 'site-02';
  const is03 = site.id === 'site-03';
  const is04 = site.id === 'site-04';
  const selectedSighting = predatorSightings.find((sighting) => sighting.sightingId === selectedSightingId) ?? null;
  const pageStatus = decision ? (decision === 'in-situ' ? 'In-situ protection recorded' : 'Hatchery review requested') : is03 ? 'Pending decision' : site.status;
  const summary = is01 ? 'Maleo activity observed · no egg found' : is02 ? 'Protected hatchery · incubation monitoring' : is03 ? 'Verified nest · specialist decision pending' : 'Hatch confirmed · post-hatch monitoring';
  const backHref = fromNestA ? '/habitat?restore=1' : `/habitat?restore=1&selected=${site.id}`;

  return <main className="detail-page">
    <header className="detail-header">
      <Link className="detail-brand" href={backHref} aria-label="MaleoCare habitat map"><span><Bird aria-hidden="true"/></span><b>MaleoCare</b><i/><small>Habitat Monitoring &amp; Conservation Network</small></Link>
      <strong>by <b>Absolute Cinema</b></strong>
    </header>
    <div className="detail-main">
      <Link className="back-link" href={backHref}><ArrowLeft size={17}/> Back to Habitat Map</Link>

      <section className="detail-heading">
        <div className="detail-title"><div className="detail-eyebrow">SITE DETAIL</div><h1>{site.cam} <span>—</span> {site.name}</h1><p>{summary}</p></div>
        <div className="detail-stats" aria-label="Camera and case status">
          <div className="summary-card site-summary"><MapPin/><small>SITE</small><b>{site.name}</b></div>
          <div className="summary-card camera-summary"><Camera/><small>CAMERA</small><b>{site.cam} · {is01 ? 'animated sample' : 'sample stills'}</b></div>
          <div className="summary-card egg-summary"><Egg/><small>{is04 ? 'CHICK STATUS' : 'CASE STATUS'}</small><b>{is01 ? 'No egg found' : is02 ? 'Day 34 · incubation' : is03 ? 'Egg verified' : 'Hatched · Day 93'}</b></div>
          <div className={`summary-card review-summary ${is03 && !decision ? 'pending' : ''}`}><ShieldCheck/><small>REVIEW STATUS</small><b>{pageStatus}</b></div>
        </div>
      </section>

      <section className="detail-grid" aria-label="Camera and review panels">
        <div className={`detail-feed ${view.night ? 'ir' : ''}`}>
          {is01 ? (
            <NestAScene mode="camera" night={view.night} pan={view.pan}/>
          ) : (
            <Image src={view.night ? site.nightScene : site.scene} alt={`${site.cam} ${view.night ? 'night infrared' : 'day'} sample camera view`} fill preload sizes="(max-width: 900px) 100vw, 62vw" style={{ objectFit: 'cover', transform: `scale(1.06) translateX(${view.pan * 2}%)`, transition: 'transform .45s ease' }}/>
          )}
          <div className="feed-stamp"><span className="sample-dot"/><b>{is01 ? 'ANIMATED SAMPLE' : 'SAMPLE STILL'}</b><span>{site.cam} · {site.name}</span></div>
          <div className="detail-toggle" role="group" aria-label="Camera lighting mode">
            <button aria-pressed={!view.night} className={!view.night ? 'chosen' : ''} onClick={() => setView(site.id, { night: false })}><Sun/>Day</button>
            <button aria-pressed={view.night} className={view.night ? 'chosen' : ''} onClick={() => setView(site.id, { night: true })}><Moon/>Night (IR)</button>
          </div>
          <button className="detail-arrow left" onClick={() => setView(site.id, { pan: Math.max(-2, view.pan - 1) })} aria-label="Pan camera left"><ChevronLeft/></button>
          <button className="detail-arrow right" onClick={() => setView(site.id, { pan: Math.min(2, view.pan + 1) })} aria-label="Pan camera right"><ChevronRight/></button>
        </div>

        <aside className="review-stack">
          <article className="detail-card ai-card">
            <header className="card-title"><span className="card-icon green"><Camera aria-hidden="true"/></span><div><h2>AI Identification</h2><p>Candidate observation</p></div><span className="sample-pill">Sample</span></header>
            <div className="card-body"><b>{is02 ? 'Buried nest environment' : is03 ? 'Possible nesting activity' : is04 ? 'Sulawesi Maleo chick' : 'Sulawesi Maleo'}</b><p>{site.ai}</p></div>
          </article>
          <article className="detail-card ranger-card">
            <header className="card-title"><span className="card-icon blue"><Binoculars aria-hidden="true"/></span><div><h2>Ranger Inspection</h2><p>Field record · {is02 ? 'Day 18' : is03 ? 'Day 2' : is04 ? 'Day 93' : 'Day 1'}</p></div><span className="verified-badge"><Check aria-hidden="true"/>Verified</span></header>
            <div className="card-body"><b>{site.verification}</b></div>
          </article>
          <article className={`detail-card specialist-card ${is03 && !decision ? 'specialist-pending' : ''}`}>
            <header className="card-title"><span className="card-icon amber"><ClipboardCheck aria-hidden="true"/></span><div><h2>Specialist Review</h2><p>{is03 && !decision ? 'Awaiting final decision' : 'Case recommendation'}</p></div><span className={is03 && !decision ? 'pending-badge' : 'verified-badge'}>{is03 && !decision ? 'Pending' : 'Recorded'}</span></header>
            <div className="reviewer"><ShieldCheck aria-hidden="true"/><b>Dr. Musyafa, M.Sc.</b><span>·</span><span>{decision ? (decision === 'in-situ' ? 'Protect in situ recorded' : 'Hatchery review requested') : is03 ? 'Decision pending' : is02 ? 'Hatchery protection confirmed' : is04 ? 'Post-hatch monitoring active' : 'Continue monitoring'}</span></div>
            {is03 && !decision && <div className="decision-actions"><button onClick={() => setDecision('in-situ')}><Leaf/>Protect In Situ</button><button onClick={() => setDecision('hatchery')}><ArrowRight/>Review Hatchery</button></div>}
          </article>
          <EnvironmentPanel siteId={site.id}/>
        </aside>
      </section>

      <section className={`detail-lower ${is04 ? 'with-predator' : ''}`}>
        <Timeline siteId={site.id} pendingDecision={!decision}/>
        {is04 && <aside className="predator-watch detail-card">
          <header className="card-title"><span className="card-icon coral"><AlertTriangle aria-hidden="true"/></span><div><h2>Predator Watch</h2><p>Habitat observations · no attack confirmed</p></div><span className="sighting-count">{predatorSightings.length} records</span></header>
          <div className="predator-watch-list">{predatorSightings.map((sighting) => <button className="sighting-link" key={sighting.sightingId} onClick={() => openSighting(sighting.sightingId)} aria-label={`Open predator sighting ${sighting.sightingId}, ${sighting.location}`}>
            <span className="sighting-link-icon"><AlertTriangle aria-hidden="true"/></span><span className="sighting-copy"><b>{sighting.sightingId}</b><small>{sighting.location} · {sighting.lastSeenLabel}</small><small>{sighting.nearbySite} · {sighting.risk}</small></span><ChevronRight aria-hidden="true"/>
          </button>)}</div>
          <small className="watch-note">Select a record to review its own observation details. Sightings are not evidence of predation.</small>
        </aside>}
      </section>
    </div>

    <PredatorSightingPopup sighting={selectedSighting} alertSent={selectedSighting ? alertSentSightingIds.includes(selectedSighting.sightingId) : false} onClose={closeSighting} onSendAlert={sendRangerAlert}/>
  </main>;
}
