import { useState } from 'react';
import s from './pages.module.css';
import { totals, byGroup, footLight, byCorridor } from '../lib/stats.js';
import { shortDate } from '../lib/format.js';
import { SINCE_YEAR } from '../constants.js';

const COUNCIL = 'mayorandcouncillors@newwestcity.ca';
const DELEGATE = 'https://newwestcity.ca/city_hall/mayor_and_council/council-meetings/how-to-speak-to-council';
const TASK_FORCE = 'https://www.newwestcity.ca/2025/10/28/city-of-new-westminster-launches-vision-zero-task-force.php';

function letter(data) {
  const t = totals(data.incidents);
  const foot = byGroup(data.incidents).find((g) => g.id === 'foot');
  const l = footLight(data.incidents);
  const roads = byCorridor(data.incidents, data.corridors).sort((a, b) => b.incidents.length - a.incidents.length).slice(0, 3).map((c) => c.name);
  return `Dear Mayor and Councillors,

Since ${SINCE_YEAR}, public police and news reports record ${t.killed} people killed and ${t.serious} seriously injured in crashes in New Westminster. ${foot.killed} of the people killed were walking or rolling, and ${l.dark + l.twilight} of those deaths came in the dark or at twilight. The same roads come up again and again, led by ${roads.join(', ')}.

I am asking council to fund and fast-track proven measures on these roads, including safer speeds, leading pedestrian intervals, refuge islands and better crossing lighting, and to report publicly on the Vision Zero Task Force's progress.

The full record, with a source for every crash, is at ${window.location.origin}${window.location.pathname}

Sincerely,
[Your name]
[Your address in New Westminster]`;
}

export function ActPage({ data }) {
  const text = letter(data);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* select manually */ }
  };
  const mail = `mailto:${COUNCIL}?subject=${encodeURIComponent('Traffic deaths and serious injuries in New Westminster')}&body=${encodeURIComponent(text)}`;
  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className="wrap">
          <h1>Ask for the fixes that work</h1>
          <p>Council and the city's Vision Zero Task Force decide what gets built and when. Here is how to reach them, with the numbers ready to use.</p>
        </div>
      </header>
      <section className={`${s.section} wrap`}>
        <div className={s.grid2}>
          <ol className={s.steps}>
            <li><div><h3>Write to Mayor and Councillors</h3><p>Email {COUNCIL}, or use the draft letter here. A letter that names a specific road and a specific fix is easier to act on.</p></div></li>
            <li><div><h3>Speak at a council meeting</h3><p>Anyone can ask to appear as a delegation. Request through the <a href={DELEGATE} target="_blank" rel="noopener noreferrer">city's delegation page</a>, or email legislativeservices@newwestcity.ca, phone 604-527-4523.</p></div></li>
            <li><div><h3>Follow the Vision Zero Task Force</h3><p>The task force brings together council, engineering, police, fire, Fraser Health and the Ministry of Transportation and Transit. <a href={TASK_FORCE} target="_blank" rel="noopener noreferrer">City announcement</a>.</p></div></li>
            <li><div><h3>Report a dangerous spot</h3><p>For signal timing or design concerns, contact Engineering and Public Works at 604-527-4592. In an emergency, call 911.</p></div></li>
            <li><div><h3>Share a crash record</h3><p>Every record on the map has its own link. Use "Copy link" on a record to share it with a councillor or in a letter.</p></div></li>
          </ol>
          <div className={s.card}>
            <h2>Draft letter</h2>
            <p className={s.lead}>Filled in from the current data. Edit it to add your own street and experience.</p>
            <pre className={s.letter}>{text}</pre>
            <div className={s.actions}>
              <a className="btn btn-dark" href={mail}>Open in email</a>
              <button type="button" className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy letter'}</button>
              <button type="button" className="btn" onClick={() => window.print()}>Print fact sheet</button>
            </div>
            <p className={s.lead}>If your email app doesn't open, send it to {COUNCIL}.</p>
          </div>
        </div>
      </section>
      <section className={`${s.section} wrap`}>
        <h2>What the city has done so far</h2>
        <ul className={s.timelineList}>
          {data.official.policy.map((p) => (
            <li key={p.date}><time dateTime={p.date}>{shortDate(p.date)}</time><span>{p.text} <a href={p.url} target="_blank" rel="noopener noreferrer">Source</a></span></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
