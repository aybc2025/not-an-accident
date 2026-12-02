import s from './common.module.css';
import { ModeIcon } from './Icon.jsx';
import { MODES } from '../../constants.js';

export const SeverityChip = ({ severity }) => (
  <span className={`${s.chip} ${severity === 'fatal' ? s.fatal : s.serious}`}>
    {severity === 'fatal' ? 'Killed' : 'Seriously injured'}
  </span>
);

export const ModeChip = ({ mode }) => (
  <span className={`${s.chip} ${s.mode}`}>
    <ModeIcon mode={mode} size={14} /> {MODES[mode]?.label ?? 'Not yet reported'}
  </span>
);
