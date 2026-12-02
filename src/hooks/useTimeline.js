import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useMediaQuery.js';

/**
 * Plays crashes in date order by moving the end of the visible range forward one month at a time.
 * Returns the cut-off date ("YYYY-MM") or null when not playing.
 */
export function useTimeline(fromYear, toYear) {
  const reduced = useReducedMotion();
  const [cursor, setCursor] = useState(null);
  const timer = useRef(null);

  const stop = () => { clearInterval(timer.current); timer.current = null; setCursor(null); };

  const play = () => {
    clearInterval(timer.current);
    let y = fromYear; let m = 1;
    setCursor(`${y}-01`);
    timer.current = setInterval(() => {
      m += 1;
      if (m > 12) { m = 1; y += 1; }
      if (y > toYear) { clearInterval(timer.current); timer.current = null; setCursor(null); return; }
      setCursor(`${y}-${String(m).padStart(2, '0')}`);
    }, reduced ? 220 : 90);
  };

  useEffect(() => () => clearInterval(timer.current), []);
  return { cursor, playing: cursor !== null, play, stop };
}
