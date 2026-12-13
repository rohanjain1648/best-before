// Dates are plain 'YYYY-MM-DD' strings everywhere, so they compare and sort as text.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86_400_000;

export function parseLongDate(text) {
  const match = /([A-Z][a-z]{2})[a-z]*\.? (\d{1,2}), (\d{4})/.exec(text);
  if (!match) return null;
  const month = MONTHS.indexOf(match[1]) + 1;
  if (month === 0) return null;
  return `${match[3]}-${String(month).padStart(2, '0')}-${match[2].padStart(2, '0')}`;
}

export function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

export function formatDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function todayISO(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function howLong(days) {
  if (days === 0) return 'today';
  const size = Math.abs(days);
  const [count, unit] = size < 60 ? [size, 'day'] : size < 730 ? [Math.round(size / 30.44), 'month'] : [Math.round(size / 365.25), 'year'];
  const amount = `${count} ${unit}${count === 1 ? '' : 's'}`;
  return days < 0 ? `${amount} ago` : `in ${amount}`;
}
