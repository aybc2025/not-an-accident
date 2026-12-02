const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
};

export function longDate(inc) {
  const { y, m, d } = parse(inc.date);
  if (inc.datePrecision === 'month') return `${MONTHS[m - 1]} ${y}`;
  const day = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${day} ${d} ${MONTHS[m - 1]} ${y}`;
}

export function shortDate(iso) {
  if (!iso) return '';
  const { y, m, d } = parse(iso);
  const mon = MONTHS[m - 1].slice(0, 3);
  return d ? `${d} ${mon} ${y}` : `${mon} ${y}`;
}

export function clock(time, approx) {
  if (!time) return null;
  const [h, min] = time.split(':').map(Number);
  const suffix = h < 12 ? 'a.m.' : 'p.m.';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${approx ? 'about ' : ''}${hh}:${String(min).padStart(2, '0')} ${suffix}`;
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const word = (n) => WORDS[n] ?? String(n);
export const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Short date that respects how precisely the crash date is known. */
export const incidentDate = (inc) => (inc.datePrecision === 'month' ? shortDate(inc.date.slice(0, 7)) : shortDate(inc.date));
