import s from './charts.module.css';

const MON = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const WINTER = [0, 1, 10, 11];

/** People killed by month of year; the four darkest months in asphalt. */
export function MonthStrip({ counts }) {
  const max = Math.max(1, ...counts);
  return (
    <div className={s.months} role="img" aria-label={`Deaths by month: ${counts.join(', ')}`}>
      {counts.map((c, i) => (
        <div key={MON[i] + i} className={WINTER.includes(i) ? s.winter : ''}>
          <span className="num">{c || ''}</span>
          <i style={{ height: `${(c / max) * 80}%` }} />
          <span>{MON[i]}</span>
        </div>
      ))}
    </div>
  );
}

/** People killed and seriously injured each year, stacked. */
export function YearTrend({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.killed + r.serious));
  return (
    <>
      <div className={s.years} role="img" aria-label={rows.map((r) => `${r.year}: ${r.killed} killed, ${r.serious} seriously injured`).join('; ')}>
        {rows.map((r) => (
          <div key={r.year}>
            <b>{String(r.year).slice(2)}</b>
            <i className={s.k} style={{ height: `${(r.killed / max) * 80}%` }} />
            <i className={s.sv} style={{ height: `${(r.serious / max) * 80}%` }} />
          </div>
        ))}
      </div>
    </>
  );
}

/** ICBC's yearly count of all reported crashes, for scale. */
export function IcbcBars({ years, values }) {
  const max = Math.max(...values);
  return (
    <div className={s.icbc}>
      {years.map((y, i) => (
        <div className={s.icbcRow} key={y}>
          <span className="num">{y}</span>
          <i style={{ width: `${(values[i] / max) * 100}%` }} />
          <span className="num">{values[i].toLocaleString('en-CA')}</span>
        </div>
      ))}
    </div>
  );
}
