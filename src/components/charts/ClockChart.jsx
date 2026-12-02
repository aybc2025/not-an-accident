import s from './charts.module.css';

const R = 80;
const pt = (minutes, r) => {
  const a = (minutes / 1440) * 2 * Math.PI - Math.PI / 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
const FILL = { dark: '#22262a', twilight: '#5e656c', daylight: '#ffffff' };

/** A 24-hour clock: midnight at the top. Each dot is a crash, shaded by the light at that moment. */
export function ClockChart({ points }) {
  return (
    <svg className={s.clock} viewBox="-110 -110 220 220" role="img" aria-label={`${points.length} crashes by time of day`}>
      <circle r={R} fill="none" stroke="#d3d6d4" strokeWidth="22" />
      {[0, 6, 12, 18].map((h) => {
        const [x, y] = pt(h * 60, R - 30);
        return <text key={h} x={x} y={y + 4} textAnchor="middle" fontSize="12" fill="#5e656c" fontFamily="var(--mono)">{h === 0 ? '0:00' : `${h}:00`}</text>;
      })}
      {points.map((p, i) => {
        const [x, y] = pt(p.minutes, R + (i % 2 ? 4 : -4));
        return (
          <circle key={p.id} cx={x} cy={y} r={p.severity === 'fatal' ? 6.5 : 5}
            fill={FILL[p.light] ?? '#d3d6d4'} stroke={p.severity === 'fatal' ? '#c8102e' : '#f2a900'} strokeWidth="2.5" />
        );
      })}
    </svg>
  );
}
