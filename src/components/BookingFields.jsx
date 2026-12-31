/**
 * Booking questions shared by the WhatsApp assistant and the website form, so both
 * always ask the same things. `data` is a draft (EMPTY_BOOKING in data/booking.js);
 * `set(patch)` merges changes into it.
 */
import { useState } from 'react';
import { Check, ChevronDown, Minus, Pencil, Plus, UtensilsCrossed } from 'lucide-react';
import Picture from './Picture.jsx';
import { useAvailability } from '../lib/availability.js';
import { nightsOf } from '../lib/dates.js';
import { addOns, bookableRooms, kidsPolicy, meals, roomCategories, rooms as roomCards, specialRequests } from '../data/siteConfig.js';
import { menuText } from '../data/assistantAnswers.js';
import { cleanLocalNumber, commonCountries, countries, countryByIso } from '../data/countryCodes.js';
import { MAX_ADULTS, MAX_KIDS, PRICE_ON_REQUEST, bedsIn, fmtDay, inr } from '../data/booking.js';

const { adultFromAge, chargeAboveAge } = kidsPolicy;
/** Snacks last, as guests usually think of them after the main meals. */
const orderedMeals = [...meals].sort((a, b) => (a.id === 'snacks') - (b.id === 'snacks'));
const requestOptions = specialRequests.filter((r) => !(addOns.campfire && /campfire/i.test(r)));
const toggled = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
export const ownRequests = (requests) => requests.filter((r) => !requestOptions.includes(r));

export const Pills = ({ children }) => <div className="flex flex-wrap gap-2">{children}</div>;

export function Pill({ main = false, ...props }) {
  return (
    <button type="button" {...props}
      className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${main
        ? 'border-forest-800 bg-forest-800 text-white hover:bg-forest-700 disabled:border-transparent disabled:bg-forest-900/35'
        : 'border-forest-900/20 bg-white text-forest-900 hover:border-forest-800'}`} />
  );
}

/** Checkbox tile. */
function Tick({ on, onToggle, disabled = false, className = 'py-3 pr-3', children }) {
  return (
    <label className={`flex items-center gap-3 rounded-2xl border pl-3.5 text-sm font-medium transition has-focus-visible:ring-2 has-focus-visible:ring-forest-500 ${className} ${
      disabled ? 'cursor-not-allowed border-forest-900/10 bg-charcoal/[0.04] text-charcoal/50'
        : `cursor-pointer text-forest-900 ${on ? 'border-forest-800 bg-forest-50 ring-1 ring-forest-800' : 'border-forest-900/15 bg-white hover:border-forest-800'}`}`}>
      <input type="checkbox" checked={on} disabled={disabled} onChange={onToggle} className="sr-only" />
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${on ? 'border-forest-800 bg-forest-800 text-white' : 'border-charcoal/30 bg-white'}`}>
        {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      {typeof children === 'string' ? <span className="min-w-0 break-words">{children}</span> : children}
    </label>
  );
}

/** Rooms with photos. Rooms already booked or blocked on the chosen dates can't be picked. */
export function RoomTicks({ data, setData, wide = false }) {
  const { isBlocked } = useAvailability();
  const nights = nightsOf(data.checkIn, data.checkOut);
  return roomCategories.map((c) => (
    <fieldset key={c.id} className="min-w-0">
      <legend className="mb-1.5 px-1 text-xs font-semibold text-forest-700">{c.name}</legend>
      <div className={`grid gap-2 ${wide ? 'sm:grid-cols-2' : ''}`}>
        {c.units.map((u) => {
          const on = data.rooms.includes(u.id);
          const taken = !on && nights.some((d) => isBlocked([u.id], d));
          return (
            <Tick key={u.id} on={on} disabled={taken} onToggle={() => setData((d) => ({ ...d, rooms: toggled(d.rooms, u.id) }))} className="py-2 pr-2">
              <span className="min-w-0 flex-1">
                <span className="block">{u.short}</span>
                <span className="block text-xs text-charcoal/60">{taken ? 'Not available on your dates' : u.price != null ? `${inr(u.price)} per night` : PRICE_ON_REQUEST}</span>
              </span>
              <span className={`h-13 w-18 shrink-0 overflow-hidden rounded-xl ${taken ? 'opacity-50 grayscale' : ''}`}>
                <Picture name={roomCards.find((r) => r.unit === u.id)?.images[0] ?? c.image} alt="" sizes="80px" className="contents" imgClassName="h-full w-full object-cover" />
              </span>
            </Tick>
          );
        })}
      </div>
    </fieldset>
  ));
}

function Stepper({ label, hint, value, min, max, onChange }) {
  const btn = 'flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/20 text-forest-800 transition hover:border-forest-800 disabled:opacity-30';
  return (
    <div className="flex items-center gap-2 py-3">
      <span className="flex-1 text-sm font-semibold text-forest-900">{label}<span className="block text-xs font-normal text-charcoal/60">{hint}</span></span>
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer ${label.toLowerCase()}`}><Minus className="h-4 w-4" /></button>
      <span className="w-7 text-center text-base font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More ${label.toLowerCase()}`}><Plus className="h-4 w-4" /></button>
    </div>
  );
}

const box = 'divide-y divide-forest-900/10 rounded-2xl border border-forest-900/15 bg-white px-4';

/** Adults and kids. `onAddRoom` adds a shortcut when there are more guests than places. */
export function GuestSteppers({ data, set, onAddRoom }) {
  const beds = bedsIn(data.rooms);
  const over = beds > 0 && data.adults + data.kids > beds;
  return (
    <div className="space-y-2.5">
      <div className={box}>
        <Stepper label="Adults" hint={`${adultFromAge} years and above`} value={data.adults} min={1} max={MAX_ADULTS} onChange={(adults) => set({ adults })} />
        <Stepper label="Kids" hint={`Below ${adultFromAge} years`} value={data.kids} min={0} max={MAX_KIDS}
          onChange={(kids) => set({ kids, childAges: Array.from({ length: kids }, (_, i) => data.childAges[i] ?? null) })} />
      </div>
      {over && (
        <p className="rounded-2xl bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900">
          {data.rooms.length > 1 ? 'Your rooms are' : 'Your room is'} for {beds} guests.{' '}
          {data.rooms.length < bookableRooms.length && (onAddRoom
            ? <><button type="button" className="font-semibold underline underline-offset-2" onClick={onAddRoom}>Add another room</button>, or continue and </>
            : 'Add another room, or ')}ask for an extra bed.
        </p>
      )}
    </div>
  );
}

/** Age of each child. */
export function AgeFields({ data, set }) {
  return (
    <div className={box}>
      {data.childAges.map((age, i) => (
        <label key={i} className="flex items-center gap-3 py-3 text-sm font-medium text-forest-900">
          <span className="flex-1">{data.kids > 1 ? `Child ${i + 1}` : 'Age'}</span>
          {age > chargeAboveAge && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">Extra charge</span>}
          <span className="relative">
            <select value={age ?? ''} onChange={(e) => set({ childAges: data.childAges.map((a, j) => (j === i ? Number(e.target.value) : a)) })}
              aria-label={`Age of child ${i + 1}`}
              className="appearance-none rounded-full border border-forest-900/20 bg-white py-2 pr-9 pl-4 text-base text-forest-900 outline-none focus:border-forest-800 sm:text-sm">
              <option value="" disabled>Choose age</option>
              {Array.from({ length: adultFromAge }, (_, a) => <option key={a} value={a}>{a === 0 ? 'Under 1' : a === 1 ? '1 year' : `${a} years`}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
          </span>
        </label>
      ))}
    </div>
  );
}

export function DateBox({ label, value, active, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag {...(onClick ? { type: 'button', onClick, 'aria-label': `Change ${label.toLowerCase()} date` } : {})}
      className={`rounded-2xl border bg-white px-3.5 py-2.5 text-left ${active ? 'border-forest-800 ring-1 ring-forest-800' : 'border-forest-900/15'}`}>
      <span className="flex items-center justify-between text-xs text-charcoal/60">{label}{onClick && <Pencil className="h-3 w-3" />}</span>
      <span className={`block text-sm font-semibold ${value ? 'text-forest-900' : 'text-charcoal/45'}`}>{value ? fmtDay(value) : active ? 'Choose a date' : 'Next'}</span>
    </Tag>
  );
}

export function MealTicks({ data, setData }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-2.5">
      <div>
        <button type="button" onClick={() => setShow((s) => !s)} aria-expanded={show}
          className="flex items-center gap-2 px-1 py-1 text-sm font-semibold text-forest-700 underline underline-offset-4 hover:text-forest-900">
          <UtensilsCrossed className="h-4 w-4" /> {show ? 'Hide the food menu' : 'View the food menu'}
        </button>
        {show && <p className="mt-1.5 rounded-2xl border border-forest-900/10 bg-white px-4 py-3 text-[13px] leading-relaxed whitespace-pre-line text-charcoal/80">{menuText().split('\n\n').slice(1).join('\n\n')}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {orderedMeals.map((m) => (
          <Tick key={m.id} on={data.meals.includes(m.id)} onToggle={() => setData((d) => ({ ...d, meals: toggled(d.meals, m.id) }))}>{m.name}</Tick>
        ))}
      </div>
    </div>
  );
}
export const MEALS_NOTE = "Meals are charged separately. We'll confirm the price on WhatsApp.";

export function RequestTicks({ data, setData }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[...requestOptions, ...ownRequests(data.requests)].map((r) => (
        <Tick key={r} on={data.requests.includes(r)} onToggle={() => setData((d) => ({ ...d, requests: toggled(d.requests, r) }))}>{r}</Tick>
      ))}
    </div>
  );
}
export const REQUESTS_NOTE = "Requests depend on availability and may cost extra. We'll confirm on WhatsApp.";

/** "🇮🇳 +91 ▾" at the start of a number field. onChange(iso, cleanedNumber) */
export function CountrySelect({ iso, number, onChange }) {
  const country = countryByIso(iso);
  const option = (c) => <option key={c.iso} value={c.iso}>{`${c.flag} ${c.name} (+${c.dial})`}</option>;
  return (
    <span className="relative flex shrink-0 items-center gap-1.5 rounded-l-full border-r border-forest-900/15 py-2.5 pr-2.5 pl-4 text-sm font-semibold text-forest-900 focus-within:bg-forest-100">
      <span aria-hidden>{country.flag} +{country.dial}</span><ChevronDown className="h-3.5 w-3.5 text-charcoal/50" />
      <select value={iso} aria-label="Country code" className="absolute inset-0 cursor-pointer text-base opacity-0"
        onChange={(e) => onChange(e.target.value, cleanLocalNumber(number, countryByIso(e.target.value)))}>
        <optgroup label="Common">{commonCountries.map(option)}</optgroup>
        <optgroup label="All countries">{countries.filter((c) => !commonCountries.includes(c)).map(option)}</optgroup>
      </select>
    </span>
  );
}
