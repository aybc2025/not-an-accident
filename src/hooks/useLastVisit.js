import { useEffect, useState } from 'react';

const KEY = 'not-an-accident:lastVisit';

/** The date of the visitor's previous visit (this browser only), for "new since" markers. */
export function useLastVisit() {
  const [previous] = useState(() => {
    try { return window.localStorage.getItem(KEY); } catch { return null; }
  });
  useEffect(() => {
    try { window.localStorage.setItem(KEY, new Date().toISOString().slice(0, 10)); } catch { /* storage unavailable */ }
  }, []);
  return previous;
}
