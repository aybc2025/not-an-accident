import { SINCE_YEAR, MODE_GROUPS } from '../constants.js';

const thisYear = new Date().getFullYear();

export const DEFAULT_FILTERS = {
  sev: ['fatal', 'serious'],
  groups: [],
  heavy: false,
  dark: false,
  owner: [],
  from: SINCE_YEAR,
  to: thisYear,
  fix: null,
};

const LISTS = ['sev', 'groups', 'owner'];

export function parseFilters(params) {
  const f = { ...DEFAULT_FILTERS };
  for (const k of LISTS) if (params.has(k)) f[k] = params.get(k).split(',').filter(Boolean);
  if (params.has('heavy')) f.heavy = params.get('heavy') === '1';
  if (params.has('dark')) f.dark = params.get('dark') === '1';
  if (params.has('from')) f.from = Number(params.get('from')) || SINCE_YEAR;
  if (params.has('to')) f.to = Number(params.get('to')) || thisYear;
  if (params.has('fix')) f.fix = params.get('fix');
  return f;
}

export function filtersToParams(f) {
  const p = new URLSearchParams();
  for (const k of LISTS) if (String(f[k]) !== String(DEFAULT_FILTERS[k])) p.set(k, f[k].join(','));
  if (f.heavy) p.set('heavy', '1');
  if (f.dark) p.set('dark', '1');
  if (f.from !== SINCE_YEAR) p.set('from', f.from);
  if (f.to !== thisYear) p.set('to', f.to);
  if (f.fix) p.set('fix', f.fix);
  return p;
}

export const isDefault = (f) => filtersToParams(f).toString() === '';

export function applyFilters(incidents, f) {
  return incidents.filter((i) => {
    if (!f.sev.includes(i.severity)) return false;
    if (f.groups.length && !i.groups.some((g) => f.groups.includes(g))) return false;
    if (f.heavy && !i.heavy) return false;
    if (f.dark && !['dark', 'twilight'].includes(i.light?.condition)) return false;
    if (f.owner.length && !f.owner.includes(i.location.roadOwner)) return false;
    if (f.fix && !i.matches.includes(f.fix)) return false;
    return i.year >= f.from && i.year <= f.to;
  });
}

export function describeFilters(f) {
  const bits = [];
  if (f.sev.length === 1) bits.push(f.sev[0] === 'fatal' ? 'fatal' : 'serious-injury');
  if (f.groups.length) bits.push(f.groups.map((g) => MODE_GROUPS.find((x) => x.id === g)?.label.toLowerCase()).join(' or '));
  if (f.heavy) bits.push('heavy-vehicle');
  if (f.dark) bits.push('after-dark');
  return `${bits.join(' ')} crashes from ${f.from} to ${f.to}`.trim();
}
