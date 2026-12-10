'use client';

import { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { NestAScene } from './NestAScene';

type Props = { onClose: () => void; onOpenCamera: () => void };

/** Full-bleed localized habitat. One camera hotspot; no duplicated action row. */
export function NestZoneALocalized({ onClose, onOpenCamera }: Props) {
  const backRef = useRef<HTMLButtonElement>(null);
  const reduced = Boolean(useReducedMotion());

  useEffect(() => {
    backRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      className="nest-explore-backdrop"
      role="presentation"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.25 }}
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.section
        className="nest-explore-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Nest Zone A habitat close-up"
        initial={reduced ? false : { opacity: 0, scale: 0.82 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduced ? undefined : { opacity: 0, scale: 0.91 }}
        transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <NestAScene mode="habitat" onOpenCamera={onOpenCamera} />
        <button type="button" ref={backRef} className="nest-explore-back" onClick={onClose}>
          <ArrowLeft size={16} /> Habitat Map
        </button>
      </motion.section>
    </motion.div>
  );
}
