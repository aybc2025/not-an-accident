import { useState } from 'react';
import s from './map.module.css';
import { incidentDate } from '../../lib/format.js';
import { MODES } from '../../constants.js';

const COLS = [
  { id: 'date', label: 'Date', get: (i) => i.date },
  { id: 'severity', label: 'Outcome', get: (i) => (i.severity === 'fatal' ? `${i.killed} killed` : `${i.serious} seriously injured`) },
  { id: 'mode', label: 'Who', get: (i) => [...new Set(i.people.map((p) => MODES[p.mode]?.label))].join(', ') },
  { id: 'where', label: 'Where', get: (i) => i.location.text },
];

/** Accessible alternative to the map: every visible crash as a sortable table. */
export function ListView({ incidents, onSelect }) {
  const [sort, setSort] = useState({ col: 'date', dir: -1 });
  const col = COLS.find((c) => c.id === sort.col);
  const rows = [...incidents].sort((a, b) => (col.get(a) > col.get(b) ? sort.dir : -sort.dir));
  const toggle = (id) => setSort((p) => ({ col: id, dir: p.col === id ? -p.dir : -1 }));
  return (
    <div className={s.list}>
      <table>
        <caption className="visually-hidden">Crashes shown on the map</caption>
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.id} aria-sort={sort.col === c.id ? (sort.dir < 0 ? 'descending' : 'ascending') : 'none'}>
                <button type="button" onClick={() => toggle(c.id)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((i) => (
            <tr key={i.id} onClick={() => onSelect(i.id)}>
              <td><a href={`#/map/i/${i.id}`} onClick={(e) => { e.preventDefault(); onSelect(i.id); }}>{incidentDate(i)}</a></td>
              {COLS.slice(1).map((c) => <td key={c.id}>{c.get(i)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
