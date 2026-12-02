import s from './common.module.css';

export const Loading = () => (
  <div className={s.state} role="status">
    <h2>Loading the crash record</h2>
    <div className={s.road} aria-hidden="true" />
  </div>
);

export const ErrorState = ({ onRetry }) => (
  <div className={s.state} role="alert">
    <h2>Couldn't load the crash data</h2>
    <p>Check your connection and try again.</p>
    <button type="button" className="btn btn-dark" onClick={onRetry}>Try again</button>
  </div>
);

export const EmptyState = ({ title, text, action, onAction }) => (
  <div className={s.empty} role="status">
    <strong>{title}</strong>
    <p>{text}</p>
    {action && <button type="button" className="btn btn-dark" onClick={onAction}>{action}</button>}
  </div>
);
