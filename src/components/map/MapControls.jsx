import { useState } from 'react';
import s from './map.module.css';
import { Icon } from '../common/Icon.jsx';

const LAYERS = [
  { id: 'roads', label: 'Major roads and highways' },
  { id: 'heat', label: 'Crash density' },
  { id: 'icbc', label: 'ICBC: all reported crashes' },
];

export function MapControls({ layers, setLayers, listView, setListView }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={s.controls}>
        <button type="button" className={s.ctl} aria-pressed={listView} onClick={() => setListView(!listView)} title={listView ? 'Show map' : 'Show list'}>
          <Icon name={listView ? 'map' : 'list'} title={listView ? 'Show map' : 'Show list'} />
        </button>
        {!listView && (
          <button type="button" className={s.ctl} aria-expanded={open} onClick={() => setOpen(!open)} title="Map layers">
            <Icon name="layers" title="Map layers" />
          </button>
        )}
      </div>
      {open && !listView && (
        <fieldset className={s.layers}>
          <legend className="visually-hidden">Map layers</legend>
          {LAYERS.map((l) => (
            <label key={l.id}>
              <input type="checkbox" checked={Boolean(layers[l.id])} onChange={(e) => setLayers({ ...layers, [l.id]: e.target.checked })} />
              {l.label}
            </label>
          ))}
        </fieldset>
      )}
    </>
  );
}

export function MapLegend({ layers }) {
  return (
    <div className={s.legend} aria-hidden="true">
      <div><i className={s.dotFatal} />Killed</div>
      <div><i className={s.dotSerious} />Seriously injured</div>
      {layers.roads && <div><i className={s.lineMajor} />Major road or highway</div>}
      {layers.icbc && <div><i className={s.dotIcbc} />ICBC reported crashes</div>}
    </div>
  );
}
