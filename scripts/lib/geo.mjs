// Shared geometry helpers for the data scripts (no dependencies).
import { readFileSync } from 'node:fs';

const load = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8'));

export const geo = {
  intersections: load('data/geo/intersections.json'),
  streets: load('data/geo/streets.json'),
  neighbourhoods: load('data/geo/neighbourhoods.json'),
  boundary: load('public/data/boundary.geojson'),
};

const toRad = (d) => (d * Math.PI) / 180;
export function metres([lng1, lat1], [lng2, lat2]) {
  const x = toRad(lng2 - lng1) * Math.cos(toRad((lat1 + lat2) / 2));
  const y = toRad(lat2 - lat1);
  return Math.hypot(x, y) * 6371000;
}

export function pointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const inPolys = (pt, polys) => polys.some((poly) => pointInRing(pt, poly[0]));

export function insideCity(pt) {
  return geo.boundary.features.some((f) => inPolys(pt, f.geometry.coordinates));
}

// The city layer includes river polygons ("North Arm ..."); prefer land neighbourhoods,
// and fall back to the nearest land neighbourhood for points on the riverfront.
const isRiver = (n) => n.name.startsWith('North Arm');
export function neighbourhoodOf(pt) {
  const land = geo.neighbourhoods.filter((n) => !isRiver(n));
  const hit = land.find((n) => inPolys(pt, n.polys));
  if (hit) return hit.name;
  let best = null;
  let bestD = Infinity;
  for (const n of land) {
    for (const poly of n.polys) {
      for (const v of poly[0]) {
        const d = metres(pt, v);
        if (d < bestD) { bestD = d; best = n.name; }
      }
    }
  }
  return bestD < 400 ? best : null;
}
