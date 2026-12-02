import { lightAt } from './light.js';
import { MODES, HEAVY } from '../constants.js';
import { measuresFor } from './countermeasures.js';

/** Adds the computed fields every view uses. Never stored in the data files. */
export function enrich(incidents, measures) {
  const out = incidents.map((inc) => {
    const [y, m] = inc.date.split('-').map(Number);
    const killed = inc.people.filter((p) => p.outcome === 'killed').length;
    const serious = inc.people.filter((p) => p.outcome === 'serious').length;
    const groups = [...new Set(inc.people.map((p) => MODES[p.mode]?.group ?? 'unknown'))];
    const hour = inc.time ? Number(inc.time.split(':')[0]) : null;
    const base = { ...inc, year: y, month: m, hour, killed, serious, groups, heavy: inc.vehicles.some((v) => HEAVY.includes(v)) };
    base.light = lightAt(base);
    base.matches = measuresFor(base, measures).map((x) => x.id);
    return base;
  });
  spreadDuplicates(out);
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** Crashes at the same spot get a small display offset so every marker can be tapped. */
function spreadDuplicates(list) {
  const seen = new Map();
  for (const inc of list) {
    const key = `${inc.location.lat},${inc.location.lng}`;
    const n = seen.get(key) ?? 0;
    seen.set(key, n + 1);
    const angle = n * 2.4;
    const r = n === 0 ? 0 : 0.00028 * Math.sqrt(n);
    inc.display = [inc.location.lng + r * Math.cos(angle) * 1.5, inc.location.lat + r * Math.sin(angle)];
  }
}
