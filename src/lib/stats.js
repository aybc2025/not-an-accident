// Aggregations used by the charts and the crosswalk count. Pure functions over enriched incidents.
import { MODE_GROUPS } from '../constants.js';

const people = (list, outcome) => list.flatMap((i) => i.people.filter((p) => !outcome || p.outcome === outcome).map((p) => ({ ...p, inc: i })));
const groupOf = (p) => ({ walking: 'foot', skateboard: 'foot', cycling: 'bike', motorcycle: 'motorcycle', vehicle: 'vehicle' }[p.mode] ?? 'unknown');

export function totals(list) {
  return {
    crashes: list.length,
    fatalCrashes: list.filter((i) => i.severity === 'fatal').length,
    seriousCrashes: list.filter((i) => i.severity === 'serious').length,
    killed: people(list, 'killed').length,
    serious: people(list, 'serious').length,
  };
}

export function byGroup(list) {
  return MODE_GROUPS.map((g) => ({
    ...g,
    killed: people(list, 'killed').filter((p) => groupOf(p) === g.id).length,
    serious: people(list, 'serious').filter((p) => groupOf(p) === g.id).length,
  }));
}

export function footLight(list) {
  const foot = people(list, 'killed').filter((p) => groupOf(p) === 'foot');
  const c = { daylight: 0, twilight: 0, dark: 0, unknown: 0 };
  for (const p of foot) c[p.inc.light?.condition ?? 'unknown'] += 1;
  return { ...c, total: foot.length };
}

export function byOwner(list) {
  const c = { provincial: 0, mrn: 0, city: 0, private: 0 };
  for (const i of list) c[i.location.roadOwner] = (c[i.location.roadOwner] ?? 0) + 1;
  return c;
}

export function heavyVulnerable(list) {
  const fatal = list.filter((i) => i.severity === 'fatal' && i.groups.some((g) => g === 'foot' || g === 'bike'));
  return { total: fatal.length, heavy: fatal.filter((i) => i.heavy).length };
}

export function byYear(list, from, to) {
  const rows = [];
  for (let y = from; y <= to; y++) {
    const inYear = list.filter((i) => i.year === y);
    rows.push({ year: y, killed: people(inYear, 'killed').length, serious: people(inYear, 'serious').length });
  }
  return rows;
}

export function byMonth(list) {
  const counts = Array(12).fill(0);
  for (const p of people(list, 'killed')) counts[p.inc.month - 1] += 1;
  return counts;
}

export function clockPoints(list) {
  return list.filter((i) => i.time && i.datePrecision === 'day').map((i) => {
    const [h, m] = i.time.split(':').map(Number);
    return { id: i.id, minutes: h * 60 + m, severity: i.severity, light: i.light?.condition, foot: i.groups.includes('foot') };
  });
}

export function byCorridor(list, corridors) {
  return corridors.map((c) => {
    const re = new RegExp(c.match, 'i');
    // Only the road(s) the crash happened on: "X at Y" counts for both, "X between Y and Z" only for X.
    const hits = list.filter((i) => re.test(i.location.text.split(' between ')[0]));
    return { ...c, incidents: hits, killed: people(hits, 'killed').length, serious: people(hits, 'serious').length };
  });
}
