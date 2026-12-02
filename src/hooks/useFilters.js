import { useMemo } from 'react';
import { applyFilters, filtersToParams, parseFilters } from '../lib/filters.js';

/** Filter state lives in the URL so any view can be shared. */
export function useFilters(route, incidents) {
  const filters = useMemo(() => parseFilters(route.params), [route.params]);
  const visible = useMemo(() => (incidents ? applyFilters(incidents, filters) : []), [incidents, filters]);
  const path = ['map', ...route.parts].join('/');
  const setFilters = (next) => route.go(route.page === 'map' ? path : 'map', filtersToParams(next), { replace: true });
  return { filters, visible, setFilters };
}
