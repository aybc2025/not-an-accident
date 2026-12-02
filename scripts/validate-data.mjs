// Checks every data file before a build or commit. Exits non-zero on any problem.
import { readFileSync } from 'node:fs';
import { insideCity } from './lib/geo.mjs';

const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const errors = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);

const SEVERITY = ['fatal', 'serious'];
const MODES = ['walking', 'skateboard', 'cycling', 'motorcycle', 'vehicle', 'unknown'];
const OUTCOMES = ['killed', 'serious'];
const VEHICLES = ['car', 'suv-pickup', 'van', 'bus', 'commercial-truck', 'semi', 'motorcycle', 'unknown'];
const OWNERS = ['provincial', 'mrn', 'city', 'private'];
const SOURCE_TYPES = ['police', 'news', 'city', 'court', 'coroner'];
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const isHttps = (u) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };

const { incidents } = read('incidents.json');
const ids = new Set();
for (const i of incidents) {
  const id = i.id || '(no id)';
  if (!/^\d{4}-\d{2}(-\d{2})?-[a-z0-9-]+$/.test(id)) fail(id, 'id must be date-slug, lowercase');
  if (ids.has(id)) fail(id, 'duplicate id');
  ids.add(id);
  if (!isDate(i.date)) fail(id, 'date must be YYYY-MM-DD');
  if (Date.parse(i.date) > Date.now()) fail(id, 'date is in the future');
  if (i.time !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(i.time)) fail(id, 'time must be HH:MM or null');
  if (!['day', 'month'].includes(i.datePrecision)) fail(id, 'datePrecision must be day or month');
  if (!SEVERITY.includes(i.severity)) fail(id, 'bad severity');
  if (!i.title || !i.summary) fail(id, 'title and summary are required');
  if (!Array.isArray(i.people) || !i.people.length) fail(id, 'at least one person required');
  for (const p of i.people ?? []) {
    if (!MODES.includes(p.mode)) fail(id, `bad mode ${p.mode}`);
    if (!OUTCOMES.includes(p.outcome)) fail(id, `bad outcome ${p.outcome}`);
    if (p.name) fail(id, 'names are not published');
  }
  const killed = (i.people ?? []).some((p) => p.outcome === 'killed');
  if ((i.severity === 'fatal') !== killed) fail(id, 'severity must be fatal exactly when someone was killed');
  for (const v of i.vehicles ?? []) if (!VEHICLES.includes(v)) fail(id, `bad vehicle ${v}`);
  const loc = i.location ?? {};
  if (typeof loc.lat !== 'number' || typeof loc.lng !== 'number') fail(id, 'missing coordinates: run npm run geocode');
  else if (!loc.border && !insideCity([loc.lng, loc.lat])) fail(id, 'coordinates are outside New Westminster');
  if (loc.roadOwner && !OWNERS.includes(loc.roadOwner)) fail(id, `bad roadOwner ${loc.roadOwner}`);
  if (!Array.isArray(i.sources) || !i.sources.length) fail(id, 'at least one source required');
  for (const s of i.sources ?? []) {
    if (!isHttps(s.url)) fail(id, `source must be an https URL: ${s.url}`);
    if (!s.outlet || !s.title) fail(id, 'source needs outlet and title');
    if (!SOURCE_TYPES.includes(s.type)) fail(id, `bad source type ${s.type}`);
  }
  for (const f of i.followUps ?? []) if (!isHttps(f.url)) fail(id, 'follow-up needs an https source');
  if (!i.review?.status) fail(id, 'review.status required');
}

const meta = read('meta.json');
if (!isDate(meta.lastChecked)) fail('meta', 'lastChecked must be a date');
for (const m of read('countermeasures.json').measures) if (!isHttps(m.source.url)) fail(m.id, 'measure source must be https');
for (const c of read('case-studies.json').cases) for (const s of c.sources) if (!isHttps(s.url)) fail(c.place, 'case source must be https');

if (errors.length) {
  console.error(`Data check failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Data check passed: ${incidents.length} incidents.`);
