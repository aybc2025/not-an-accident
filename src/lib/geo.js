// Projects crashes onto a corridor's centreline, returning 0..1 along its length.
const dist = ([x1, y1], [x2, y2]) => Math.hypot((x2 - x1) * Math.cos((y1 * Math.PI) / 180), y2 - y1);

export function along(path, pt) {
  const lengths = path.slice(1).map((p, i) => dist(path[i], p));
  const total = lengths.reduce((a, b) => a + b, 0);
  let best = { d: Infinity, t: 0 };
  let run = 0;
  path.slice(1).forEach((b, i) => {
    const a = path[i];
    const k = Math.cos((a[1] * Math.PI) / 180);
    const ax = a[0] * k; const bx = b[0] * k; const px = pt[0] * k;
    const dx = bx - ax; const dy = b[1] - a[1];
    const u = Math.max(0, Math.min(1, ((px - ax) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(ax + u * dx - px, a[1] + u * dy - pt[1]);
    if (d < best.d) best = { d, t: (run + u * lengths[i]) / total };
    run += lengths[i];
  });
  return best.t;
}
