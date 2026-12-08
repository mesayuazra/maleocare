'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, Camera, Clock3, MapPin, ShieldAlert, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PredatorSighting } from '@/data/field-records';

function MonitorLizardIllustration() {
  return <svg className="lizard-art" viewBox="0 0 480 250" role="img" aria-label="Illustration of a monitor lizard in forest leaf litter">
    <defs><linearGradient id="lizardBody" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#514537"/><stop offset=".52" stopColor="#8b704e"/><stop offset="1" stopColor="#40392f"/></linearGradient><linearGradient id="lizardGround" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#78845a"/><stop offset="1" stopColor="#d8c69f"/></linearGradient></defs>
    <rect width="480" height="250" rx="18" fill="url(#lizardGround)"/><path d="M0 190 Q95 155 176 197 T350 183 T480 190 V250 H0Z" fill="#766746" opacity=".62"/>
    <g fill="#536144" opacity=".82"><path d="M40 207q25-61 42 0q-17-17-42 0M98 222q30-73 48 0q-22-21-48 0M389 208q24-68 40 0q-20-18-40 0"/><path d="M23 73q21-44 38 0q-19-12-38 0M420 72q22-43 37 0q-19-12-37 0"/></g>
    <g fill="url(#lizardBody)" stroke="#392f26" strokeWidth="3" strokeLinejoin="round"><path d="M102 151 Q63 159 33 184 Q75 174 120 171 Q150 212 222 203 Q276 200 310 166 Q343 174 371 159 Q403 149 437 160 Q416 136 382 137 Q347 116 300 126 Q254 99 201 118 Q153 124 132 143Z"/><path d="M177 185l-25 35 21 4 41-24M279 185l20 37 19-2-4-47"/><path d="M365 149l33 27 18-3-22-38"/><path d="M130 152l-21 31 18 7 30-29"/></g>
    <path d="M305 133 Q348 117 380 138 L402 148 Q374 167 342 157Z" fill="#a98558" stroke="#392f26" strokeWidth="3"/><circle cx="373" cy="139" r="5" fill="#e9bc57"/><circle cx="374" cy="139" r="2.2" fill="#24211d"/><path d="M392 152l18 1" stroke="#392f26" strokeWidth="3" strokeLinecap="round"/>
    <g fill="#d3b27a" opacity=".9"><circle cx="208" cy="137" r="3"/><circle cx="231" cy="130" r="2.6"/><circle cx="252" cy="141" r="3"/><circle cx="277" cy="133" r="2.3"/><circle cx="190" cy="156" r="2.4"/><circle cx="229" cy="160" r="2.8"/><circle cx="266" cy="155" r="2.4"/><circle cx="303" cy="149" r="2.2"/></g>
  </svg>;
}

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
        <header className="predator-dialog-heading"><span className="predator-emblem"><AlertTriangle aria-hidden="true"/></span><div><small>PREDATOR MONITORING · {sighting.sightingId}</small><h2 id="predator-dialog-title">Monitor Lizard Sighting</h2></div><button ref={closeRef} aria-label="Close predator sighting" onClick={onClose}><X/></button></header>
        <div className="predator-dialog-content">
          <div className="predator-image-wrap"><MonitorLizardIllustration/><span>Illustrative species artwork</span></div>
          <div className="predator-details"><h3>{sighting.species}</h3><div className="predator-fact"><MapPin/><span><small>Sighting location</small><b>{sighting.location}</b></span></div><div className="predator-fact"><Clock3/><span><small>Last seen</small><b>{sighting.lastSeenLabel} · sample sighting</b><time>{sighting.observedAt}</time></span></div><div className="predator-fact"><Camera/><span><small>Observation source</small><b>{sighting.source}</b></span></div><div className="predator-fact"><MapPin/><span><small>Nearby nesting site</small><b>{sighting.nearbySite}</b></span></div></div>
        </div>
        <div className={`predator-risk ${sighting.risk === 'Review recommended' ? 'elevated' : ''}`}><span className="risk-icon"><ShieldAlert/></span><div><small>RISK STATUS · {sighting.risk.toUpperCase()}</small><b>{sighting.riskExplanation}</b></div></div>
        {alertSent && <p className="alert-recorded" role="status">In-app alert recorded for {sighting.sightingId}. No external message was sent.</p>}
        <button className="send-alert-button" disabled={alertSent} onClick={() => onSendAlert(sighting.sightingId)}><AlertTriangle/>{alertSent ? 'Alert sent · simulated' : 'Send Alert to Ranger'}</button>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
