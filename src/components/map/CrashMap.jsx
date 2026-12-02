import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import s from './map.module.css';
import { BASEMAP, FALLBACK_STYLE, tintBasemap, addDataLayers, crashFeatures } from './mapStyle.js';
import { CITY_BOUNDS } from '../../constants.js';
import { useReducedMotion } from '../../hooks/useMediaQuery.js';

// MapLibre 6 loads its worker from a separate file; point it at the copy Vite bundles.
maplibregl.setWorkerUrl(workerUrl);

const CLICKABLE = ['fatal', 'serious'];

/**
 * The MapLibre map. Draws crashes, optional layers, and reports the screen position of the
 * selected crash so the floating window can follow it while the map moves.
 */
export function CrashMap({ data, visible, selectedId, onSelect, layers, cursor, lastVisit, sheetOpen, children }) {
  const box = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pos, setPos] = useState(null);
  const reduced = useReducedMotion();
  const selected = visible.find((i) => i.id === selectedId) ?? data.incidents.find((i) => i.id === selectedId);
  const selRef = useRef(selected);
  selRef.current = selected;
  const pick = useRef(onSelect);
  pick.current = onSelect;

  useEffect(() => {
    let m;
    try {
      m = new maplibregl.Map({ container: box.current, style: BASEMAP, bounds: CITY_BOUNDS, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false });
    } catch {
      setFailed(true);
      return undefined;
    }
    map.current = m;
    m.touchZoomRotate.disableRotation();
    let loaded = false;
    const fallback = () => { if (!loaded) m.setStyle(FALLBACK_STYLE); };
    const giveUp = setTimeout(fallback, 10000);
    m.on('load', () => {
      loaded = true;
      clearTimeout(giveUp);
      tintBasemap(m);
      addDataLayers(m, data);
      setReady(true);
    });
    // If the basemap style itself fails, carry on with a plain background.
    m.on('error', (e) => { if (!loaded && /style/i.test(String(e?.error?.message ?? ''))) fallback(); });
    const track = () => {
      const sel = selRef.current;
      setPos(sel ? m.project(sel.display) : null);
    };
    m.on('move', track);
    m.on('click', (e) => {
      const hit = m.queryRenderedFeatures(e.point, { layers: CLICKABLE }).find((f) => f.properties.opacity > 0);
      pick.current(hit ? hit.properties.id : null);
    });
    for (const id of CLICKABLE) {
      m.on('mouseenter', id, () => { m.getCanvas().style.cursor = 'pointer'; });
      m.on('mouseleave', id, () => { m.getCanvas().style.cursor = ''; });
    }
    return () => { clearTimeout(giveUp); m.remove(); };
    // The map is created once; data and handlers are applied in the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    map.current.getSource('crashes').setData(crashFeatures(visible, { selectedId, lastVisit, cursor }));
  }, [ready, visible, selectedId, lastVisit, cursor]);

  useEffect(() => {
    if (!ready) return;
    const m = map.current;
    m.setLayoutProperty('roads', 'visibility', layers.roads ? 'visible' : 'none');
    m.setLayoutProperty('heat', 'visibility', layers.heat ? 'visible' : 'none');
    m.setLayoutProperty('icbc', 'visibility', layers.icbc && data.icbcLocations ? 'visible' : 'none');
    if (data.icbcLocations) m.getSource('icbc').setData(data.icbcLocations);
  }, [ready, layers, data.icbcLocations]);

  useEffect(() => {
    if (!ready || !selected) { setPos(null); return; }
    const m = map.current;
    const padding = sheetOpen ? { top: 40, bottom: Math.round(window.innerHeight * 0.5), left: 20, right: 20 } : { top: 300, bottom: 40, left: 40, right: 40 };
    const zoom = Math.max(m.getZoom(), 14.5);
    m.easeTo({ center: selected.display, zoom, padding, duration: reduced ? 0 : 600 });
    setPos(m.project(selected.display));
  }, [ready, selectedId, sheetOpen, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={s.wrap}>
      <div ref={box} className={s.canvas} aria-label="Map of crashes in New Westminster" role="region" />
      {failed && <p className={s.noMap}>This browser can't draw the map. Use the list view to see every crash.</p>}
      {children(pos, box.current?.clientHeight ?? 0)}
    </div>
  );
}
