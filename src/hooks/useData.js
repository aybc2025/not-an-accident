import { useEffect, useState } from 'react';
import { DATA } from '../constants.js';
import { enrich } from '../lib/enrich.js';

const FILES = {
  incidents: 'incidents.json', meta: 'meta.json', official: 'official-stats.json',
  measures: 'countermeasures.json', cases: 'case-studies.json', corridors: 'corridors.json',
  roads: 'roads.geojson', boundary: 'boundary.geojson',
};

async function getJson(file, optional = false) {
  const res = await fetch(DATA(file), { cache: 'no-cache' });
  if (!res.ok) {
    if (optional) return null;
    throw new Error(`${file}: ${res.status}`);
  }
  return res.json();
}

/** Loads every data file once. ICBC locations are optional until an export is added. */
export function useData() {
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    const keys = Object.keys(FILES);
    Promise.all(keys.map((k) => getJson(FILES[k])))
      .then(async (values) => {
        const d = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
        // ICBC crash locations are optional: meta.json says when an export has been added.
        const icbc = d.meta.icbcLocations ? await getJson('icbc-locations.json', true) : null;
        if (!live) return;
        const measures = d.measures.measures;
        setState({
          status: 'ready',
          incidents: enrich(d.incidents.incidents, measures),
          meta: d.meta, official: d.official, measures, cases: d.cases,
          corridors: d.corridors.corridors, roads: d.roads, boundary: d.boundary,
          icbcLocations: icbc,
        });
      })
      .catch((error) => live && setState({ status: 'error', error }));
    return () => { live = false; };
  }, [attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
