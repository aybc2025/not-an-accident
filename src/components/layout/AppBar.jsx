import s from './layout.module.css';
import { ROUTES } from '../../constants.js';

export function AppBar({ page }) {
  return (
    <header className={s.bar}>
      <a className={s.brand} href="#/map">
        <strong>Not An Accident</strong>
        <span>New Westminster crash record</span>
      </a>
      <nav className={s.nav} aria-label="Sections">
        {ROUTES.map((r) => (
          <a key={r.id} href={`#/${r.id}`} aria-current={page === r.id ? 'page' : undefined}>{r.label}</a>
        ))}
      </nav>
    </header>
  );
}
