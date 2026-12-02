import s from './charts.module.css';

/**
 * Horizontal stacked bars as HTML rows. Each row: { id, label, killed, serious, other }.
 * When onPick is given, each label is a button that filters the map.
 */
export function BarRows({ rows, onPick, showKey = true }) {
  const max = Math.max(1, ...rows.map((r) => (r.killed ?? 0) + (r.serious ?? 0) + (r.other ?? 0)));
  return (
    <>
      <div className={s.rows}>
        {rows.map((r) => {
          const total = (r.killed ?? 0) + (r.serious ?? 0) + (r.other ?? 0);
          return (
            <div className={s.row} key={r.id}>
              {onPick ? <button type="button" onClick={() => onPick(r.id)}>{r.label}</button> : <span>{r.label}</span>}
              <span className={s.track} aria-hidden="true">
                <i className={s.k} style={{ width: `${((r.killed ?? 0) / max) * 100}%` }} />
                <i className={s.sv} style={{ width: `${((r.serious ?? 0) / max) * 100}%` }} />
                <i className={s.n} style={{ width: `${((r.other ?? 0) / max) * 100}%` }} />
              </span>
              <span className={s.val}>{total}</span>
            </div>
          );
        })}
      </div>
      {showKey && (
        <div className={s.key} aria-hidden="true">
          <span><i className={s.k} />Killed</span>
          <span><i className={s.sv} />Seriously injured</span>
        </div>
      )}
    </>
  );
}
