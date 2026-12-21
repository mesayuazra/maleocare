'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { MarkerArt } from './MarkerArt';
import { AnimatePresence, motion } from 'motion/react';
import { trackLabels, type PredatorSighting } from '@/data/field-records';

export function PredatorSightingPopup({ sighting, alertSent, onClose, onSendAlert }: {
  sighting: PredatorSighting | null; alertSent: boolean; onClose: () => void; onSendAlert: (sightingId: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!sighting) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sighting, onClose]);

  return <AnimatePresence>
    {sighting && <motion.div className="predator-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="predator-dialog" role="dialog" aria-modal="true" aria-labelledby="predator-dialog-title" initial={{ opacity: 0, y: 16, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }}>
        <header className="predator-dialog-heading"><span className="predator-emblem"><MarkerArt kind="warning"/></span><div><small>PREDATOR MONITORING · {sighting.sightingId}</small><h2 id="predator-dialog-title">Monitor Lizard Sighting</h2></div><button ref={closeRef} aria-label="Close predator sighting" onClick={onClose}><X/></button></header>
        <div className="predator-dialog-content">
          <div className="predator-image-wrap">
            <Image
              className="lizard-art"
              src="/assets/wildlife/monitor-lizard.png"
              alt="Monitor lizard walking along a forest stream"
              width={1448}
              height={1086}
              style={{ aspectRatio: '480 / 250', objectPosition: '96% 47%' }}
            />
          </div>
          <div className="predator-details"><h3>{sighting.species}</h3><div className="predator-fact"><MarkerArt kind="site"/><span><small>Sighting location</small><b>{sighting.location}</b></span></div><div className="predator-fact"><MarkerArt kind="clock"/><span><small>Last seen</small><b>{sighting.lastSeenLabel} · sample sighting</b><time>{sighting.observedAt}</time><b>{trackLabels[sighting.track.kind]}</b></span></div><div className="predator-fact"><MarkerArt kind="camera"/><span><small>Observation source</small><b>{sighting.source}</b></span></div><div className="predator-fact"><MarkerArt kind="nest"/><span><small>Nearby nesting site</small><b>{sighting.nearbySite}</b></span></div></div>
        </div>
        <div className={`predator-risk ${sighting.risk === 'Review recommended' ? 'elevated' : ''}`}><span className="risk-icon"><MarkerArt kind="risk"/></span><div><small>RISK STATUS · {sighting.risk.toUpperCase()}</small><b>{sighting.riskExplanation}</b></div></div>
        <button className="send-alert-button" disabled={alertSent} onClick={() => onSendAlert(sighting.sightingId)}><MarkerArt kind="bell" size={24}/>{alertSent ? 'Alert sent' : 'Send Alert to Ranger'}</button>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
