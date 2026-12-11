import s from './layout.module.css';
import { ROUTES } from '../../constants.js';
import { Icon } from '../common/Icon.jsx';

const ICONS = { map: 'map', timeline: 'timeline', data: 'data', solutions: 'crossing', corridors: 'road', act: 'act', about: 'about' };

export function TabBar({ page }) {
  return (
    <nav className={s.tabs} aria-label="Sections">
      {ROUTES.map((r) => (
        <a key={r.id} href={`#/${r.id}`} aria-current={page === r.id ? 'page' : undefined}>
          <Icon name={ICONS[r.id]} size={22} />
          {r.label}
        </a>
      ))}
    </nav>
  );
}
