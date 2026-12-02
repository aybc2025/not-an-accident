import { Fragment } from 'react';
import s from './map.module.css';
import { SeverityChip, ModeChip } from '../common/SeverityChip.jsx';
import { ShareButton } from '../common/ShareButton.jsx';
import { Icon } from '../common/Icon.jsx';
import { longDate, clock, shortDate } from '../../lib/format.js';
import { OWNERS, VEHICLES, LIGHT, REPO_ISSUES } from '../../constants.js';

function lightText(light) {
  if (!light) return null;
  const sun = light.condition === 'daylight' ? '' : ` (sunrise ${light.sunrise}, sunset ${light.sunset})`;
  return `${LIGHT[light.condition]}${sun}`;
}

function fixUrl(inc) {
  const p = new URLSearchParams({ title: `Correction: ${inc.id}`, body: `Record: ${inc.id}\n\nWhat should change, and the source for it:\n` });
  return `${REPO_ISSUES}?${p}`;
}

/** The body shared by the desktop floating window and the phone sheet. */
export function IncidentDetails({ inc, measures, titleId }) {
  const modes = [...new Set(inc.people.map((p) => p.mode))];
  const vehicles = [...new Set(inc.vehicles)].filter((v) => v !== 'motorcycle' || !modes.includes('motorcycle'));
  const fixes = measures.filter((m) => inc.matches.includes(m.id));
  const time = clock(inc.time, inc.timeApprox);
  const { lat, lng } = inc.location;
  const facts = [
    ['Where', `${inc.location.text}${inc.location.neighbourhood ? `, ${inc.location.neighbourhood}` : ''}`],
    ['Light', lightText(inc.light)],
    ['Road', OWNERS[inc.location.roadOwner]],
    ['Vehicles', vehicles.map((v) => VEHICLES[v]).join(', ')],
    ['People', inc.people.length > 1 ? `${inc.killed} killed, ${inc.serious} seriously injured` : null],
    ['Driver', inc.circumstances.hitAndRun ? 'Fled the scene' : null],
  ].filter(([, v]) => v);

  return (
    <article>
      <div className={s.chips}>
        <SeverityChip severity={inc.severity} />
        {modes.map((m) => <ModeChip key={m} mode={m} />)}
      </div>
      <h3 className={s.title} id={titleId}>{inc.title}</h3>
      <p className={s.when}>{longDate(inc)}{time ? `, ${time}` : ''}</p>
      <dl className={s.facts}>
        {facts.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}
      </dl>
      <p className={s.summary}>{inc.summary}</p>
      {inc.followUps.length > 0 && (
        <>
          <p className={s.sub}>Since then</p>
          <ul className={s.follow}>
            {inc.followUps.map((f) => <li key={f.date + f.text}><time>{shortDate(f.date)}</time>: {f.text}</li>)}
          </ul>
        </>
      )}
      {fixes.length > 0 && (
        <>
          <p className={s.sub}>Measures that address crashes like this one</p>
          <div className={s.fixes}>{fixes.map((m) => <a key={m.id} href={`#/solutions/${m.id}`}>{m.name}</a>)}</div>
        </>
      )}
      <p className={s.sub}>Sources</p>
      <ul className={s.sources}>
        {inc.sources.map((src) => (
          <li key={src.url}>
            <a href={src.url} target="_blank" rel="noopener noreferrer" title={src.title}>{src.outlet}</a>
            <span>{shortDate(src.published)}</span>
          </li>
        ))}
      </ul>
      <div className={s.actions}>
        <ShareButton />
        <a className="btn" href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`} target="_blank" rel="noopener noreferrer">
          <Icon name="external" size={18} /> Street View
        </a>
        <a className="btn" href={fixUrl(inc)} target="_blank" rel="noopener noreferrer">Suggest a fix</a>
      </div>
      {inc.review?.note && <p className={s.note}>{inc.review.note}</p>}
    </article>
  );
}
