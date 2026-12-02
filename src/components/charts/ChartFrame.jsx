import s from './charts.module.css';

/** Wraps a chart with its finding as the title, and a one-line note on how it was counted. */
export const ChartFrame = ({ title, how, children, id }) => (
  <figure className={s.frame} id={id}>
    <h3>{title}</h3>
    {children}
    {how && <figcaption className={s.how}>{how}</figcaption>}
  </figure>
);
