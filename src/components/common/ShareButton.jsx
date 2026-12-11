import { useState } from 'react';
import { Icon } from './Icon.jsx';
import s from './common.module.css';

export function ShareButton({ label = 'Copy link', className = 'btn', url }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url ?? window.location.href);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch { /* clipboard refused: the address bar still has the link */ }
  };
  return (
    <button type="button" className={className} onClick={copy}>
      <Icon name="share" size={18} /> {label}
      {done && <span className={s.toast} role="status">Copied</span>}
    </button>
  );
}
