/**
 * Price calculation and WhatsApp message building, shared by the booking
 * form and the booking assistant chat so both always agree.
 */
import { fromISO, nightsOf } from '../lib/dates.js';
import { countryByIso } from './countryCodes.js';
import { addOns, bookableRooms, kidsPolicy, meals, property, roomCategories, rooms, terms } from './siteConfig.js';

export const PLANS = [
  { id: 'room', label: 'Room stay' },
  ...(addOns.trekking ? [{ id: 'both', label: 'Room + Trekking' }] : []),
];

/** Booking terms are shown (and must be accepted) only when siteConfig lists some. */
export const hasTerms = terms.items.length > 0;

export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const categoryById = (id) => roomCategories.find((c) => c.id === id) ?? null;
/** Bookable unit id of a room card. */
export const unitForRoom = (roomId) => rooms.find((r) => r.id === roomId)?.unit ?? null;
export const roomById = (id) => bookableRooms.find((r) => r.id === id) ?? null;
/** Lowest room price in a category, for "from ₹…" labels; null while prices are not set. */
export const fromPrice = (cat) => {
  const prices = cat.units.map((u) => u.price).filter((p) => p != null);
  return prices.length ? Math.min(...prices) : null;
};
export const PRICE_ON_REQUEST = 'Price on request';

export const nightsBetween = (checkIn, checkOut) => nightsOf(checkIn, checkOut).length;

export const fmtDate = (iso) =>
  iso ? fromISO(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const fmtDay = (iso) => fromISO(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const nightsText = (n) => `${n} night${n === 1 ? '' : 's'}`;

/* ── Booking draft, filled in by the assistant or the website form ── */
export const MAX_ADULTS = 30;
export const MAX_KIDS = 10;
export const EMPTY_BOOKING = {
  name: '', country: 'IN', phone: '', plan: PLANS[0].id, rooms: [], adults: 2, kids: 0, childAges: [],
  checkIn: '', checkOut: '', meals: [], campfire: false, requests: [],
};
export const fullPhone = (d) => `+${countryByIso(d.country).dial} ${d.phone}`;
/** Guests the chosen rooms are meant for. */
export const bedsIn = (ids) => ids.reduce((n, id) => n + (roomById(id)?.sharing ?? 0), 0);
/** Finished draft → the booking that is sent on WhatsApp and saved. */
export function toBooking(d, source) {
  const b = { ...d, phone: fullPhone(d), guests: d.adults + d.kids, source };
  return { ...b, total: calcQuote({ ...b, nights: nightsBetween(d.checkIn, d.checkOut) }).total };
}

const BLANK = '\u0000';
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Per-addon wording, e.g. "per person" or "for the group". */
export const addOnUnit = (a) => (a.per === 'person' ? 'per person' : 'for the group');

/** Children older than the free age: [9, 4] → 1. */
export const chargedKids = (ages = []) => ages.filter((a) => a > kidsPolicy.chargeAboveAge).length;
const ageText = (a) => (a < 1 ? 'under 1' : String(a));
/** "2 adults, 2 children (ages 4, 9)" */
export const describeGuests = (adults, ages = []) => [
  plural(adults, 'adult'),
  ages.length && `${ages.length === 1 ? '1 child' : `${ages.length} children`} (${ages.length === 1 ? 'age' : 'ages'} ${ages.map(ageText).join(', ')})`,
].filter(Boolean).join(', ');

/**
 * @param {{ rooms?: string[], guests?: number, nights?: number,
 *           plan: 'room'|'both', campfire?: boolean, childAges?: number[] }} o
 *   rooms:  ids of the chosen rooms (bookableRooms), each priced per room per night
 *   guests: number of guests (for the message; prices are per room)
 */
export function calcQuote({ rooms: ids = [], guests = 0, nights = 0, plan = 'room', campfire = false, childAges = [] }) {
  const lines = [];
  const people = Math.max(0, Number(guests) || 0);
  const chosen = ids.map(roomById).filter(Boolean);

  if (nights > 0) {
    for (const r of chosen.filter((x) => x.price != null)) {
      lines.push({ label: r.name, detail: `${inr(r.price)} × ${plural(nights, 'night')}`, amount: r.price * nights });
    }
  }
  const kids = chargedKids(childAges);
  if (kids > 0 && nights > 0 && kidsPolicy.chargePerNight) {
    const each = kidsPolicy.chargePerNight;
    lines.push({ label: `Children above ${kidsPolicy.chargeAboveAge} years`, detail: `${inr(each)} × ${kids} × ${plural(nights, 'night')}`, amount: each * kids * nights });
  }
  // Trekking only adds a line when it has a price (price: null → no charge shown)
  if (plan !== 'room' && people > 0 && addOns.trekking?.price) {
    lines.push({ label: addOns.trekking.name, detail: `${inr(addOns.trekking.price)} × ${plural(people, 'guest')}`, amount: addOns.trekking.price * people });
  }
  if (campfire && addOns.campfire && chosen.length) {
    const pp = addOns.campfire.per === 'person';
    lines.push({
      label: addOns.campfire.name,
      detail: pp ? `${inr(addOns.campfire.price)} × ${plural(people, 'guest')}` : 'one price for the whole group',
      amount: pp ? addOns.campfire.price * people : addOns.campfire.price,
    });
  }
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0), guests: people };
}

/** Names of the chosen rooms, comma separated. */
export const describeRooms = (ids = []) => ids.map(roomById).filter(Boolean).map((r) => r.name).join(', ');

/** Names of the ticked meals, in menu order: "Breakfast, Dinner". */
export const describeMeals = (ids = []) => meals.filter((m) => ids.includes(m.id)).map((m) => m.name).join(', ');

/** WhatsApp-formatted booking message (uses *bold*). */
export function buildBookingMessage(d) {
  const plan = PLANS.find((p) => p.id === d.plan) ?? PLANS[0];
  const nights = nightsBetween(d.checkIn, d.checkOut);
  const quote = calcQuote({ ...d, nights });
  const chosen = (d.rooms || []).map(roomById).filter(Boolean);

  const rows = [
    `Hello ${property.fullName}! I would like to make a booking.`,
    BLANK,
    `*Name:* ${d.name}`,
    `*Phone:* ${d.phone}`,
    PLANS.length > 1 && `*Package:* ${plan.label}`,
    chosen.length && `*Rooms:*`,
    ...chosen.map((r) => `• ${r.name}${r.price != null ? ` (${inr(r.price)}/night)` : ''}`),
    `*Total guests:* ${quote.guests} (${describeGuests(d.adults, d.childAges)})`,
    chargedKids(d.childAges) > 0 && `*Children above ${kidsPolicy.chargeAboveAge} years (extra charge):* ${chargedKids(d.childAges)}`,
    d.checkIn && `*Check-in:* ${fmtDate(d.checkIn)}`,
    d.checkOut && `*Check-out:* ${fmtDate(d.checkOut)}${nights ? ` (${plural(nights, 'night')})` : ''}`,
    addOns.campfire && `*Campfire:* ${d.campfire ? 'Yes' : 'No'}`,
    meals.length > 0 && `*Meals:* ${describeMeals(d.meals) ? `${describeMeals(d.meals)} (charged separately)` : 'None'}`,
    d.requests?.length && `*Special requests:* ${d.requests.join(', ')}`,
  ];
  if (quote.total > 0) {
    rows.push(BLANK, `*Estimated total: ${inr(quote.total)}*`, ...quote.lines.map((l) => `• ${l.label}: ${l.detail} = ${inr(l.amount)}`));
    rows.push('_Estimate only. Please confirm the booking and the final price._');
  }
  else if (chosen.some((r) => r.price == null)) rows.push(BLANK, 'Please share the price and availability.');
  if (hasTerms) rows.push(BLANK, '✅ I have read and agree to the house rules.');
  // Drop empty optional fields; keep intentional blank lines
  return rows.filter((r) => typeof r === 'string' && r !== '').map((r) => (r === BLANK ? '' : r)).join('\n');
}

/** Opens the booking assistant chat from anywhere (optionally with a room category preselected). */
export const openAssistant = (detail = {}) => window.dispatchEvent(new CustomEvent('open-booking-assistant', { detail }));
