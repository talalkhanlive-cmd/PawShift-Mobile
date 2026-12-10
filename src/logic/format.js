/**
 * format.js
 * ------------------------------------------------------------------
 * Small text-formatting helpers for dates and times.
 *
 * We format dates by hand (instead of toLocaleDateString) because
 * locale support differs between phones and JavaScript engines; this
 * way the result is identical on every device.
 */

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Split 'YYYY-MM-DD' into numbers and find the weekday (0 = Sunday). */
function parseIsoDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  // Date.UTC avoids time-zone surprises when finding the weekday.
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return { year, month, day, weekday };
}

/** '2026-12-15' → 'Tue 15 Dec' */
export function formatDateShort(isoDate) {
  const { day, month, weekday } = parseIsoDate(isoDate);
  return `${DAY_SHORT[weekday]} ${day} ${MONTH_SHORT[month - 1]}`;
}

/** '2026-12-15' → 'Tuesday 15 December 2026' */
export function formatDateLong(isoDate) {
  const { year, day, month, weekday } = parseIsoDate(isoDate);
  return `${DAY_LONG[weekday]} ${day} ${MONTH_LONG[month - 1]} ${year}`;
}

/** Shift time range, e.g. '07:00–10:00'. */
export function formatTimeRange(shift) {
  return `${shift.start}–${shift.end}`;
}
