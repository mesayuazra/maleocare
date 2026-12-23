'use client';

import { useEffect, useRef } from 'react';
import { ArrowRight, Bird, Clock3, MapPin, Radio, X } from 'lucide-react';
import type { FieldEvent, MaleoTracker } from '@/data/field-records';

export function TrackerInfoPopup({ tracker, relatedEvent, onClose }: { tracker: MaleoTracker; relatedEvent?: FieldEvent; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const trigger = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (trigger instanceof HTMLElement && document.activeElement === document.body) trigger.focus({ preventScroll: true });
    };
  }, [onClose]);

  const chick = tracker.lifeStage === 'chick';
  return <section className="tracker-info-popup" role="dialog" aria-modal="false" aria-labelledby="tracker-popup-title">
    <header className="tracker-popup-header"><span className={`tracker-stage-icon ${chick ? 'chick' : 'adult'}`}><Bird aria-hidden="true"/></span><div><small>{chick ? 'MALEO CHICK' : 'ADULT MALEO'}</small><h2 id="tracker-popup-title">{tracker.trackerId}</h2></div><button ref={closeButton} aria-label={`Close ${tracker.trackerId} information`} onClick={onClose}><X/></button></header>
    <div className="tracker-status-line"><span className={`status-dot ${tracker.status}`}/><b>{tracker.status === 'active' ? 'Active tracking · simulated fixes' : 'Last Seen'}</b></div>
    <div className="tracker-facts">
      <p><MapPin/><span><small>Last-known location</small><b>{tracker.location}</b></span></p>
      <p><Clock3/><span><small>Last observation</small><b>{tracker.lastObservation.observedAt}</b></span></p>
      <p><Radio/><span><small>Position source</small><b>{tracker.lastObservation.source}</b></span></p>
    </div>
    {relatedEvent && <div className="tracker-related-sighting"><b>Related sighting</b><span>{relatedEvent.description}</span><small>{relatedEvent.location} · {relatedEvent.timeLabel} · {relatedEvent.source}</small></div>}
    <div className="tracker-history"><div><b>Movement history</b><small>{tracker.status === 'active' ? '' : 'Position held at last recorded fix'}</small></div>
      {tracker.movementHistory.map((observation) => <p key={observation.observationId}><i/><span><b>{observation.location}</b><small>{observation.observedAt} · {observation.source}</small></span>{tracker.status === 'active' && <ArrowRight aria-hidden="true"/>}</p>)}
    </div>
  </section>;
}
