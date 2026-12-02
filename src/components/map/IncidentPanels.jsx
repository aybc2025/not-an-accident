import { useEffect, useRef, useState } from 'react';
import s from './map.module.css';
import { Icon } from '../common/Icon.jsx';
import { IncidentDetails } from './IncidentDetails.jsx';

function useDismiss(onClose, ref) {
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const key = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); prev?.focus?.(); };
  }, [onClose, ref]);
}

/** Desktop: a floating window pinned to the crash's marker. */
export function IncidentPopup({ inc, measures, pos, height, onClose }) {
  const ref = useRef(null);
  useDismiss(onClose, ref);
  if (!pos) return null;
  // Open on whichever side of the marker has more room, and never run past the map's edge.
  const below = pos.y < height / 2;
  const room = Math.max(180, (below ? height - pos.y : pos.y) - 40);
  return (
    <div
      ref={ref} tabIndex={-1} role="dialog" aria-labelledby="incident-title"
      className={`${s.popup} ${below ? s.below : ''}`} style={{ left: pos.x, top: pos.y, maxHeight: room }}
    >
      <button type="button" className={s.close} onClick={onClose}><Icon name="close" title="Close" /></button>
      <IncidentDetails inc={inc} measures={measures} titleId="incident-title" />
    </div>
  );
}

/** Phone: a sheet from the bottom of the screen that can expand to nearly full height. */
export function IncidentSheet({ inc, measures, onClose }) {
  const ref = useRef(null);
  const [full, setFull] = useState(false);
  useDismiss(onClose, ref);
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-labelledby="incident-title" className={`${s.sheet} ${full ? s.full : ''}`}>
      <button type="button" className={s.grab} aria-label={full ? 'Shrink details' : 'Expand details'} onClick={() => setFull(!full)} />
      <button type="button" className={s.close} onClick={onClose}><Icon name="close" title="Close" /></button>
      <IncidentDetails inc={inc} measures={measures} titleId="incident-title" />
    </div>
  );
}
