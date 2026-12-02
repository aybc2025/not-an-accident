import s from './pages.module.css';
import { ChartFrame } from '../components/charts/ChartFrame.jsx';
import { BarRows } from '../components/charts/BarRows.jsx';
import { ClockChart } from '../components/charts/ClockChart.jsx';
import { MonthStrip, YearTrend, IcbcBars } from '../components/charts/TimeCharts.jsx';
import cs from '../components/charts/charts.module.css';
import * as st from '../lib/stats.js';
import * as fd from '../lib/findings.js';
import { OWNERS, SINCE_YEAR } from '../constants.js';
import { filtersToParams, DEFAULT_FILTERS } from '../lib/filters.js';

export function AnalysisPage({ data, route }) {
  const list = data.incidents;
  const t = st.totals(list);
  const groups = st.byGroup(list);
  const light = st.footLight(list);
  const owner = st.byOwner(list);
  const heavy = st.heavyVulnerable(list);
  const months = st.byMonth(list);
  const years = st.byYear(list, SINCE_YEAR, new Date().getFullYear());
  const corridors = st.byCorridor(list, data.corridors).sort((a, b) => b.incidents.length - a.incidents.length);
  const { icbc } = data.official;
  const toMap = (patch) => route.go('map', filtersToParams({ ...DEFAULT_FILTERS, ...patch }));
  const ownerRows = Object.entries(OWNERS).map(([id, label]) => ({
    id, label,
    killed: list.filter((i) => i.location.roadOwner === id && i.severity === 'fatal').length,
    serious: list.filter((i) => i.location.roadOwner === id && i.severity === 'serious').length,
  }));
  const n = `Based on ${t.crashes} crashes in public reports since ${SINCE_YEAR}.`;

  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className="wrap">
          <h1>What the crashes have in common</h1>
          <p>Every chart below is counted from the records on the map. Tap a label to see those crashes on the map.</p>
          <div className={s.stats}>
            <div className={`${s.stat} ${s.statFatal}`}><strong>{t.killed}</strong><span>people killed in {t.fatalCrashes} crashes</span></div>
            <div className={`${s.stat} ${s.statSerious}`}><strong>{t.serious}</strong><span>people seriously injured in {t.seriousCrashes} crashes</span></div>
          </div>
        </div>
      </header>
      <section className={`${s.section} wrap`}>
        <div className={s.grid2}>
          <ChartFrame title={fd.modeFinding(groups)} how={`People, not crashes. ${n}`}>
            <BarRows rows={groups.filter((g) => g.killed + g.serious > 0)} onPick={(id) => toMap({ groups: [id] })} />
          </ChartFrame>
          <ChartFrame title={fd.lightFinding(light)} how="Light worked out from sunrise, sunset and civil twilight in New Westminster on each date.">
            <BarRows showKey={false} rows={[
              { id: 'dark', label: 'Dark', killed: light.dark },
              { id: 'twilight', label: 'Twilight', killed: light.twilight },
              { id: 'daylight', label: 'Daylight', killed: light.daylight },
              { id: 'unknown', label: 'Time not known', other: light.unknown },
            ]} onPick={(id) => id !== 'daylight' && id !== 'unknown' && toMap({ dark: true, groups: ['foot'] })} />
          </ChartFrame>
          <ChartFrame title={fd.monthFinding(months)} how="People killed, by month. November to February in dark grey.">
            <MonthStrip counts={months} />
          </ChartFrame>
          <ChartFrame title={fd.clockFinding(st.clockPoints(list))} how="Each dot is a crash with a known time. Fill shows the light: white daylight, grey twilight, black dark. Red outline: fatal. Amber: serious injury.">
            <div className={cs.clockWrap}>
              <ClockChart points={st.clockPoints(list)} />
              <p className={s.lead}>Read it like a clock face with midnight at the top. The winter commute hours, 6 to 8 in the morning and 5 to 7 in the evening, are dark through the winter months.</p>
            </div>
          </ChartFrame>
          <ChartFrame title={fd.roadFinding(owner, data.official.network.majorShare)} how={data.official.network.note}>
            <BarRows rows={ownerRows.filter((r) => r.killed + r.serious > 0)} onPick={(id) => toMap({ owner: [id] })} />
          </ChartFrame>
          <ChartFrame title={fd.heavyFinding(heavy)} how="Heavy vehicle: semi-trailer, commercial truck or transit bus.">
            <BarRows showKey={false} rows={[
              { id: 'heavy', label: 'Truck or bus', killed: heavy.heavy },
              { id: 'other', label: 'Other vehicle', killed: heavy.total - heavy.heavy },
            ]} onPick={(id) => id === 'heavy' && toMap({ heavy: true })} />
          </ChartFrame>
        </div>
      </section>
      <section className={`${s.section} wrap`}>
        <div className={s.grid2}>
          <ChartFrame title="The same few roads keep coming up" how="Crashes whose location names the road. One crash can sit on two roads.">
            <BarRows rows={corridors.map((c) => ({ id: c.slug, label: c.name, killed: c.incidents.filter((i) => i.severity === 'fatal').length, serious: c.incidents.filter((i) => i.severity === 'serious').length }))}
              onPick={(slug) => route.go(`corridors/${slug}`)} />
          </ChartFrame>
          <ChartFrame title="People killed and seriously injured each year" how={`${data.official.statements[0].text} Serious injuries are reported far less often than deaths, so the amber bars undercount.`}>
            <YearTrend rows={years} />
          </ChartFrame>
          <ChartFrame title={`ICBC recorded ${icbc.series.all.at(-1).toLocaleString('en-CA')} crashes in New Westminster in ${icbc.years.at(-1)}`} how={icbc.note}>
            <IcbcBars years={icbc.years} values={icbc.series.all} />
            <p className={s.lead}>Crashes involving a pedestrian went from {icbc.series.pedestrian[0]} in {icbc.years[0]} to {icbc.series.pedestrian.at(-1)} in {icbc.years.at(-1)}. <a href={icbc.source.url} target="_blank" rel="noopener noreferrer">ICBC open data</a></p>
          </ChartFrame>
          <div className={s.prose}>
            <h3>What this data can't tell you</h3>
            <p>These records come from police releases and news reports. Deaths are almost always reported; serious injuries often are not, so this site shows fewer of them than happen.</p>
            <p>Police rarely publish speed, impairment or who had the right of way while an investigation is open. Where a report leaves something out, the record says "not reported" rather than guessing.</p>
            <p>Found a crash that's missing, or a detail that's wrong? Use "Suggest a fix" on any record, or see <a href="#/about">About the data</a>.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
