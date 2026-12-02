import { useEffect } from 'react';
import s from './pages.module.css';
import ss from '../components/solutions/solutions.module.css';
import { MeasureRow, CaseStudy } from '../components/solutions/MeasureRow.jsx';
import { countByMeasure } from '../lib/countermeasures.js';
import { filtersToParams, DEFAULT_FILTERS } from '../lib/filters.js';

const PILLARS = [
  { t: 'Safe speeds', d: 'Speeds the human body can survive where people mix with traffic.' },
  { t: 'Safe streets', d: 'Design that separates people, shortens crossings and forgives mistakes.' },
  { t: 'Safe vehicles', d: 'Trucks and fleets that can see and protect people outside them.' },
  { t: 'Safe road use', d: 'Enforcement and education focused on the behaviours that kill.' },
  { t: 'Care after a crash', d: 'Fast response, and learning from every serious crash.' },
];
// Average risk of death for a pedestrian by impact speed (Tefft 2011), converted to km/h.
const SPEED = [{ kmh: 37, risk: 10 }, { kmh: 51, risk: 25 }, { kmh: 68, risk: 50 }, { kmh: 80, risk: 75 }];

export function SolutionsPage({ data, route }) {
  const counts = countByMeasure(data.incidents, data.measures);
  const ordered = [...data.measures].sort((a, b) => b.strength - a.strength || counts[b.id] - counts[a.id]);
  const focus = route.parts[0];
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView(); }, [focus]);
  const showOnMap = (m) => route.go('map', filtersToParams({ ...DEFAULT_FILTERS, fix: m.id }));

  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className="wrap">
          <h1>Cities have reached zero. This is how.</h1>
          <p>Vision Zero starts from one idea: people make mistakes, and the street, the vehicle and the speed limit should keep those mistakes from killing anyone. Measures are ranked by the strength of the research behind them.</p>
          <div className={ss.pillars}>
            {PILLARS.map((p) => <div key={p.t} className={ss.pillar}><strong>{p.t}</strong><span>{p.d}</span></div>)}
          </div>
        </div>
      </header>
      <section className={`${s.section} ${s.band}`}>
        <div className="wrap">
          <h2>Speed decides who survives</h2>
          <p className={s.lead}>Average risk of death for a person on foot hit at each speed, from a US study of pedestrian crashes. At 30 km/h most people survive.</p>
          <div className={ss.speed} role="img" aria-label={SPEED.map((x) => `${x.kmh} km/h: ${x.risk}% risk of death`).join('; ')}>
            {SPEED.map((x) => (
              <div className={ss.speedRow} key={x.kmh}>
                <span className="num">{x.kmh} km/h</span><i style={{ width: `${x.risk}%` }} /><span>{x.risk}%</span>
              </div>
            ))}
          </div>
          <div className={ss.list}>
            {ordered.map((m) => <MeasureRow key={m.id} m={m} count={counts[m.id]} onShow={() => showOnMap(m)} />)}
          </div>
        </div>
      </section>
      <section className={`${s.section} wrap`}>
        <h2>Where it worked</h2>
        <p className={s.lead}>Cities that cut road deaths sharply did it with the same handful of measures, applied everywhere rather than one intersection at a time.</p>
        <div className={ss.cases}>{data.cases.cases.map((c) => <CaseStudy key={c.place} c={c} />)}</div>
        <h3 className={s.subhead}>Closer to home</h3>
        <ul className={s.prose}>
          {data.cases.nearby.map((n) => <li key={n.url}>{n.text} <a href={n.url} target="_blank" rel="noopener noreferrer">Source</a></li>)}
        </ul>
      </section>
    </main>
  );
}
