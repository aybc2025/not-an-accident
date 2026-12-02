import { useState } from 'react';
import s from './filters.module.css';
import { OWNERS } from '../../constants.js';
import { Icon } from '../common/Icon.jsx';
import { DEFAULT_FILTERS, isDefault } from '../../lib/filters.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const GROUP_CHIPS = [
  { id: 'foot', label: 'Walking or rolling' },
  { id: 'bike', label: 'Cycling' },
  { id: 'motorcycle', label: 'Motorcycle' },
  { id: 'vehicle', label: 'In a vehicle' },
];

/** Quick filters as chips; road ownership and reset live under "More filters". */
export function FilterChips({ filters, setFilters, measures = [], variant = 'row' }) {
  const fix = measures.find((m) => m.id === filters.fix);
  const [open, setOpen] = useState(false);
  const wide = useMediaQuery('(min-width: 900px)');
  const set = (patch) => setFilters({ ...filters, ...patch });
  const sevChip = (id, label, dot) => {
    const on = filters.sev.includes(id);
    const next = toggle(filters.sev, id);
    return (
      <button type="button" className={s.chip} aria-pressed={on} onClick={() => next.length && set({ sev: next })}>
        <i className={dot} aria-hidden="true" />{label}
      </button>
    );
  };
  return (
    <div className={variant === 'side' ? s.side : s.row} role="group" aria-label="Filter crashes">
      {fix && (
        <button type="button" className={s.chip} aria-pressed="true" onClick={() => set({ fix: null })}>
          Addressed by {fix.name.toLowerCase()} <Icon name="close" size={14} /><span className="visually-hidden">, remove</span>
        </button>
      )}
      {sevChip('fatal', 'Killed', s.dotF)}
      {sevChip('serious', 'Seriously injured', s.dotS)}
      {GROUP_CHIPS.map((g) => (
        <button key={g.id} type="button" className={s.chip} aria-pressed={filters.groups.includes(g.id)} onClick={() => set({ groups: toggle(filters.groups, g.id) })}>{g.label}</button>
      ))}
      <button type="button" className={s.chip} aria-pressed={filters.heavy} onClick={() => set({ heavy: !filters.heavy })}>Truck or bus involved</button>
      <button type="button" className={s.chip} aria-pressed={filters.dark} onClick={() => set({ dark: !filters.dark })}>After dark</button>
      <div className={s.more}>
        <button type="button" className={s.chip} aria-expanded={open} onClick={() => setOpen(!open)}>More filters</button>
        {open && (
          <div className={`${s.panel} ${wide ? '' : s.fixedPanel}`}>
            <fieldset>
              <legend>Road</legend>
              {Object.entries(OWNERS).map(([id, label]) => (
                <label key={id}>
                  <input type="checkbox" checked={filters.owner.includes(id)} onChange={() => set({ owner: toggle(filters.owner, id) })} />
                  {label}
                </label>
              ))}
            </fieldset>
            <button type="button" className="btn btn-dark" disabled={isDefault(filters)} onClick={() => { setFilters(DEFAULT_FILTERS); setOpen(false); }}>Clear filters</button>
            <button type="button" className="btn" onClick={() => setOpen(false)}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
}
