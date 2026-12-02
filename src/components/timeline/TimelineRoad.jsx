import s from './timeline.module.css';
import { Icon } from '../common/Icon.jsx';
import { SINCE_YEAR } from '../../constants.js';
import { shortDate, incidentDate } from '../../lib/format.js';

const END_YEAR = new Date().getFullYear();
const SPAN = END_YEAR + 1 - SINCE_YEAR;
const at = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return ((y - SINCE_YEAR) + ((m - 1) + ((d || 15) - 1) / 31) / 12) / SPAN;
};

/**
 * The timeline drawn as a road: deaths above the centre line, serious injuries below.
 * The two sliders narrow the years shown on the map; Play steps through crashes in date order.
 */
export function TimelineRoad({ all, filters, setFilters, selectedId, onSelect, timeline }) {
  const inRange = (i) => i.year >= filters.from && i.year <= filters.to && filters.sev.includes(i.severity);
  const left = (filters.from - SINCE_YEAR) / SPAN;
  const right = (filters.to + 1 - SINCE_YEAR) / SPAN;
  const ticks = [];
  for (let y = SINCE_YEAR; y <= END_YEAR; y += SPAN > 8 ? 2 : 1) ticks.push(y);

  return (
    <section className={s.tl} aria-label="Timeline">
      <div className={s.head}>
        <div>
          <strong>{filters.from === filters.to ? filters.from : `${filters.from} to ${filters.to}`}</strong>
          <span> {timeline.playing ? `playing: ${shortDate(timeline.cursor)}` : 'drag the sliders to narrow the years'}</span>
        </div>
        <button type="button" className={s.play} onClick={timeline.playing ? timeline.stop : timeline.play}>
          <Icon name={timeline.playing ? 'pause' : 'play'} title={timeline.playing ? 'Stop' : 'Play crashes in date order'} />
        </button>
      </div>
      <div className={s.road}>
        <div className={s.brush} style={{ left: `${left * 100}%`, right: `${(1 - right) * 100}%` }} />
        {all.map((i) => {
          const hidden = timeline.cursor && i.date.slice(0, 7) > timeline.cursor;
          const cls = [s.mark, i.severity === 'fatal' ? s.fatal : s.serious, inRange(i) ? '' : s.dim, hidden ? s.hidden : '', i.id === selectedId ? s.sel : ''].join(' ');
          return (
            <button
              key={i.id} type="button" className={cls} style={{ left: `${at(i.date) * 100}%` }}
              onClick={() => onSelect(i.id)} aria-label={`${incidentDate(i)}: ${i.title}`} tabIndex={inRange(i) ? 0 : -1}
            />
          );
        })}
      </div>
      <div className={s.years} aria-hidden="true">
        {ticks.map((y) => <span key={y} style={{ left: `${((y - SINCE_YEAR) / SPAN) * 100}%` }}>{y}</span>)}
      </div>
      <div className={s.range}>
        <label htmlFor="tl-from">From</label>
        <input id="tl-from" type="range" min={SINCE_YEAR} max={END_YEAR} value={filters.from}
          onChange={(e) => setFilters({ ...filters, from: Math.min(Number(e.target.value), filters.to) })} />
        <label htmlFor="tl-to">To</label>
        <input id="tl-to" type="range" min={SINCE_YEAR} max={END_YEAR} value={filters.to}
          onChange={(e) => setFilters({ ...filters, to: Math.max(Number(e.target.value), filters.from) })} />
      </div>
    </section>
  );
}
