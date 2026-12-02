// Writes each chart's title from the numbers, so a title never claims more than the data shows.
import { pct, word, capital } from './format.js';

// "Four of the seven ..." — exact counts read better than vague shares for small numbers.
const ofThe = (part, whole) => (part === whole ? `All ${word(whole)}` : `${capital(word(part))} of the ${word(whole)}`);

export function modeFinding(groups) {
  const total = groups.reduce((a, g) => a + g.killed, 0);
  const top = [...groups].sort((a, b) => b.killed - a.killed)[0];
  if (!total) return 'No one was killed in the crashes shown';
  const who = top.id === 'foot' ? 'were walking or rolling' : top.id === 'vehicle' ? 'were inside a vehicle' : `were on a ${top.id === 'bike' ? 'bicycle' : 'motorcycle'}`;
  return `${capital(word(top.killed))} of the ${total} people killed ${who}`;
}

export function lightFinding(l) {
  const known = l.total - l.unknown;
  const notDay = l.dark + l.twilight;
  if (!l.total) return 'No one on foot was killed in the crashes shown';
  if (!known) return 'Light conditions are not known for these crashes';
  return `${ofThe(notDay, known)} pedestrian deaths with a known time came after dark or at twilight`;
}

export function roadFinding(owner, majorShare) {
  const total = Object.values(owner).reduce((a, b) => a + b, 0);
  const major = owner.mrn + owner.provincial;
  if (!total) return 'No crashes match these filters';
  return `${pct(major, total)}% of these crashes were on major roads, which make up ${Math.round(majorShare * 100)}% of the street network`;
}

export function heavyFinding(h) {
  if (!h.total) return 'No one walking or cycling was killed in the crashes shown';
  return `A truck or bus was involved in ${word(h.heavy)} of the ${word(h.total)} crashes that killed someone walking, rolling or cycling`;
}

export function monthFinding(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  const dark = counts[10] + counts[11] + counts[0] + counts[1];
  if (!total) return 'No deaths in the crashes shown';
  return `${ofThe(dark, total)} deaths came in the four darkest months, November to February`;
}

export function clockFinding(points) {
  const known = points.filter((p) => p.light);
  const notDay = known.filter((p) => p.light !== 'daylight').length;
  if (!known.length) return 'When crashes happened through the day';
  return `${ofThe(notDay, known.length)} crashes with a known time happened in the dark or at twilight`;
}
