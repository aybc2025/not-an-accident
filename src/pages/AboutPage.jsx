import s from './pages.module.css';
import { toCsv, downloadText } from '../lib/csv.js';
import { shortDate } from '../lib/format.js';
import { DATA, REPO_ISSUES } from '../constants.js';
import { totals } from '../lib/stats.js';

export function AboutPage({ data }) {
  const t = totals(data.incidents);
  const sources = data.incidents.reduce((n, i) => n + i.sources.length, 0);
  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className="wrap">
          <h1>About the data</h1>
          <p>Last checked {shortDate(data.meta.lastChecked)}. {t.crashes} crashes, {sources} sources.</p>
        </div>
      </header>
      <section className={`${s.section} wrap`}>
        <div className={s.grid2}>
          <div className={s.prose}>
            <h2>What's included</h2>
            <dl className={s.dl}>
              <dt>Crashes</dt><dd>Any crash involving a motor vehicle in which someone died, or was reported as seriously, critically or life-threateningly injured.</dd>
              <dt>Area</dt><dd>Inside New Westminster city limits, including Queensborough. Crashes on the boundary with Burnaby are included and marked. Bridge crashes on the Surrey side are not.</dd>
              <dt>Since</dt><dd>1 January {data.meta.since.slice(0, 4)}.</dd>
              <dt>Sources</dt><dd>New Westminster Police releases, local and regional news, court and city documents. Every record links to all its sources.</dd>
              <dt>People</dt><dd>No names, photos or exact ages. Ages are shown as bands only where reported.</dd>
            </dl>
            <h2>How it's kept up to date</h2>
            <p>A weekly check searches police releases and local news for new crashes and for updates to existing ones, such as charges or a person later dying of their injuries. A new record is published directly when it's confirmed by a police release or two news outlets; anything less certain waits for a person to review it. Every change is listed below and in the public history of the project.</p>
            <h2>Locations and light</h2>
            <p>Locations come from the intersection or block named in the source, matched to City of New Westminster open data. Where the source is vague the record says so. Light conditions are calculated from the time and the sunrise, sunset and civil twilight on that date.</p>
            <h2>What's missing</h2>
            <p>Serious injuries are reported far less often than deaths, so this site undercounts them. ICBC publishes counts of all reported crashes, shown on the Data page and as a map layer, but those include minor crashes and don't say how badly anyone was hurt.</p>
          </div>
          <div>
            <div className={s.card}>
              <h2>Download</h2>
              <p className={s.lead}>Free to reuse with a link back. Summaries are written for this site; follow the source links for the original reporting.</p>
              <div className={s.actions}>
                <button type="button" className="btn btn-dark" onClick={() => downloadText('new-west-crashes.csv', toCsv(data.incidents))}>Download CSV</button>
                <a className="btn" href={DATA('incidents.json')} download>Download JSON</a>
                <a className="btn" href={REPO_ISSUES} target="_blank" rel="noopener noreferrer">Report a correction</a>
              </div>
            </div>
            <h2 className={s.subhead}>Recent changes</h2>
            <ul className={s.timelineList}>
              {[...data.meta.changelog].reverse().slice(0, 12).map((c) => (
                <li key={c.date + c.text}><time dateTime={c.date}>{shortDate(c.date)}</time><span>{c.text}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
