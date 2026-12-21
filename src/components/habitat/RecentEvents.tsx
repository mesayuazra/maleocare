'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, X } from 'lucide-react';
import { MarkerArt } from './MarkerArt';
import { AnimatePresence, motion } from 'motion/react';
import type { EventCategory, FieldEvent } from '@/data/field-records';

const filters: Array<{ id: 'all' | EventCategory; label: string }> = [
  { id: 'all', label: 'All' }, { id: 'maleo', label: 'Maleo' }, { id: 'predator', label: 'Predator' },
  { id: 'nest', label: 'Nest' }, { id: 'system', label: 'System' },
];

function EventGlyph({ category }: { category: EventCategory }) {
  const motifs = { maleo: 'adult', predator: 'warning', nest: 'nest', system: 'activity' } as const;
  return <MarkerArt kind={motifs[category]}/>;
}

function eventLinkText(event: FieldEvent) {
  switch (event.target.kind) {
    case 'tracker': return event.target.trackerId;
    case 'predator': return event.target.sightingId;
    case 'site': return event.target.siteId.replace('site-', 'SITE ');
    case 'camera': return event.target.sourceCameraId;
    case 'map': return 'Habitat map';
  }
}

export function RecentEvents({ events, onSelect, trackHandlers }: {
  events: FieldEvent[];
  onSelect: (event: FieldEvent) => void;
  trackHandlers: (id: string) => Pick<React.DOMAttributes<HTMLButtonElement>,
    'onMouseEnter' | 'onMouseLeave' | 'onFocus' | 'onBlur'>;
}) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [category, setCategory] = useState<'all' | EventCategory>('all');
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const filtered = category === 'all' ? events : events.filter((event) => event.category === category);

  useEffect(() => {
    if (!historyOpen) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setHistoryOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = document.querySelector<HTMLElement>('.events-dialog');
      if (!dialog) return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [historyOpen]);

  useEffect(() => {
    if (historyOpen) return;
    openerRef.current?.focus();
    openerRef.current = null;
  }, [historyOpen]);

  const openHistory = (event: React.MouseEvent<HTMLButtonElement>) => {
    openerRef.current = event.currentTarget;
    setHistoryOpen(true);
  };
  const selectEvent = (event: FieldEvent) => {
    setHistoryOpen(false);
    onSelect(event);
  };

  return <>
    <aside className="events" aria-labelledby="recent-events-heading">
      <div className="events-title">
        <span><i aria-hidden="true"><MarkerArt kind="activity"/></i><b id="recent-events-heading">Recent Events</b></span>
        <button className="events-view-all" onClick={openHistory}>View All <ArrowRight size={15}/></button>
      </div>
      <div className="recent-event-list">
        {events.slice(0, 3).map((event) => <button key={event.eventId} {...(event.target.kind === 'predator' ? trackHandlers(event.target.sightingId) : {})} className={`event-row ${event.category}`} onClick={() => selectEvent(event)} aria-label={`${event.title}. ${event.description}. ${event.timeLabel}. ${event.location}. ${eventLinkText(event)}`}>
          <span className="event-icon"><EventGlyph category={event.category}/></span>
          <span className="event-copy"><b>{event.title}</b><small>{event.description}</small><small className="event-location"><MapPin size={11}/>{event.location}{event.wildlifeId ? ` · ${event.wildlifeId}` : ''}</small></span>
          <time dateTime={event.occurredAt}>{event.timeLabel}</time>
        </button>)}
      </div>
    </aside>

    <AnimatePresence>
      {historyOpen && <motion.div className="events-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setHistoryOpen(false); }}>
        <motion.section className="events-dialog" role="dialog" aria-modal="true" aria-labelledby="events-dialog-title" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }}>
          <header className="events-dialog-heading"><div><span className="events-bolt"><MarkerArt kind="activity" size={20}/></span><div><h2 id="events-dialog-title">Recent Events <span>— All Activity</span></h2><p>Recorded habitat observations and local actions</p></div></div><button ref={closeRef} className="events-close" aria-label="Close event history" onClick={() => setHistoryOpen(false)}><X/></button></header>
          <div className="event-filters" aria-label="Filter events by type">
            {filters.map((item) => <button key={item.id} aria-pressed={category === item.id} className={category === item.id ? 'active' : ''} onClick={() => setCategory(item.id)}>{item.label}<span>{item.id === 'all' ? events.length : events.filter((event) => event.category === item.id).length}</span></button>)}
          </div>
          <div className="events-scroll" role="list" aria-label={`${filtered.length} events`}>
            {filtered.map((event) => <button role="listitem" key={event.eventId} className={`history-event ${event.category}`} onClick={() => selectEvent(event)}>
              <span className="history-event-icon"><EventGlyph category={event.category}/></span>
              <span className="history-event-content"><b>{event.title}</b><span>{event.description}</span><small><MapPin size={12}/>{event.location}{event.wildlifeId ? ` · ${event.wildlifeId}` : ''}</small><small><MarkerArt kind="camera" size={12}/>{event.source}{event.sourceCameraId ? ` · ${event.sourceCameraId}` : ''}</small>{event.status && <small className="history-status">Status · {event.status}</small>}</span>
              <span className="history-event-time"><time dateTime={event.occurredAt}>{event.timeLabel}</time><ArrowRight size={17}/></span>
            </button>)}
            {filtered.length === 0 && <p className="events-empty">No events in this category.</p>}
          </div>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  </>;
}
