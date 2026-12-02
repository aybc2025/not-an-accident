import { useCallback, useEffect, useState } from 'react';

// Routes look like #/map, #/map/i/<incident-id>?sev=fatal, #/corridors/mcbride
function parse() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  return { page: parts[0] || 'map', parts: parts.slice(1), params: new URLSearchParams(query) };
}

export function useHashRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = useCallback((path, params, { replace = false } = {}) => {
    const q = params && params.toString() ? `?${params}` : '';
    const next = `#/${path}${q}`;
    if (replace) window.history.replaceState(null, '', next);
    else window.history.pushState(null, '', next);
    setRoute(parse());
  }, []);

  return { ...route, go };
}
