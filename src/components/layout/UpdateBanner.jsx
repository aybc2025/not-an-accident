import { useRegisterSW } from 'virtual:pwa-register/react';
import s from './layout.module.css';

/** Shown when a new version of the site is ready. Data updates load on their own. */
export function UpdateBanner() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <div className={s.banner} role="status">
      <span>A new version of the site is ready.</span>
      <span>
        <button type="button" className="btn btn-dark" onClick={() => updateServiceWorker(true)}>Reload</button>
        <button type="button" className="btn btn-dark" onClick={() => setNeedRefresh(false)}>Later</button>
      </span>
    </div>
  );
}
