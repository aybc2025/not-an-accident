import s from './corridor.module.css';
import { along } from '../../lib/geo.js';
import { incidentDate } from '../../lib/format.js';

/** A road drawn as a straight line from end to end, with each crash placed where it happened along it. */
export function CorridorStrip({ corridor, onSelect }) {
  const placed = corridor.incidents
    .map((i) => ({ i, t: along(corridor.path, [i.location.lng, i.location.lat]) }))
    .sort((a, b) => a.t - b.t);
  return (
    <div className={s.strip}>
      <div className={s.line} />
      {placed.map(({ i, t }, n) => (
        <span key={`y${i.id}`} className={s.year} style={{ left: `${4 + t * 92}%`, top: n % 2 ? 0 : 14 }} aria-hidden="true">{i.year}</span>
      ))}
      {placed.map(({ i, t }) => (
        <button key={i.id} type="button" className={`${s.dot} ${i.severity === 'fatal' ? s.fatal : s.serious}`}
          style={{ left: `${4 + t * 92}%` }} onClick={() => onSelect(i.id)} aria-label={`${incidentDate(i)}: ${i.title}`} />
      ))}
      <span className={s.end}>{corridor.ends[0]}</span>
      <span className={s.end}>{corridor.ends[1]}</span>
    </div>
  );
}
