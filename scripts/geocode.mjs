// Fills in coordinates, road owner and neighbourhood for incidents that lack them.
// Uses City of New Westminster open data (intersections, street centrelines).
// Usage: node scripts/geocode.mjs   (rewrites public/data/incidents.json in place)
import { readFileSync, writeFileSync } from 'node:fs';
import { geo, metres, neighbourhoodOf } from './lib/geo.mjs';

const FILE = new URL('../public/data/incidents.json', import.meta.url);
const OWNER_RANK = { provincial: 3, mrn: 2, city: 1 };
const ownerOf = (o) => (o === 'Province' ? 'provincial' : o === 'CNW/Translink' ? 'mrn' : 'city');
const norm = (s) => (s || '').toUpperCase().trim();

function intersection(streets) {
  const want = streets.map(norm);
  const hit = geo.intersections.find((i) => {
    const tokens = i.n.split(',').map(norm);
    return want.every((w) => tokens.includes(w));
  });
  if (!hit) throw new Error(`No intersection for ${want.join(' & ')}`);
  return hit.c;
}

function block(street, num) {
  const segs = geo.streets.filter(
    (s) => norm(s.n) === norm(street) && String(s.b).split('/').includes(String(num)),
  );
  if (!segs.length) throw new Error(`No block ${num} on ${street}`);
  const n = segs.length;
  return [segs.reduce((a, s) => a + s.m[0], 0) / n, segs.reduce((a, s) => a + s.m[1], 0) / n];
}

function resolve(spec) {
  if (spec.type === 'intersection') return intersection(spec.streets);
  if (spec.type === 'block') return block(spec.street, spec.block);
  if (spec.type === 'between') {
    const [a, b] = spec.streets.map(intersection);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }
  throw new Error(`Unknown geocode type ${spec.type}`);
}

function namesIn(spec) {
  if (spec.type === 'block') return [norm(spec.street)];
  return spec.streets.flat().map(norm);
}

function roadOwner(pt, spec) {
  const names = namesIn(spec);
  const near = geo.streets.filter((s) => metres(pt, s.m) < 160);
  const named = near.filter((s) => names.some((n) => norm(s.n) === n || norm(s.n).endsWith(n.replace(/^E /, ''))));
  const pool = named.length ? named : near;
  return pool.reduce((best, s) => {
    const o = ownerOf(s.o);
    return OWNER_RANK[o] > OWNER_RANK[best] ? o : best;
  }, 'city');
}

const round = (v) => Math.round(v * 1e5) / 1e5;
const data = JSON.parse(readFileSync(FILE, 'utf8'));
let changed = 0;
for (const inc of data.incidents) {
  const loc = inc.location;
  const spec = loc.geocode;
  if (loc.lat == null || loc.lng == null) {
    if (!spec) throw new Error(`${inc.id}: no coordinates and no geocode spec`);
    const [lng, lat] = resolve(spec);
    loc.lng = round(lng);
    loc.lat = round(lat);
    changed++;
  }
  const pt = [loc.lng, loc.lat];
  if (!loc.roadOwner && spec) loc.roadOwner = roadOwner(pt, spec);
  if (!loc.neighbourhood) loc.neighbourhood = neighbourhoodOf(pt);
  if (!loc.precision) loc.precision = spec ? (spec.type === 'block' || spec.type === 'between' ? 'block' : 'intersection') : 'approximate';
}
writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Geocoded ${changed} incident(s); ${data.incidents.length} total.`);
