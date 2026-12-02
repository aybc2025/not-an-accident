import s from './pages.module.css';
import cs from '../components/corridor/corridor.module.css';
import { CorridorStrip } from '../components/corridor/CorridorStrip.jsx';
import { byCorridor } from '../lib/stats.js';
import { incidentDate, plural } from '../lib/format.js';
import { OWNERS } from '../constants.js';

function Corridor({ c, onSelect, full }) {
  return (
    <section className={cs.block} id={c.slug}>
      <h2><a href={`#/corridors/${c.slug}`}>{c.name}</a></h2>
      <p>{plural(c.killed, 'person', 'people')} killed and {c.serious} seriously injured. {OWNERS[c.owner]}.</p>
      <CorridorStrip corridor={c} onSelect={onSelect} />
      {full && (
        <ul className={cs.items}>
          {c.incidents.map((i) => (
            <li key={i.id}><time dateTime={i.date}>{incidentDate(i)}</time><a href={`#/map/i/${i.id}`}>{i.title}</a></li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CorridorsPage({ data, route }) {
  const all = byCorridor(data.incidents, data.corridors).sort((a, b) => b.incidents.length - a.incidents.length);
  const slug = route.parts[0];
  const one = all.find((c) => c.slug === slug);
  const onSelect = (id) => route.go(`map/i/${id}`);
  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className="wrap">
          <h1>{one ? one.name : 'The roads where people keep getting hurt'}</h1>
          <p>Each road is drawn as a straight line from end to end. Dots show where each crash happened along it: red for a death, amber for a serious injury. Tap a dot to open the record.</p>
        </div>
      </header>
      <div className={`${s.section} wrap`}>
        {one ? (
          <>
            <Corridor c={one} onSelect={onSelect} full />
            <p className={s.actions}><a className="btn" href="#/corridors">All roads</a></p>
          </>
        ) : (
          <div className={cs.grid}>{all.map((c) => <Corridor key={c.slug} c={c} onSelect={onSelect} full />)}</div>
        )}
      </div>
    </main>
  );
}
