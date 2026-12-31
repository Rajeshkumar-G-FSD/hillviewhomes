/** Local-calendar date helpers. Dates are 'YYYY-MM-DD' strings in the visitor's time zone. */
const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const todayISO = () => toISO(new Date());
export const addDaysISO = (iso, n) => { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); };

/** Every night of a stay: check-in up to (not including) check-out. */
export function nightsOf(checkIn, checkOut) {
  const out = [];
  if (!checkIn || !checkOut) return out;
  for (let d = checkIn; d < checkOut; d = addDaysISO(d, 1)) out.push(d);
  return out;
}

/* ── Calendar months ── */
export const monthOf = (iso) => { const d = fromISO(iso); return new Date(d.getFullYear(), d.getMonth(), 1); };
/** Cells of a Monday-first month grid, from today on: null = empty cell. Weeks that are over are left out. */
export function upcomingDays(month) {
  const today = todayISO();
  const lead = (month.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => toISO(new Date(month.getFullYear(), month.getMonth(), i + 1)))]
    .map((iso) => (iso && iso >= today ? iso : null));
  const first = cells.findIndex(Boolean);
  return first < 0 ? [] : cells.slice(first - (first % 7));
}
