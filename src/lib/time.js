// Dates and times in New Westminster local time (America/Vancouver).
const TZ = 'America/Vancouver';
const partsFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
});

function localParts(ms) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
}

/** Converts a local date ("2024-12-18") and time ("06:25") in Vancouver to a Date. */
export function vancouverDate(date, time = '12:00') {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const wanted = Date.UTC(y, m - 1, d || 1, hh, mm);
  let guess = wanted + 8 * 3600e3;
  guess -= localParts(guess) - wanted;
  return new Date(guess);
}

const timeFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });
export const clockTime = (date) => timeFmt.format(date).replace('a.m.', 'a.m.').replace('am', 'a.m.').replace('pm', 'p.m.');

export function todayIso() {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
