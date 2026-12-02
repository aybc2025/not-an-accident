import { lazy, Suspense, useCallback, useState } from 'react';
import s from './pages.module.css';
import { MapControls, MapLegend } from '../components/map/MapControls.jsx';
import { IncidentPopup, IncidentSheet } from '../components/map/IncidentPanels.jsx';
import { IcbcPanel } from '../components/map/IcbcPanel.jsx';
import { ListView } from '../components/map/ListView.jsx';
import { FilterChips } from '../components/map/FilterChips.jsx';
import { TimelineRoad } from '../components/timeline/TimelineRoad.jsx';
import { CrosswalkCount } from '../components/common/CrosswalkCount.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { useFilters } from '../hooks/useFilters.js';
import { useTimeline } from '../hooks/useTimeline.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { useLastVisit } from '../hooks/useLastVisit.js';
import { totals } from '../lib/stats.js';
import { describeFilters, DEFAULT_FILTERS, filtersToParams } from '../lib/filters.js';
import { shortDate, plural } from '../lib/format.js';
import { SINCE_YEAR } from '../constants.js';

// MapLibre is large: load it separately so the rest of the site appears first.
const CrashMap = lazy(() => import('../components/map/CrashMap.jsx').then((m) => ({ default: m.CrashMap })));

function Headline({ all, as: Tag = 'h1' }) {
  const t = totals(all);
  return (
    <Tag>
      <span className="num">{t.killed}</span> people killed on New West streets in the crashes we have found since {SINCE_YEAR}
    </Tag>
  );
}

export function MapPage({ data, route }) {
  const { filters, visible, setFilters } = useFilters(route, data.incidents);
  const wide = useMediaQuery('(min-width: 900px)');
  const lastVisit = useLastVisit();
  const timeline = useTimeline(filters.from, filters.to);
  const [layers, setLayers] = useState({ roads: false, heat: false, icbc: false });
  const [listView, setListView] = useState(false);
  const selectedId = route.parts[0] === 'i' ? route.parts[1] : null;
  const selected = data.incidents.find((i) => i.id === selectedId);
  const all = totals(data.incidents);

  const select = useCallback((id) => {
    route.go(id ? `map/i/${id}` : 'map', filtersToParams(filters), { replace: Boolean(selectedId) && Boolean(id) });
  }, [route, filters, selectedId]);
  const close = useCallback(() => select(null), [select]);

  const count = <p className={s.counter}>Showing {plural(visible.length, 'crash', 'crashes')} of {data.incidents.length}. Last checked {shortDate(data.meta.lastChecked)}.</p>;

  return (
    <div className={s.mapPage}>
      <aside className={s.side}>
        <Headline all={data.incidents} />
        <CrosswalkCount killed={all.killed} serious={all.serious} />
        <p className={s.heroNote}>{data.official.statements[0].text}</p>
        <FilterChips filters={filters} setFilters={setFilters} measures={data.measures} variant="side" />
        {count}
      </aside>
      <section className={s.hero}>
        <Headline all={data.incidents} />
        <CrosswalkCount killed={all.killed} serious={all.serious} />
      </section>
      <div className={s.main}>
        <div className={s.mobileOnly}>
          <FilterChips filters={filters} setFilters={setFilters} measures={data.measures} />
          <div className={s.countBar}>{count}</div>
        </div>
        {listView ? (
          <ListView incidents={visible} onSelect={select} />
        ) : (
          <Suspense fallback={<div className={s.mapLoading}>Loading the map</div>}>
          <CrashMap data={data} visible={visible} selectedId={selectedId} onSelect={select} layers={layers}
            cursor={timeline.cursor} lastVisit={lastVisit} sheetOpen={Boolean(selected) && !wide}>
            {(pos, height) => (
              <>
                <MapControls layers={layers} setLayers={setLayers} listView={listView} setListView={setListView} />
                <MapLegend layers={layers} />
                {layers.icbc && <IcbcPanel official={data.official} hasLocations={Boolean(data.icbcLocations)} onClose={() => setLayers({ ...layers, icbc: false })} />}
                {visible.length === 0 && (
                  <div className={s.emptyWrap}>
                    <EmptyState title="No crashes match these filters" text={`There are no reported ${describeFilters(filters)}.`} action="Clear filters" onAction={() => setFilters(DEFAULT_FILTERS)} />
                  </div>
                )}
                {selected && wide && <IncidentPopup inc={selected} measures={data.measures} pos={pos} height={height} onClose={close} />}
              </>
            )}
          </CrashMap>
          </Suspense>
        )}
        {listView && (
          <div className={s.listBar}>
            <button type="button" className="btn" onClick={() => setListView(false)}>Show map</button>
          </div>
        )}
        <TimelineRoad all={data.incidents} filters={filters} setFilters={setFilters} selectedId={selectedId} onSelect={select} timeline={timeline} />
      </div>
      {selected && !wide && <IncidentSheet inc={selected} measures={data.measures} onClose={close} />}
    </div>
  );
}
