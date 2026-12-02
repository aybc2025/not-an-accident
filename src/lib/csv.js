const esc = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(incidents) {
  const head = ['id', 'date', 'time', 'severity', 'killed', 'seriously_injured', 'modes', 'vehicles', 'location', 'lat', 'lng', 'road_owner', 'neighbourhood', 'light', 'summary', 'sources'];
  const rows = incidents.map((i) => [
    i.id, i.date, i.time, i.severity, i.killed, i.serious,
    i.people.map((p) => p.mode).join(';'), i.vehicles.join(';'), i.location.text,
    i.location.lat, i.location.lng, i.location.roadOwner, i.location.neighbourhood,
    i.light?.condition ?? '', i.summary, i.sources.map((s) => s.url).join(' '),
  ]);
  return [head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
}

export function downloadText(name, text, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
