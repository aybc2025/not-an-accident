import { getTimes } from 'suncalc';
import { vancouverDate, clockTime } from './time.js';

/**
 * Works out whether a crash happened in daylight, twilight (civil) or darkness,
 * from its date, time and location. Returns null when the time is not known.
 */
export function lightAt(inc) {
  if (!inc.time || inc.datePrecision !== 'day') return null;
  const when = vancouverDate(inc.date, inc.time);
  const noon = vancouverDate(inc.date, '12:00');
  const t = getTimes(noon, inc.location.lat, inc.location.lng);
  let condition = 'dark';
  if (when >= t.sunrise && when <= t.sunset) condition = 'daylight';
  else if ((when >= t.dawn && when < t.sunrise) || (when > t.sunset && when <= t.dusk)) condition = 'twilight';
  return { condition, sunrise: clockTime(t.sunrise), sunset: clockTime(t.sunset) };
}
