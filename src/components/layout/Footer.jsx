import s from './layout.module.css';
import { shortDate } from '../../lib/format.js';

export function Footer({ meta }) {
  return (
    <footer className={s.footer}>
      <div className="wrap">
        <div className={s.zebra} aria-hidden="true" />
        <p>Not An Accident is an independent volunteer project. It is not affiliated with the City of New Westminster, the New Westminster Police Department or ICBC.</p>
        <p>Crash records are written from public police releases and news reports, each linked to its source. Last checked <time dateTime={meta?.lastChecked}>{shortDate(meta?.lastChecked)}</time>.</p>
        <p>Street data: City of New Westminster Open Data. Map: OpenFreeMap, OpenStreetMap contributors.</p>
      </div>
    </footer>
  );
}
