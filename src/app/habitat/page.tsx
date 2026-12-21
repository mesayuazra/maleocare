'use client';

import { MarkerArt } from '@/components/habitat/MarkerArt';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Moon, Sun, Bird, Camera, Egg, House, MapPin, RotateCcw, ShieldCheck, Trees, X, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { NestZoneLocalized } from '@/components/habitat/NestZoneLocalized';
import { NestAScene } from '@/components/habitat/NestAScene';
import { RecentEvents } from '@/components/habitat/RecentEvents';
import { TrackerInfoPopup } from '@/components/habitat/TrackerInfoPopup';
import { PredatorSightingPopup } from '@/components/habitat/PredatorSightingPopup';
import { sites, type SiteId } from '@/data/cases';
import { maleoTrackers, predatorSightings, seedEvents, type FieldEvent, type MaleoTracker } from '@/data/field-records';
import { networkKpis } from '@/data/network';
import { selectEvents, useAtlasStore } from '@/store/useAtlasStore';

// Original map image coordinate system: public/assets/maps/habitat-day.png (1672 x 941).
// Camera positions here are VISUAL marker anchors; they do not alter camera IDs or case records.
const MAP_ART_WIDTH = 1672;
const MAP_ART_HEIGHT = 941;
// The panoramic PNG adds 294 px of scenery on each side of the coastal artwork.
const PANORAMA_WIDTH = 2260;
const panoramaArt = '/assets/maps/habitat-panorama.png';
const originalZones = [
  { name: 'Nest Zone A', x: 46, y: 26, side: 'left' },  // Upper sandy nesting clearing
  { name: 'Nest Zone B', x: 76, y: 53, side: 'left' }, // Eastern sandy nesting clearing
  { name: 'Nest Zone C', x: 33, y: 75, side: 'left' },  // Lower-left sandy nesting clearing
] as const;
const originalCameras: Record<SiteId, { x: number; y: number }> = {
  'site-01': { x: 53, y: 22 }, // At the edge of Nest Zone A, without covering its nesting clearing
  'site-02': { x: 61, y: 38 }, // Above the hatchery buildings, away from ML-002
  'site-03': { x: 39, y: 68 }, // At the edge of Nest Zone C, without covering its nesting clearing
  'site-04': { x: 64, y: 65 }, // Vegetation beside the Zone B hatch site
};
// The wider clearing beneath the new inlet extends from about 38% to 55% east.
const coastalZones = [
  { ...originalZones[0], x: 47, y: 27.5 },
  originalZones[1], originalZones[2],
];
const coastalCameras = { ...originalCameras, 'site-01': { x: 55, y: 21 } };
// Background-only camera pins are placed on land rather than the river or sea.
const contextCameras = [
  { x: 15, y: 42 }, { x: 24, y: 85 }, { x: 56, y: 14, coastalX: 61 },
  { x: 88, y: 40 }, { x: 62, y: 82 },
];
const cameraLabelSide: Record<SiteId, 'left' | 'right'> = { 'site-01': 'right', 'site-02': 'right', 'site-03': 'right', 'site-04': 'left' };
const trackerLabelSide: Record<string, 'left' | 'right'> = { 'ML-001': 'right', 'ML-002': 'left', 'ML-003': 'left' };
const predatorLabelSide: Record<string, 'left' | 'right'> = { 'LIZ-OBS-001': 'right', 'LIZ-OBS-002': 'left' };
const trackerEvent = (trackerId: string) => seedEvents.find((event) => event.target.kind === 'tracker' && event.target.trackerId === trackerId);

function Splash() {
  const [show, setShow] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    let finish: number | undefined;
    const start = window.setTimeout(() => {
      try { if (sessionStorage.getItem('maleocare-intro')) return; } catch { /* storage can be unavailable */ }
      setShow(true);
      finish = window.setTimeout(() => {
        setShow(false);
        try { sessionStorage.setItem('maleocare-intro', '1'); } catch { /* storage can be unavailable */ }
      }, reduced ? 200 : 2100);
    }, 0);
    return () => { clearTimeout(start); if (finish) clearTimeout(finish); };
  }, [reduced]);

  return <AnimatePresence>{show && <motion.div className="splash" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .5 }}>
    <div className="present">ABSOLUTE CINEMA PRESENTS</div><div className="orbit"><span/><span/><div className="portrait"><Image src="/assets/maleo-hero.webp" alt="Maleo in its forest habitat" fill preload sizes="320px" style={{ objectFit: 'cover' }}/></div><i className="orbit-dot"/></div>
    <h1>maleo<span>care</span></h1><p>Protecting the next generation.</p><div className="loading"><b/> Loading habitat network...</div>
  </motion.div>}</AnimatePresence>;
}

function Header() {
  return <header className="topbar"><Link className="brand" href="/habitat" aria-label="MaleoCare habitat map">
    <div className="brand-bird"><Bird size={30}/></div><strong>MaleoCare</strong><i/><span>Habitat Monitoring &amp; Conservation Network</span>
  </Link><div className="header-right"><span>by <b>Absolute Cinema</b></span></div></header>;
}

function CameraPreview() {
  const reduced = useReducedMotion();
  const selected = useAtlasStore((state) => state.selectedSite);
  const close = useAtlasStore((state) => state.close);
  const views = useAtlasStore((state) => state.cameraViews);
  const setView = useAtlasStore((state) => state.setCameraView);
  const site = sites.find((item) => item.id === selected);
  const view = selected ? views[selected] ?? { night: false, pan: 0 } : { night: false, pan: 0 };
  const { night, pan } = view;
  useEffect(() => {
    const trigger = document.querySelector<HTMLButtonElement>(".site-pin.selected");
    document.querySelector<HTMLButtonElement>(".preview .icon-button")?.focus({ preventScroll: true });
    const dismiss = () => { close(); trigger?.focus({ preventScroll: true }); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close]);
  if (!site) return null;

  return <motion.aside className="preview" role="dialog" aria-label={`${site.cam} camera preview`} initial={reduced ? false : { opacity: 0, y: 14, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}>
    <div className="preview-heading"><div><Camera size={19}/><b>{site.cam} — {site.name}</b></div><button className="icon-button" aria-label="Close preview" onClick={() => {
      close();
      document.querySelector<HTMLButtonElement>('.site-pin.selected')?.focus({ preventScroll: true });
    }}><X size={20}/></button></div>
    <div className={`feed ${night ? 'night' : ''}`}>
      {site.id === 'site-01' ? (
        <NestAScene mode="camera" night={night} pan={pan}/>
      ) : (
        <Image src={night ? site.nightScene : site.scene} alt={`${site.cam} ${night ? 'night infrared' : 'day'} sample camera still`} fill sizes="400px" style={{ objectFit: 'cover', transform: `scale(1.22) translateX(${pan * 7}%)`, transition: reduced ? 'none' : 'transform .5s ease' }}/>
      )}
      <span className="feed-live"><i/> {site.id === 'site-01' ? 'ANIMATED SAMPLE' : 'SAMPLE STILL'}</span>
      <button className="feed-arrow prev" aria-label="Pan camera left" onClick={() => setView(site.id, { pan: Math.max(-2, pan - 1) })}><ArrowLeft/></button>
      <button className="feed-arrow next" aria-label="Pan camera right" onClick={() => setView(site.id, { pan: Math.min(2, pan + 1) })}><ArrowRight/></button>
      <div className="feed-mode"><button aria-pressed={!night} className={!night ? 'active' : ''} onClick={() => setView(site.id, { night: false })}><Sun size={15}/> Day</button><button aria-pressed={night} className={night ? 'active' : ''} onClick={() => setView(site.id, { night: true })}><Moon size={15}/> Night (IR)</button></div>
    </div>
    <div className="preview-rows"><p><Bird size={17}/><span>{site.ai}</span></p><p><ShieldCheck size={17}/><span>{site.verification}</span></p></div>
    <Link className="primary-button" href={`/sites/${site.id}?restore=1&selected=${site.id}&viewNight=${night ? '1' : '0'}&viewPan=${pan}`} onClick={() => {
      try { const state = useAtlasStore.getState(); sessionStorage.setItem('maleocare-map-state', JSON.stringify({ selectedSite: site.id, zoom: state.zoom, pan: state.pan, cameraViews: state.cameraViews, focusedTrackerId: state.focusedTrackerId })); } catch { /* storage can be unavailable */ }
    }}>See Full Details <ArrowRight size={17}/></Link>
  </motion.aside>;
}

function TrackerMarker({ tracker, selected, focused, reducedMotion, onClick }: {
  tracker: MaleoTracker; selected: boolean; focused: boolean; reducedMotion: boolean; onClick: () => void;
}) {
  const isLastSeen = tracker.status === 'last-seen';
  const loopX = tracker.movementLoop.map((point) => `${point.x}%`);
  const loopY = tracker.movementLoop.map((point) => `${point.y}%`);

  return <motion.button type="button" data-tracker-id={tracker.trackerId} data-status={tracker.status} data-label-side={trackerLabelSide[tracker.trackerId]} className={`tracker-marker ${tracker.lifeStage} ${isLastSeen ? 'last-seen' : 'active'} ${selected || focused ? 'focused' : ''}`}
    style={{ left: `${tracker.x}%`, top: `${tracker.y}%`, '--tracker-color': tracker.color } as React.CSSProperties}
    animate={!reducedMotion && tracker.status === 'active' ? { left: loopX, top: loopY } : { left: `${tracker.x}%`, top: `${tracker.y}%` }}
    transition={tracker.status === 'active' && !reducedMotion ? { duration: tracker.durationSeconds, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
    onClick={(event) => { event.stopPropagation(); onClick(); }}
    aria-label={`Open ${tracker.trackerId}, ${tracker.lifeStage === 'chick' ? 'Maleo chick' : 'adult Maleo'}, ${isLastSeen ? 'Last Seen' : 'active tracking'}`}>
    <MarkerArt kind={tracker.lifeStage}/>
    <span className="tracker-label"><b>{tracker.trackerId}</b>{isLastSeen && <small>Last Seen</small>}</span>
  </motion.button>;
}

function Map() {
  const router = useRouter();
  const zoneRef = useRef<HTMLButtonElement | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [terrainSize, setTerrainSize] = useState({ width: 0, height: 0, desktop: false });
  const [panorama, setPanorama] = useState(true);
  const nestZones = panorama ? coastalZones : originalZones;
  const cameraMapPositions = panorama ? coastalCameras : originalCameras;

  const [localizedZone, setLocalizedZone] = useState<'A' | 'B' | 'C' | 'Hatchery' | null>(null);
  function enterZone(event: React.MouseEvent<HTMLButtonElement>, zone: NonNullable<typeof localizedZone>) {
    event.stopPropagation();
    zoneRef.current = event.currentTarget;
    close();
    setLocalizedZone(zone);
  }
  const closeZone = useCallback(() => setLocalizedZone(null), []);
  const zoom = useAtlasStore((state) => state.zoom);
  const pan = useAtlasStore((state) => state.pan);
  const selectedSite = useAtlasStore((state) => state.selectedSite);
  const selectedTrackerId = useAtlasStore((state) => state.selectedTrackerId);
  const selectedSightingId = useAtlasStore((state) => state.selectedSightingId);
  const focusedTrackerId = useAtlasStore((state) => state.focusedTrackerId);
  const focusedSiteId = useAtlasStore((state) => state.focusedSiteId);
  const alertSentSightingIds = useAtlasStore((state) => state.alertSentSightingIds);
  const alertEvents = useAtlasStore((state) => state.alertEvents);
  const toastMessage = useAtlasStore((state) => state.toastMessage);
  const changeZoom = useAtlasStore((state) => state.changeZoom);
  const move = useAtlasStore((state) => state.move);
  const reset = useAtlasStore((state) => state.reset);
  const openPreview = useAtlasStore(state => state.open);
  const openTracker = useAtlasStore((state) => state.openTracker);
  const openSighting = useAtlasStore((state) => state.openSighting);
  const close = useAtlasStore((state) => state.close);
  const clearFocus = useAtlasStore((state) => state.clearFocus);
  const clearToast = useAtlasStore((state) => state.clearToast);
  const sendRangerAlert = useAtlasStore((state) => state.sendRangerAlert);
  const restore = useAtlasStore((state) => state.restore);
  const reducedMotion = useReducedMotion();
  const historyEvents = useMemo(() => selectEvents({ alertEvents }), [alertEvents]);
  const selectedTracker = maleoTrackers.find((item) => item.trackerId === selectedTrackerId);
  const selectedSighting = predatorSightings.find((item) => item.sightingId === selectedSightingId) ?? null;
  const focusedSite = sites.find((site) => site.id === focusedSiteId);

  // The map photo uses object-fit: cover. Put markers and trails in a matching
  // image-sized overlay so percentages refer to the artwork, not the cropped viewport.
  useEffect(() => {
    const terrain = mapRef.current;
    if (!terrain) return;
    const measure = () => {
      const { width, height } = terrain.getBoundingClientRect();
      const desktop = window.matchMedia('(min-width: 1001px)').matches;
      setTerrainSize((prev) => prev.width === width && prev.height === height && prev.desktop === desktop
        ? prev : { width, height, desktop });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(terrain);
    measure();
    return () => observer.disconnect();
  }, []);

  // The panorama uses its own full width. Only the legacy fallback needs mirrored edges.
  const { desktop } = terrainSize;
  const sourceWidth = panorama ? PANORAMA_WIDTH : MAP_ART_WIDTH;
  const artSrc = panorama ? panoramaArt : '/assets/maps/habitat-day.png';
  const artScale = terrainSize.width && terrainSize.height
    ? Math.max(terrainSize.width * (desktop && !panorama ? 0.91 : 1) / sourceWidth, terrainSize.height / MAP_ART_HEIGHT)
    : 1;
  const artWidth = sourceWidth * artScale;
  const markerWidth = MAP_ART_WIDTH * artScale;
  const artHeight = MAP_ART_HEIGHT * artScale;
  // Let the map pan across the full cover crop on narrow screens.
  const travelX = Math.max(0, (artWidth * zoom - terrainSize.width) / 2);
  const travelY = Math.max(0, (artHeight * zoom - terrainSize.height) / 2);
  const worldStyle: React.CSSProperties = terrainSize.width && terrainSize.height
    ? {
        position: 'absolute',
        left: (terrainSize.width - artWidth) / 2,
        top: (terrainSize.height - artHeight) / 2,
        width: artWidth,
        height: artHeight,
      }
    : { position: 'absolute', inset: 0 };

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get('restore') !== '1') return;
    try {
      const saved = sessionStorage.getItem('maleocare-map-state');
      if (saved) {
        const parsed = JSON.parse(saved) as { selectedSite: SiteId | null; zoom: number; pan: { x: number; y: number }; cameraViews: Partial<Record<SiteId, { night: boolean; pan: number }>>; focusedTrackerId?: string | null };
        if ((parsed.selectedSite === null || sites.some((site) => site.id === parsed.selectedSite)) && Number.isFinite(parsed.zoom) && parsed.pan && typeof parsed.pan.x === 'number' && typeof parsed.pan.y === 'number') {
          restore({ ...parsed, selectedSite: sites.some((site) => site.id === query.get('selected')) ? query.get('selected') as SiteId : parsed.selectedSite });
          if (parsed.focusedTrackerId) useAtlasStore.setState({ focusedTrackerId: parsed.focusedTrackerId });
        }
      }
    } catch { /* stale or blocked session storage should not prevent the map */ }
    window.history.replaceState(null, '', '/habitat');
  }, [restore]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(clearToast, 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage, clearToast]);

  const openEventTarget = (event: FieldEvent) => {
    switch (event.target.kind) {
      case 'tracker': openTracker(event.target.trackerId); break;
      case 'predator': openSighting(event.target.sightingId); break;
      case 'site': useAtlasStore.getState().focusSite(event.target.siteId); break;
      case 'camera': {
        const cameraId = event.target.sourceCameraId;
        const site = sites.find((item) => item.cam.replaceAll(' ', '') === cameraId);
        if (site) openCameraDetails(site.id);
        break;
      }
      case 'map': close(); clearFocus(); break;
    }
  };

  const onWheel = (event: React.WheelEvent) => { if (event.ctrlKey || event.deltaY) changeZoom(event.deltaY < 0 ? .08 : -.08); };
  const handleAlert = (sightingId: string) => {
    if (sendRangerAlert(sightingId)) return;
    clearToast();
  };

  const openCameraDetails = (siteId: SiteId) => {
    const state = useAtlasStore.getState();

    try {
      sessionStorage.setItem('maleocare-map-state', JSON.stringify({
        selectedSite: siteId,
        zoom: state.zoom,
        pan: state.pan,
        cameraViews: state.cameraViews,
        focusedTrackerId: state.focusedTrackerId,
      }));
    } catch { /* Session storage can be disabled in the browser. */ }
    const view = state.cameraViews[siteId];
    const night = view?.night ? 1 : 0;
    const pan = view?.pan ?? 0;
    router.push(`/sites/${siteId}?restore=1&selected=${siteId}&viewNight=${night}&viewPan=${pan}`);
  };

  return <>
    <div className="map-wrap"><div className="terrain" ref={mapRef}
      onWheel={onWheel}
      onPointerDown={(event) => { if ((event.target as HTMLElement).closest('button,a')) return; drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const dx = event.clientX - drag.current.x;
        const dy = event.clientY - drag.current.y;
        drag.current = { x: event.clientX, y: event.clientY };
        move(travelX ? dx * 100 / travelX : 0, travelY ? dy * 80 / travelY : 0);
      }}
      onPointerUp={() => { drag.current = null; }}>
      <div className="map-world" style={{ ...worldStyle,
        ...(desktop && !panorama && artWidth < terrainSize.width && { '--map-edge': `url("${artSrc}")` }), transform: `translate(${pan.x * travelX / 100}px,${pan.y * travelY / 80}px) scale(${zoom})` }}>
        <Image className="map-art" src={artSrc}
          onError={panorama ? () => setPanorama(false) : undefined} unoptimized alt="Detailed illustrated schematic Maleo habitat map" fill preload sizes="100vw"/>
        <div className="map-markers-layer" style={{
          position: 'absolute', top: 0, bottom: 0,
          left: (artWidth - markerWidth) / 2, width: markerWidth,
          visibility: terrainSize.width ? 'visible' : 'hidden',
        }}>
          <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {maleoTrackers.map((tracker) => <path key={tracker.trackerId} className={`maleo-trail ${tracker.trackerId.toLowerCase()}`} d={tracker.trailPath} stroke={tracker.color}/>)}</svg>
        {focusedSite && <div className="map-focus-card"><span>FOCUSED SITE RECORD</span><b>{focusedSite.name}</b><button aria-label="Clear site focus" onClick={() => clearFocus()}><X size={14}/></button></div>}
        <span className="forest-label forest-one"><MarkerArt kind="forest"/>Jungle Area</span><span className="forest-label forest-two"><MarkerArt kind="forest"/>Jungle Area</span>
        {nestZones.map(({ name, x, y, side }) => name !== 'Nest Zone B' ? (
          <div key={name}>
            <button type="button" className="nest-area-hotspot" data-zone={name} style={{ left: `${x}%`, top: `${y}%` }}
              aria-label={`Explore the whole ${name} sandy nesting area`} title={`Explore ${name}`}
              onClick={event => enterZone(event, name === 'Nest Zone C' ? 'C' : 'A')}>
              <span data-label-side={side} className={name === 'Nest Zone A' ? 'nest-zone nest-zone-a' : 'nest-zone nest-zone-c'} style={{ left: '50%', top: '50%' }}>
                <b><MarkerArt kind="nest"/>{name}</b>
              </span>
            </button>
          </div>
        ) : (
          <button type="button" key={name} aria-label={name} className="nest-area-hotspot" data-zone={name}
            style={{ left: `${x}%`, top: `${y}%` }} onClick={event => enterZone(event, 'B')}>
            <span className="nest-zone nest-zone-b" data-label-side={side} style={{ left: '50%', top: '50%' }}>
              <b><MarkerArt kind="nest"/>{name}</b>
            </span>
          </button>
        ))}
        <div>
          <button type="button" className="nest-area-hotspot" data-zone="Hatchery"
            aria-label="Explore Hatchery" title="Explore Hatchery"
            onClick={event => enterZone(event, 'Hatchery')}>
            <span className="hatchery"><MarkerArt kind="hatchery"/><b>Hatchery</b></span>
          </button>
        </div>
        {contextCameras.map(({ x, y, coastalX }, index) => <span key={index} className="context-camera" aria-hidden="true" style={{ left: `${panorama ? coastalX ?? x : x}%`, top: `${y}%`, pointerEvents: 'none' }}><MarkerArt kind="camera"/></span>)}
        {maleoTrackers.map((tracker) => <TrackerMarker key={tracker.trackerId} tracker={tracker} selected={selectedTrackerId === tracker.trackerId} focused={focusedTrackerId === tracker.trackerId} reducedMotion={Boolean(reducedMotion)} onClick={() => openTracker(tracker.trackerId)}/>) }
        {predatorSightings.map((sighting) => <button key={sighting.sightingId} className="predator-marker" data-label-side={predatorLabelSide[sighting.sightingId]} data-sighting-id={sighting.sightingId} style={{ left: `${sighting.x}%`, top: `${sighting.y}%` }} onClick={(event) => { event.stopPropagation(); openSighting(sighting.sightingId); }} aria-label={`Open monitor lizard sighting ${sighting.sightingId}, ${sighting.location}, last seen ${sighting.lastSeenLabel}`}>
          <span className="predator-marker-icon"><MarkerArt kind="warning"/></span><span className="predator-label"><b>Monitor Lizard</b><small>{sighting.lastSeenLabel} · {sighting.sightingId}</small></span>
        </button>)}
        {sites.map((site) => <button type="button" key={site.id} data-label-side={cameraLabelSide[site.id]} aria-haspopup="dialog" aria-expanded={selectedSite === site.id} className={`site-pin ${selectedSite === site.id ? 'selected' : ''} ${focusedSiteId === site.id ? 'event-focused' : ''}`} style={{ left: `${cameraMapPositions[site.id].x}%`, top: `${cameraMapPositions[site.id].y}%` }} onClick={(event) => { event.stopPropagation(); openPreview(site.id); }} aria-label={`Open ${site.cam}, ${site.name}`}><span className="site-pin-icon"><MarkerArt kind="camera"/></span><span className="site-pin-label">{site.cam}</span></button>)}
        </div>
        <div className="compass" style={panorama && terrainSize.width ? { marginLeft: Math.max(0, (artWidth - terrainSize.width) / 2) } : undefined}>N<br/><span>⊙</span><div>0　2.5　5　10 km</div></div>
      </div>
      {selectedSite && <CameraPreview key={selectedSite}/>}
      <AnimatePresence>{selectedTracker && <motion.div className="tracker-popup-wrap" key={selectedTracker.trackerId} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
        <TrackerInfoPopup tracker={selectedTracker} relatedEvent={trackerEvent(selectedTracker.trackerId)} onClose={close}/>
      </motion.div>}</AnimatePresence>
      <span className="zone-tag"><b>ZONE OVERVIEW</b></span>
      <div className="map-controls"><button title="Zoom in" aria-label="Zoom in" onClick={() => changeZoom(.12)}><ZoomIn size={17}/></button><button title="Zoom out" aria-label="Zoom out" onClick={() => changeZoom(-.12)}><ZoomOut size={17}/></button><button title="Reset map" aria-label="Reset map view" onClick={reset}><RotateCcw size={16}/></button></div>
    </div></div>

    <AnimatePresence>
      {localizedZone && (
        <NestZoneLocalized origin={zoneRef} zone={localizedZone} onClose={closeZone}/>
      )}
    </AnimatePresence>
    <RecentEvents events={historyEvents} onSelect={openEventTarget}/>
    <PredatorSightingPopup sighting={selectedSighting} alertSent={selectedSighting ? alertSentSightingIds.includes(selectedSighting.sightingId) : false} onClose={close} onSendAlert={handleAlert}/>
    <AnimatePresence>{toastMessage && <motion.div className="atlas-toast" role="status" aria-live="polite" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><ShieldCheck size={17}/>{toastMessage}</motion.div>}</AnimatePresence>
  </>;
}

function Atlas() {
  const focusedTrackerId = useAtlasStore((state) => state.focusedTrackerId);
  const clearFocus = useAtlasStore((state) => state.clearFocus);
  return <main className="page"><Header/><section className="intro"><div className="intro-copy"><div className="eyebrow">HABITAT NETWORK</div><h1>Sulawesi Maleo Habitat</h1><p>Monitoring sample of nesting areas, wildlife, and field activity.</p></div>
    <div className="stats"><article className="stat stat-egg"><Egg/><div><label>Eggs Hatched</label><strong>{networkKpis.hatched}</strong></div><small>↑ 12%</small></article><article className="stat stat-alert"><AlertTriangle/><div><label>Needs Confirmation</label><strong>{networkKpis.review}</strong></div></article><article className="stat stat-cam"><Camera/><div><label>Active Cameras</label><strong>{networkKpis.cameras}</strong></div></article><article className="stat stat-protected"><ShieldCheck/><div><label>Protected Sites</label><strong>{networkKpis.protected}</strong></div></article></div>
  </section>
  <Map/>
  <div className="legend"><b>Legend</b><span><Bird/> Maleo · tracking</span><span className="red"><AlertTriangle/> Monitor lizard</span><span><MapPin/> Nest Zone</span><span><Camera/> Camera</span><span className="orange"><House/> Hatchery</span><span><Trees/> Jungle Area</span></div>
  <Splash/></main>;
}

export default function HabitatPage() { return <Atlas/>; }
