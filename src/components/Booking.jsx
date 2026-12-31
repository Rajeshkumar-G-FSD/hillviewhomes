import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Phone, Plus } from 'lucide-react';
import Picture from './Picture.jsx';
import Reveal from './Reveal.jsx';
import { Fold, Heading, Subtitle } from './AnimatedText.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import AvailabilityCalendar from './AvailabilityCalendar.jsx';
import TermsModal from './TermsModal.jsx';
import { AgeFields, CountrySelect, DateBox, GuestSteppers, MEALS_NOTE, MealTicks, Pill, Pills, REQUESTS_NOTE, RequestTicks, RoomTicks } from './BookingFields.jsx';
import { addOns, contact, kidsPolicy, meals } from '../data/siteConfig.js';
import { submitBooking } from '../lib/submitBooking.js';
import { cleanLocalNumber, countryByIso, localNumberError } from '../data/countryCodes.js';
import { NAME_ERROR, TRANSIENT_WARNINGS, cleanName, isValidName, defaultEnquiry, fullAddress, nameHasInvalid, telUrl, whatsappUrl } from '../data/helpers.js';
import {
  EMPTY_BOOKING, PLANS, addOnUnit, buildBookingMessage, calcQuote, chargedKids, hasTerms, inr, nightsBetween, nightsText,
  openAssistant, toBooking, unitForRoom,
} from '../data/booking.js';

const { adultFromAge, chargeAboveAge, chargePerNight } = kidsPolicy;

/** The website booking form: the same questions as the WhatsApp assistant, on one page. */
export default function Booking({ selectedRoom }) {
  const [data, setData] = useState(EMPTY_BOOKING);
  const [errors, setErrors] = useState({});
  const [ownRequest, setOwnRequest] = useState('');
  const [notice, setNotice] = useState(null);
  const [sending, setSending] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const formRef = useRef(null);

  // "Check Availability" on a room card selects that room
  useEffect(() => {
    const unit = unitForRoom(selectedRoom);
    if (!unit) return;
    // New room, so the dates are chosen again from its own free dates
    setData((d) => (d.rooms.includes(unit) ? d : { ...d, rooms: [...d.rooms, unit], checkIn: '', checkOut: '' }));
  }, [selectedRoom]);

  const set = (patch) => {
    setData((d) => ({ ...d, ...patch }));
    setErrors((er) => Object.fromEntries(Object.entries(er).filter(([k]) => !(k in patch))));
  };

  // Typing warnings fade after 3 seconds
  useEffect(() => {
    if (!TRANSIENT_WARNINGS.has(errors.name)) return undefined;
    const t = setTimeout(() => setErrors((er) => ({ ...er, name: undefined })), 3000);
    return () => clearTimeout(t);
  }, [errors.name]);

  const nights = nightsBetween(data.checkIn, data.checkOut);
  const quote = calcQuote({ ...data, nights });

  const validate = () => {
    const e = {};
    if (!data.name.trim()) e.name = 'Please enter your name';
    else if (!isValidName(data.name)) e.name = NAME_ERROR;
    const phoneError = data.phone ? localNumberError(data.phone, countryByIso(data.country)) : 'Please enter your WhatsApp number';
    if (phoneError) e.phone = phoneError;
    if (!data.rooms.length) e.rooms = 'Please choose at least one room';
    if (data.childAges.includes(null)) e.childAges = "Please choose each child's age";
    if (!data.checkIn) e.checkIn = 'Please choose your check-in date on the calendar';
    else if (!data.checkOut) e.checkIn = 'Please choose your check-out date on the calendar';
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => formRef.current?.querySelector('[role=alert]')?.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return false;
    }
    return true;
  };

  const addRequest = () => {
    const v = ownRequest.trim();
    if (v) setData((d) => ({ ...d, requests: d.requests.includes(v) ? d.requests : [...d.requests, v] }));
    setOwnRequest('');
  };

  // Submit → check the form → house rules → save and open WhatsApp
  const submit = (e) => {
    e.preventDefault();
    if (sending || !validate()) return;
    if (ownRequest.trim()) addRequest(); // typed but not added yet
    if (hasTerms) setRulesOpen(true);
    else send();
  };

  const send = async () => {
    setRulesOpen(false);
    const booking = toBooking(data, 'form');
    setSending(true);
    setNotice(null);
    const res = await submitBooking({ url: whatsappUrl(buildBookingMessage(booking)), booking });
    setSending(false);
    if (!res.ok) {
      setData((d) => ({ ...d, checkIn: '', checkOut: '' }));
      return setNotice(`Sorry, ${res.taken} has just been taken. Please choose other dates or rooms.`);
    }
    setNotice({ ok: true, text: res.saved
      ? "We've received your enquiry and are holding your dates. Tap send in WhatsApp and we'll confirm your stay shortly."
      : 'WhatsApp is open with your booking details. Tap send there and we will reply with availability and price.' });
    if (res.saved) setData((d) => ({ ...EMPTY_BOOKING, name: d.name, country: d.country, phone: d.phone }));
    return undefined;
  };

  return (
    <section id="booking" className="section-y relative overflow-hidden bg-forest-950">
      <div className="absolute inset-0 opacity-30">
        <Picture name="hill_view_homes_balconyview_terrace" alt="" sizes="100vw" className="contents" imgClassName="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-forest-950 via-forest-950/90 to-forest-900/70" />

      <div className="container-x relative grid gap-12 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-2">
          <p className="eyebrow text-forest-300"><Fold text="Book your stay" /></p>
          <Heading text="Plan your Nilgiris getaway" className="mt-4 font-display text-4xl leading-[1.05] text-white sm:text-5xl lg:text-6xl" />
          <Subtitle
            text="Choose your room and dates. We'll prepare a WhatsApp message with all your booking details, so you just tap send."
            className="mt-6 text-lg leading-relaxed text-white/70"
          />
          <Reveal delay={0.24} className="mt-10 space-y-3">
            <button onClick={() => openAssistant()} className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-white transition hover:bg-white/10">
              <MessageCircle className="h-5 w-5 text-forest-300" />
              <span>Prefer to chat? <span className="text-white/60">Ask questions or book with our WhatsApp assistant</span></span>
            </button>
            {telUrl() && (
              <a href={telUrl()} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-white transition hover:bg-white/10">
                <Phone className="h-5 w-5 text-forest-300" /> <span>{contact.phone}</span>
              </a>
            )}
            {whatsappUrl() && (
              <a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-white transition hover:bg-white/10">
                <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#25d366]" />
                <span>WhatsApp {contact.phone}<span className="mt-1 block text-sm leading-relaxed text-white/60">{fullAddress()}</span></span>
              </a>
            )}
          </Reveal>
        </div>

        <Reveal delay={0.1} className="min-w-0 lg:col-span-3">
          <form ref={formRef} onSubmit={submit} noValidate className="space-y-8 rounded-[2rem] bg-ivory p-5 shadow-2xl sm:p-10">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">Your name</label>
                <input id="name" value={data.name} maxLength={60} autoComplete="name" placeholder="Your full name" aria-invalid={Boolean(errors.name)}
                  onChange={(e) => { set({ name: cleanName(e.target.value) }); if (nameHasInvalid(e.target.value)) setErrors((er) => ({ ...er, name: NAME_ERROR })); }}
                  className={`w-full rounded-full border bg-white px-4 py-2.5 text-base text-charcoal outline-none placeholder:text-charcoal/50 focus:border-forest-800 sm:text-sm ${errors.name ? 'border-red-400' : 'border-forest-900/15'}`} />
                <FieldError text={errors.name} />
              </div>
              <div>
                <label htmlFor="mobile" className="label">WhatsApp number</label>
                <div className={`flex items-center rounded-full border bg-white focus-within:border-forest-800 ${errors.phone ? 'border-red-400' : 'border-forest-900/15'}`}>
                  <CountrySelect iso={data.country} number={data.phone} onChange={(country, phone) => set({ country, phone })} />
                  <input id="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" value={data.phone} placeholder="WhatsApp number" aria-invalid={Boolean(errors.phone)}
                    onChange={(e) => set({ phone: cleanLocalNumber(e.target.value, countryByIso(data.country)) })}
                    className="min-w-0 flex-1 rounded-r-full bg-transparent px-4 py-2.5 text-base text-charcoal outline-none placeholder:text-charcoal/50 sm:text-sm" />
                </div>
                <FieldError text={errors.phone} />
              </div>
            </div>

            {PLANS.length > 1 && (
              <Question title="What would you like to book?">
                <Pills>{PLANS.map((p) => <Pill key={p.id} main={data.plan === p.id} aria-pressed={data.plan === p.id} onClick={() => set({ plan: p.id })}>{p.label}</Pill>)}</Pills>
              </Question>
            )}

            <Question title="Which room would you like?" hint="You can pick more than one." error={errors.rooms}>
              <RoomTicks wide data={data} setData={(update) => { setData(update); setErrors((er) => ({ ...er, rooms: undefined })); }} />
            </Question>

            <Question title="What occupancy do you need?" hint={`Kids are children below ${adultFromAge} years; from ${adultFromAge} years they count as adults. Tariffs are per room, per night, without breakfast.`}>
              <GuestSteppers data={data} set={set} />
            </Question>

            {data.kids > 0 && (
              <Question title={data.kids > 1 ? 'How old are the children?' : 'How old is the child?'} error={errors.childAges}
                hint={`Children above ${chargeAboveAge} years are charged extra${chargePerNight ? `: ${inr(chargePerNight)} per child, per night.` : ". We'll confirm the charge on WhatsApp."}`}>
                <AgeFields data={data} set={set} />
              </Question>
            )}

            <Question title="When would you like to stay?" error={errors.checkIn}>
              <div className="grid grid-cols-2 gap-2">
                <DateBox label="Check-in" value={data.checkIn} active={!data.checkIn} />
                <DateBox label={nights ? `Check-out · ${nightsText(nights)}` : 'Check-out'} value={data.checkOut} active={Boolean(data.checkIn && !data.checkOut)} />
              </div>
              <AvailabilityCalendar rooms={data.rooms} checkIn={data.checkIn} checkOut={data.checkOut} onChange={set} />
            </Question>

            {meals.length > 0 && (
              <Question title="Would you like meals from our in-house kitchen?" hint={MEALS_NOTE}>
                <MealTicks data={data} setData={setData} />
              </Question>
            )}

            {addOns.campfire && (
              <Question title="Would you like to add a campfire evening?" hint={`${inr(addOns.campfire.price)} ${addOnUnit(addOns.campfire)}`}>
                <Pills>{[['Yes, add a campfire', true], ['No, thanks', false]].map(([l, v]) => <Pill key={l} main={data.campfire === v} aria-pressed={data.campfire === v} onClick={() => set({ campfire: v })}>{l}</Pill>)}</Pills>
              </Question>
            )}

            <Question title="Any special requests?" hint={REQUESTS_NOTE}>
              <RequestTicks data={data} setData={setData} />
              <div className="flex gap-2">
                <input value={ownRequest} onChange={(e) => setOwnRequest(e.target.value)} maxLength={200} aria-label="Your own request" placeholder="Type your own request…"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addRequest(); } }}
                  className="min-w-0 flex-1 rounded-full border border-forest-900/15 bg-white px-4 py-2.5 text-base text-charcoal outline-none placeholder:text-charcoal/50 focus:border-forest-800 sm:text-sm" />
                <Pill disabled={!ownRequest.trim()} onClick={addRequest}><span className="flex items-center gap-1"><Plus className="h-4 w-4" /> Add</span></Pill>
              </div>
            </Question>

            <div>
              <div className="rounded-2xl bg-forest-50 p-5 text-sm text-forest-900">
                {quote.lines.map((l) => (
                  <p key={l.label} className="flex justify-between gap-4 py-0.5 text-charcoal/75">
                    <span>{l.label} <span className="text-charcoal/60">· {l.detail}</span></span><span className="shrink-0 tabular-nums">{inr(l.amount)}</span>
                  </p>
                ))}
                {quote.total > 0 && <p className="my-2 flex justify-between border-t border-forest-900/10 pt-2 text-base font-bold"><span>Estimated total</span><span className="tabular-nums">{inr(quote.total)}</span></p>}
                <p>
                  {quote.total > 0 ? "We'll confirm the final price on WhatsApp." : "We'll reply on WhatsApp with the price for your rooms and dates."}
                  {chargedKids(data.childAges) > 0 && !chargePerNight && ` An extra charge applies for ${chargedKids(data.childAges)} child${chargedKids(data.childAges) > 1 ? 'ren' : ''} above ${chargeAboveAge} years.`}
                </p>
              </div>

              <AnimatePresence>
                {notice && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    role="status" className={`mt-4 flex items-start gap-2 rounded-2xl p-4 text-sm ${notice.ok ? 'bg-forest-100 text-forest-900' : 'bg-amber-50 text-amber-900'}`}>
                    {notice.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />} {notice.text ?? notice}
                  </motion.p>
                )}
              </AnimatePresence>

              <button type="submit" disabled={sending} className="btn-whatsapp mt-4 w-full py-3.5 disabled:opacity-70">
                {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <WhatsAppIcon className="h-5 w-5" />}
                {sending ? 'Sending…' : 'Send on WhatsApp'}
              </button>
              <p className="mt-3 text-center text-xs text-charcoal/60">This is an enquiry, not a confirmed booking. {hasTerms && 'You will see our house rules before it is sent.'}</p>
            </div>
          </form>
        </Reveal>
        <TermsModal open={rulesOpen} onClose={() => setRulesOpen(false)} onAccept={send} />
      </div>
    </section>
  );
}

const FieldError = ({ text }) => (text ? <p role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-red-700"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{text}</p> : null);

function Question({ title, hint, error, children }) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-forest-900">{title}</h3>
        {hint && <p className="mt-0.5 text-[13px] leading-relaxed text-charcoal/65">{hint}</p>}
      </div>
      {children}
      <FieldError text={error} />
    </section>
  );
}
