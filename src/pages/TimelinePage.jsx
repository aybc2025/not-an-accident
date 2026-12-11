import { useEffect } from 'react';
import s from './pages.module.css';
import ts from '../components/timeline/vertical.module.css';
import { IncidentDetails } from '../components/map/IncidentDetails.jsx';
import { Icon } from '../components/common/Icon.jsx';
import { totals } from '../lib/stats.js';
import { incidentDate, plural } from '../lib/format.js';

const linkTo = (id) => `${window.location.href.split('#')[0]}#/timeline/${id}`;

/** Every crash as a full record on a vertical line, newest first, grouped by year. */
export function TimelinePage({ data, route }) {
  const list = [...data.incidents].reverse();
  const t = totals(list);
  const years = [...new Set(list.map((i) => i.year))];
  const focus = route.parts[0];

  // #/timeline/<id> opens the page at that crash.
  useEffect(() => {
    if (!focus) return;
    document.getElementById(`crash-${focus}`)?.scrollIntoView({ block: 'start' });
  }, [focus]);

  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className="wrap">
          <h1>Every crash, newest first</h1>
          <p>
            {plural(t.crashes, 'crash', 'crashes')} since {data.meta.since.slice(0, 4)}: {plural(t.killed, 'person', 'people')} killed
            and {t.serious} seriously injured. Each record has what was reported, where and when it happened, and links to its sources.
          </p>
          <nav className={s.toc} aria-label="Jump to a year">
            {years.map((y) => <a key={y} href={`#/timeline`} onClick={(e) => { e.preventDefault(); document.getElementById(`year-${y}`)?.scrollIntoView(); }}>{y}</a>)}
          </nav>
        </div>
      </header>
      <div className={s.section}>
        <div className={`${ts.rail} wrap`}>
          {years.map((y) => {
            const inYear = list.filter((i) => i.year === y);
            const yt = totals(inYear);
            return (
              <section key={y} className={ts.year} aria-labelledby={`year-${y}`}>
                <h2 id={`year-${y}`} className={ts.yearHead}>
                  <span className="num">{y}</span>
                  <small>{plural(yt.killed, 'death')}, {plural(yt.serious, 'serious injury', 'serious injuries')}</small>
                </h2>
                <ol className={ts.list}>
                  {inYear.map((inc) => (
                    <li key={inc.id} id={`crash-${inc.id}`} className={`${ts.item} ${inc.severity === 'fatal' ? ts.fatal : ts.serious} ${inc.id === focus ? ts.focus : ''}`}>
                      <time className={ts.date} dateTime={inc.date}>{incidentDate(inc)}</time>
                      <div className={ts.card}>
                        <IncidentDetails inc={inc} measures={data.measures} titleId={`title-${inc.id}`} full shareUrl={linkTo(inc.id)}>
                          <a className="btn" href={`#/map/i/${inc.id}`}><Icon name="map" size={18} /> Show on map</a>
                        </IncidentDetails>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
