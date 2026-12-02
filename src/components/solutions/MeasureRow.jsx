import s from './solutions.module.css';

const LEVEL = ['', 'emerging', 'promising', 'good', 'strong'];

export function EvidenceMeter({ strength }) {
  return (
    <span className={s.evid}>
      <span className={s.meter} aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} className={n <= strength ? s.on : ''} />)}</span>
      Evidence: {LEVEL[strength]}
    </span>
  );
}

/** One countermeasure: what it is, what the research found, and how many local crashes it addresses. */
export function MeasureRow({ m, count, onShow }) {
  return (
    <article className={s.measure} id={m.id}>
      <div>
        <h3>{m.name}</h3>
        <p className={s.what}>{m.what}</p>
        <p>{m.evidence}</p>
        <p className={s.src}><a href={m.source.url} target="_blank" rel="noopener noreferrer">{m.source.title}</a></p>
      </div>
      <div>
        <p className={s.effect}>{m.effect}</p>
        <EvidenceMeter strength={m.strength} />
        <p>
          {count > 0
            ? <button type="button" className={s.count} onClick={onShow}>Addresses {count} {count === 1 ? 'crash' : 'crashes'} on this map</button>
            : 'No crashes on this map match yet'}
        </p>
      </div>
    </article>
  );
}

export function CaseStudy({ c }) {
  return (
    <article className={s.case}>
      <h3>{c.place}</h3>
      <p className={s.result}>{c.result}</p>
      <p>{c.did}</p>
      <ul>{c.sources.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></li>)}</ul>
    </article>
  );
}
