import s from './common.module.css';

/** The signature graphic: one white bar per person killed, one amber bar per person seriously injured. */
export function CrosswalkCount({ killed, serious }) {
  const bars = [
    ...Array.from({ length: killed }, (_, i) => ({ key: `k${i}`, injury: false })),
    ...Array.from({ length: serious }, (_, i) => ({ key: `s${i}`, injury: true })),
  ];
  return (
    <div className={s.count}>
      <div className={s.bars} role="img" aria-label={`${killed} people killed and ${serious} seriously injured`}>
        {bars.map((b, i) => (
          <span key={b.key} className={`${s.bar} ${b.injury ? s.injury : ''}`} style={{ animationDelay: `${Math.min(i * 35, 1100)}ms` }} />
        ))}
      </div>
      <div className={s.countLegend} aria-hidden="true">
        <span>Each white bar is a person killed</span>
        <span>Each amber bar is a person seriously injured</span>
      </div>
    </div>
  );
}
