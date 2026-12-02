import s from './map.module.css';
import { Icon } from '../common/Icon.jsx';

/** City-wide ICBC counts. Shown with the ICBC layer; doubles as the explanation while locations are pending. */
export function IcbcPanel({ official, hasLocations, onClose }) {
  const { years, series, source, note } = official.icbc;
  const max = Math.max(...series.all);
  return (
    <section className={s.icbc} aria-label="ICBC reported crashes">
      <button type="button" className={s.close} onClick={onClose}><Icon name="close" title="Close ICBC panel" /></button>
      <h3>Crashes reported to ICBC in New Westminster</h3>
      {years.map((y, i) => (
        <div key={y} className={s.icbcRow}>
          <span className="num">{y}</span>
          <i style={{ width: `${(series.all[i] / max) * 100}%` }} />
          <span>{series.all[i].toLocaleString('en-CA')}</span>
        </div>
      ))}
      <p>Of these, {series.pedestrian.at(-1)} involved a pedestrian and {series.cyclist.at(-1)} a cyclist in {years.at(-1)}. {note}</p>
      {!hasLocations && <p>Crash locations from ICBC will appear on the map once the location export is added.</p>}
      <p><a href={source.url} target="_blank" rel="noopener noreferrer">ICBC open data</a></p>
    </section>
  );
}
