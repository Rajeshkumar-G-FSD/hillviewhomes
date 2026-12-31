import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle, ArrowRight, BedDouble, CalendarCheck, CheckCheck, Clock, Headset, Loader2, MapPin, Pencil,
  Phone, RotateCcw, SendHorizontal, Sparkles, UtensilsCrossed, X,
} from 'lucide-react';
import Logo from './Logo.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useKeyboard from '../hooks/useKeyboard.js';
import AvailabilityCalendar from './AvailabilityCalendar.jsx';
import TermsModal from './TermsModal.jsx';
import {
  AgeFields, CountrySelect, DateBox, GuestSteppers, MEALS_NOTE, MealTicks, Pill, Pills, REQUESTS_NOTE, RequestTicks, RoomTicks, ownRequests,
} from './BookingFields.jsx';
import { submitBooking } from '../lib/submitBooking.js';
import { addOns, bookableRooms, firebaseConfig, kidsPolicy, meals, property } from '../data/siteConfig.js';
import { answerQuestion, answerTopic, menuTopics } from '../data/assistantAnswers.js';
import { cleanLocalNumber, countryByIso, localNumberError } from '../data/countryCodes.js';
import { NAME_ERROR, TRANSIENT_WARNINGS, cleanName, isValidName, nameHasInvalid, telUrl, whatsappUrl } from '../data/helpers.js';
import {
  EMPTY_BOOKING, PLANS, addOnUnit, bedsIn, buildBookingMessage, calcQuote, chargedKids, describeGuests, describeMeals, describeRooms,
  fmtDate, fmtDay, fullPhone, hasTerms, inr, nightsBetween, nightsText, openAssistant, roomById, toBooking,
} from '../data/booking.js';

/*
 * Guided booking chat. It opens on a main menu (book a stay, or a question), then asks
 * one thing at a time in the order of FLOW. Each step has a question in ASK and a
 * widget in the render below. Steps the property doesn't offer are skipped (`applies`).
 * Typed questions are answered at any option step; see data/assistantAnswers.js.
 */
const FLOW = ['name', 'phone', 'plan', 'room', 'guests', 'ages', 'checkin', 'checkout', 'meals', 'campfire', 'requests', 'summary'];
const applies = (step, d) => ({
  plan: PLANS.length > 1, ages: d.kids > 0, meals: meals.length > 0, campfire: Boolean(addOns.campfire),
}[step] ?? true);

const { adultFromAge, chargeAboveAge, chargePerNight } = kidsPolicy;
const first = (name) => name.trim().split(' ')[0];
const ASK = {
  name: () => 'May I know your name?',
  phone: (d) => `Nice to meet you, ${first(d.name)}! 😊 What's your WhatsApp number? Choose your country code, then type the number.`,
  plan: () => 'What would you like to book?',
  room: () => 'Which room would you like? 🛏️ You can pick more than one, then tap Continue.',
  guests: () => `What occupancy do you need? Kids are children below ${adultFromAge} years; from ${adultFromAge} years they count as adults. Tariffs are per room, per night, without breakfast.`,
  ages: (d) => `How old ${d.kids > 1 ? 'are the children' : 'is the child'}? Children above ${chargeAboveAge} years are charged extra${
    chargePerNight ? `: ${inr(chargePerNight)} per child, per night.` : ". We'll confirm the charge on WhatsApp."}`,
  checkin: () => `When would you like to check in? 📅${firebaseConfig ? ' Days with a green dot are free.' : ''}`,
  checkout: (d) => `Check-in on ${fmtDate(d.checkIn)}. 👍 And when will you check out?`,
  meals: () => 'Would you like meals from our in-house kitchen? Pick as many as you like, then tap Continue.',
  campfire: () => `Would you like to add a campfire evening? 🔥 It's ${inr(addOns.campfire.price)} ${addOnUnit(addOns.campfire)}.`,
  requests: () => 'Any special requests? Pick as many as you like (you can also type your own), then tap Continue.',
  summary: (d) => `Thank you, ${first(d.name)}! Please check your booking, then send it to us on WhatsApp. ✅`,
};
const PLACEHOLDER = { menu: 'Tap an option, or ask a question…', name: 'Type your name, then press Enter…', phone: 'WhatsApp number', requests: 'Type your own request…' };

const ease = [0.22, 1, 0.36, 1];
const TYPING_MS = 550;
const MENU_ICONS = { BedDouble, UtensilsCrossed, Sparkles, MapPin, Clock, Headset };
const LINK_ICONS = { whatsapp: WhatsAppIcon, phone: Phone, map: MapPin };
const now = () => new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
let uid = 0;

export default function BookingAssistant() {
  const [open, setOpen] = useState(false);
  const [openRequest, setOpenRequest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState(null);
  const [typing, setTyping] = useState(false);
  const [data, setData] = useState(EMPTY_BOOKING);
  const [editing, setEditing] = useState(false); // changing one answer from the summary
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [teaser, setTeaser] = useState(false);
  const [sending, setSending] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const scrollRef = useRef(null);
  const lastBotRef = useRef(null);
  const inputRef = useRef(null);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Bot "types", then posts each line (text or { text, links }), then shows `nextStep`. */
  const botSay = useCallback((lines, nextStep) => {
    setStep(null);
    setTyping(true);
    lines.forEach((line, i) => {
      later(() => {
        setMessages((m) => [...m, { id: ++uid, from: 'bot', time: now(), ...(typeof line === 'string' ? { text: line } : line) }]);
        if (i === lines.length - 1) { setTyping(false); setStep(nextStep); }
      }, TYPING_MS * (i + 1));
    });
  }, []);

  const userSay = (text) => setMessages((m) => [...m, { id: ++uid, from: 'user', text, time: now() }]);

  /** New conversation. From a room card it goes straight to booking that room. */
  const start = useCallback((unitId) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const room = roomById(unitId);
    setMessages([]);
    setData({ ...EMPTY_BOOKING, rooms: room ? [room.id] : [] });
    setEditing(false);
    setInput('');
    setError('');
    const hello = `Hi there! 👋 Welcome to ${property.fullName}, ${property.locality}.`;
    if (room) botSay([hello, `Let's book the ${room.name}. ${ASK.name()}`], 'name');
    else botSay([hello, 'How can I help you today?'], 'menu');
  }, [botSay]);

  // Open from anywhere (e.g. room cards), optionally with a room preselected
  useEffect(() => {
    const onOpen = (e) => { setOpen(true); setTeaser(false); setOpenRequest({ unitId: e.detail?.unitId }); };
    window.addEventListener('open-booking-assistant', onOpen);
    return () => window.removeEventListener('open-booking-assistant', onOpen);
  }, []);

  // A chat already in progress is kept; a room card only adds its room to it
  useEffect(() => {
    if (!openRequest) return;
    setOpenRequest(null);
    const { unitId } = openRequest;
    if ((!messages.length && !typing) || (unitId && (step === 'menu' || step === 'done'))) start(unitId);
    else if (unitId) setData((d) => ({ ...d, rooms: d.rooms.includes(unitId) ? d.rooms : [...d.rooms, unitId] }));
  }, [openRequest, messages.length, typing, step, start]);

  // Gentle one-time teaser bubble
  useEffect(() => {
    if (sessionStorage.getItem('pg-assistant-teased')) return;
    const t = setTimeout(() => { setTeaser(true); sessionStorage.setItem('pg-assistant-teased', '1'); }, 9000);
    return () => clearTimeout(t);
  }, []);

  // Keep the newest message in view, without pushing the question off the top of a tall step
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const bottom = el.scrollHeight - el.clientHeight;
    const question = step && lastBotRef.current ? lastBotRef.current.offsetTop - 12 : bottom;
    el.scrollTo({ top: Math.min(bottom, question), behavior: 'smooth' });
  }, [messages, typing, step, open]);

  // Typing steps: put the cursor in the box
  useEffect(() => { if (open && (step === 'name' || step === 'phone')) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50); }, [step, open]);

  // Typing warnings fade after 3 seconds
  useEffect(() => {
    if (!TRANSIENT_WARNINGS.has(error)) return undefined;
    const t = setTimeout(() => setError((cur) => (TRANSIENT_WARNINGS.has(cur) ? '' : cur)), 3000);
    return () => clearTimeout(t);
  }, [error]);

  useKeyboard(useMemo(() => ({ Escape: () => setOpen(false) }), []), open);

  /* ── Moving through the conversation ── */
  const set = (patch) => { setData((d) => ({ ...d, ...patch })); setError(''); };

  /** Save the answer, show it as the guest's message and ask the next question. */
  const answer = (text, patch = {}) => {
    const d = { ...data, ...patch };
    setData(d);
    setInput('');
    setError('');
    userSay(text);
    // When changing one answer, return to the summary (guests → ages and check-in → check-out belong together)
    const paired = (step === 'guests' && d.kids > 0) || step === 'checkin';
    const next = editing && !paired ? 'summary' : FLOW.slice(FLOW.indexOf(step) + 1).find((s) => applies(s, d));
    if (next === 'summary') setEditing(false);
    botSay([ASK[next](d)], next);
  };

  const book = () => { userSay('Book a stay'); setInput(''); botSay([`Great, let's plan your stay! ${ASK.name()}`], 'name'); };

  const edit = (target) => {
    setEditing(true);
    userSay(`Change ${{ name: 'name', phone: 'number', plan: 'package', room: 'rooms', guests: 'guests', checkin: 'dates', meals: 'meals', campfire: 'campfire', requests: 'requests' }[target]}`);
    if (target === 'name') setInput(data.name);
    if (target === 'phone') setInput(data.phone);
    botSay([target === 'phone' ? 'Please type the correct WhatsApp number.' : ASK[target](data)], target);
  };

  /** Answer a question, then carry on with the same step. */
  const ask = (question, reply) => {
    userSay(question);
    setInput('');
    setError('');
    botSay([reply], step);
  };

  const submitText = (e) => {
    e?.preventDefault();
    const v = input.trim();
    if (!step || !v) return undefined;
    if (step === 'name') {
      if (!isValidName(v)) return setError('Please enter your name.');
      return answer(v, { name: v });
    }
    if (step === 'phone') {
      const problem = localNumberError(v, countryByIso(data.country));
      return problem ? setError(problem) : answer(fullPhone({ ...data, phone: v }), { phone: v });
    }
    if (step === 'requests' && !v.endsWith('?')) {
      set({ requests: data.requests.includes(v) ? data.requests : [...data.requests, v] });
      return setInput('');
    }
    if (step === 'menu' && /\b(book|booking|reserve|reservation)\b/i.test(v)) return book();
    return ask(v, answerQuestion(v));
  };

  const nights = nightsBetween(data.checkIn, data.checkOut);
  const quote = calcQuote({ ...data, nights });
  const wa = whatsappUrl();
  const priced = data.rooms.length > 0 && data.rooms.every((id) => roomById(id)?.price != null);
  const overBeds = step === 'guests' && data.adults + data.kids > bedsIn(data.rooms);
  const ownCount = ownRequests(data.requests).length;

  // A note or tile just appeared above the Continue button: keep the button in view
  useEffect(() => {
    if (overBeds || ownCount) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [overBeds, ownCount]);

  // "Send on WhatsApp" → terms popup (if any) → send
  const send = async () => {
    setTermsOpen(false);
    if (sending) return;
    const booking = toBooking(data, 'assistant');
    const url = whatsappUrl(buildBookingMessage(booking));
    setSending(true);
    const res = await submitBooking({ url, booking });
    setSending(false);
    userSay('Send on WhatsApp');
    if (!res.ok) {
      set({ checkIn: '', checkOut: '' });
      setEditing(true);
      return botSay([`Sorry! ${res.taken} has just been taken. 😔 Please choose other dates.`], 'checkin');
    }
    botSay([
      !url ? 'WhatsApp is not available right now. Please call us to complete your booking.'
        : res.saved ? "We've received your enquiry and are holding your dates ✅ Opening WhatsApp… just tap send there and we'll confirm your stay shortly. Thank you! 🙏"
        : "Opening WhatsApp… just tap send there and we'll confirm availability shortly. Thank you! 🙏",
    ], 'done');
  };

  const lastBotId = messages.findLast?.((m) => m.from === 'bot')?.id;
  const progress = step === 'menu' || !messages.length ? 0 : step === 'done' ? 1 : step ? FLOW.indexOf(step) / (FLOW.length - 1) : null;
  const shownProgress = useRef(0);
  if (progress !== null) shownProgress.current = progress;

  return (
    <>
      {/* Teaser bubble */}
      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="fixed right-20 bottom-5 z-40 flex max-w-[240px] items-start gap-2 rounded-2xl rounded-br-sm bg-white p-3 pr-2 text-sm text-charcoal shadow-xl ring-1 ring-black/5 sm:right-24 sm:bottom-7"
          >
            <button onClick={() => openAssistant()} className="text-left">
              <span className="font-semibold">Planning a trip?</span> Ask our WhatsApp assistant about rooms, food or booking.
            </button>
            <button onClick={() => setTeaser(false)} aria-label="Dismiss" className="rounded-full p-0.5 text-charcoal/40 hover:text-charcoal"><X className="h-4 w-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Booking assistant"
            className="fixed inset-0 z-[75] flex flex-col overflow-hidden bg-ivory shadow-2xl sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(720px,calc(100svh-3rem))] sm:w-[420px] sm:rounded-3xl sm:ring-1 sm:ring-black/10"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.45, ease }}
            style={{ transformOrigin: 'bottom right' }}
          >
            {/* Header */}
            <header className="relative flex items-center gap-3 bg-forest-800 px-4 py-3 text-white">
              <Logo size={40} alt="" className="bg-white" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{property.fullName}</p>
                <p className="flex items-center gap-1.5 text-xs text-white/75">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />{typing ? 'typing…' : 'WhatsApp assistant'}
                </p>
              </div>
              <button type="button" onClick={() => start()} aria-label="Start over" title="Start over" className="rounded-full p-2.5 hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left bg-emerald-400 transition-transform duration-500" style={{ transform: `scaleX(${shownProgress.current})` }} />
            </header>

            {/* Conversation */}
            <div ref={scrollRef} className="relative flex-1 space-y-2.5 overflow-y-auto px-3.5 py-4" aria-live="polite">
              <p className="mx-auto mb-3 w-fit rounded-full bg-forest-100/70 px-3 py-1.5 text-center text-[11px] text-forest-800">
                Your details are only sent when you tap “Send on WhatsApp”.{firebaseConfig ? ' We then hold your dates until we confirm.' : ''}
              </p>

              {messages.map((m) => <Bubble key={m.id} msg={m} innerRef={m.id === lastBotId ? lastBotRef : undefined} />)}
              {typing && <Typing />}

              {/* Widget for the current step */}
              {step && !typing && (
                <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-2.5">
                  {step === 'menu' && (
                    <>
                      <button type="button" onClick={book} className="flex w-full items-center gap-3 rounded-2xl bg-forest-800 px-4 py-3.5 text-left text-[15px] font-semibold text-white transition hover:bg-forest-700">
                        <CalendarCheck className="h-5 w-5" /> Book a stay <ArrowRight className="ml-auto h-4 w-4" />
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                        {menuTopics.map((t) => {
                          const Icon = MENU_ICONS[t.icon];
                          return (
                            <button key={t.id} type="button" onClick={() => ask(t.label, answerTopic(t.id))}
                              className="flex items-center gap-2.5 rounded-2xl border border-forest-900/15 bg-white px-3.5 py-3 text-left text-sm font-medium text-forest-900 transition hover:border-forest-800">
                              <Icon className="h-4 w-4 shrink-0 text-forest-600" strokeWidth={1.75} /> {t.label}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {step === 'plan' && (
                    <Pills>{PLANS.map((p) => <Pill key={p.id} onClick={() => answer(p.label, { plan: p.id })}>{p.label}</Pill>)}</Pills>
                  )}

                  {step === 'room' && (
                    <>
                      <RoomTicks data={data} setData={setData} />
                      <Pills>
                        <Pill main disabled={!data.rooms.length} onClick={() => {
                          const ids = bookableRooms.map((r) => r.id).filter((id) => data.rooms.includes(id));
                          answer(describeRooms(ids), { rooms: ids });
                        }}>Continue{data.rooms.length > 1 ? ` with ${data.rooms.length} rooms` : ''}</Pill>
                      </Pills>
                    </>
                  )}

                  {step === 'guests' && (
                    <>
                      <GuestSteppers data={data} set={set} onAddRoom={() => { userSay('Add another room'); botSay([ASK.room()], 'room'); }} />
                      <Pills><Pill main onClick={() => answer(data.kids ? `${data.adults} adult${data.adults > 1 ? 's' : ''}, ${data.kids} kid${data.kids > 1 ? 's' : ''}` : describeGuests(data.adults))}>Continue</Pill></Pills>
                    </>
                  )}

                  {step === 'ages' && (
                    <>
                      <AgeFields data={data} set={set} />
                      <Pills><Pill main disabled={data.childAges.includes(null)} onClick={() => answer(describeGuests(data.adults, data.childAges))}>Continue</Pill></Pills>
                    </>
                  )}

                  {(step === 'checkin' || step === 'checkout') && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <DateBox label="Check-in" value={data.checkIn} active={step === 'checkin'}
                          onClick={step === 'checkout' ? () => { userSay('Change check-in date'); botSay([ASK.checkin()], 'checkin'); } : undefined} />
                        <DateBox label="Check-out" value={step === 'checkout' ? data.checkOut : ''} active={step === 'checkout'} />
                      </div>
                      <AvailabilityCalendar mode={step} rooms={data.rooms} checkIn={data.checkIn} checkOut={step === 'checkout' ? data.checkOut : ''}
                        onChange={({ checkIn, checkOut }) => (step === 'checkin'
                          ? answer(`Check-in: ${fmtDay(checkIn)}`, { checkIn, checkOut: '' })
                          : answer(`Check-out: ${fmtDay(checkOut)} (${nightsText(nightsBetween(checkIn, checkOut))})`, { checkOut }))} />
                    </>
                  )}

                  {step === 'meals' && (
                    <>
                      <MealTicks data={data} setData={setData} />
                      <Pills>
                        <Pill main disabled={!data.meals.length} onClick={() => answer(describeMeals(data.meals))}>Continue</Pill>
                        <Pill onClick={() => answer('No meals', { meals: [] })}>No meals</Pill>
                      </Pills>
                      <p className="px-1 text-xs text-charcoal/60">{MEALS_NOTE}</p>
                    </>
                  )}

                  {step === 'campfire' && (
                    <Pills>
                      <Pill main onClick={() => answer('Yes, add a campfire', { campfire: true })}>Yes, add a campfire</Pill>
                      <Pill onClick={() => answer('No, thanks', { campfire: false })}>No, thanks</Pill>
                    </Pills>
                  )}

                  {step === 'requests' && (
                    <>
                      <RequestTicks data={data} setData={setData} />
                      <Pills>
                        <Pill main disabled={!data.requests.length} onClick={() => answer(data.requests.join(', '))}>Continue</Pill>
                        <Pill onClick={() => answer('No special requests', { requests: [] })}>No special requests</Pill>
                      </Pills>
                      <p className="px-1 text-xs text-charcoal/60">{REQUESTS_NOTE}</p>
                    </>
                  )}

                  {step === 'summary' && (
                    <div className="overflow-hidden rounded-2xl border border-forest-900/15 bg-white">
                      <dl className="divide-y divide-forest-900/5 px-4 py-1 text-[13px]">
                        <Row k="Name" v={data.name} onEdit={() => edit('name')} />
                        <Row k="WhatsApp" v={fullPhone(data)} onEdit={() => edit('phone')} />
                        {PLANS.length > 1 && <Row k="Package" v={PLANS.find((p) => p.id === data.plan)?.label} onEdit={() => edit('plan')} />}
                        <Row k="Rooms" v={describeRooms(data.rooms)} onEdit={() => edit('room')} />
                        <Row k="Guests" v={describeGuests(data.adults, data.childAges)} onEdit={() => edit('guests')} />
                        <Row k="Dates" v={`${fmtDay(data.checkIn)} → ${fmtDate(data.checkOut)} (${nightsText(nights)})`} onEdit={() => edit('checkin')} />
                        {meals.length > 0 && <Row k="Meals" v={describeMeals(data.meals) || 'None'} onEdit={() => edit('meals')} />}
                        {addOns.campfire && <Row k="Campfire" v={data.campfire ? 'Yes' : 'No'} onEdit={() => edit('campfire')} />}
                        <Row k="Requests" v={data.requests.join(', ') || 'None'} onEdit={() => edit('requests')} />
                      </dl>
                      <div className="border-t border-forest-900/10 px-4 py-3 text-[13px]">
                        {quote.lines.map((l) => (
                          <div key={l.label} className="flex justify-between gap-3 py-0.5">
                            <span className="text-charcoal/70">{l.label} <span className="block text-[11px] text-charcoal/55">{l.detail}</span></span>
                            <span className="font-medium tabular-nums">{inr(l.amount)}</span>
                          </div>
                        ))}
                        {quote.total > 0 && (
                          <p className="mt-2 flex justify-between border-t border-dashed border-black/10 pt-2 text-[15px] font-bold text-forest-800">
                            <span>Estimated total</span><span className="tabular-nums">{inr(quote.total)}</span>
                          </p>
                        )}
                        <p className="text-xs text-charcoal/60">
                          {priced ? "We'll confirm the final price on WhatsApp." : "We'll reply on WhatsApp with the price for your rooms and dates."}
                          {chargedKids(data.childAges) > 0 && !chargePerNight && ` An extra charge applies for ${chargedKids(data.childAges)} child${chargedKids(data.childAges) > 1 ? 'ren' : ''} above ${chargeAboveAge} years.`}
                        </p>
                      </div>
                      <div className="p-3 pt-0">
                        <button type="button" onClick={() => (hasTerms ? setTermsOpen(true) : send())} disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a4c] py-3 text-sm font-semibold text-white hover:bg-[#17703d] disabled:opacity-70">
                          {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <WhatsAppIcon className="h-5 w-5" />} {sending ? 'Sending…' : 'Send on WhatsApp'}
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 'done' && (
                    <Pills>
                      <Pill main onClick={() => start()}>Back to main menu</Pill>
                      {telUrl() && <Pill onClick={() => { window.location.href = telUrl(); }}>Call us instead</Pill>}
                    </Pills>
                  )}
                </motion.div>
              )}
            </div>

            {/* Input bar */}
            <form onSubmit={submitText} className="border-t border-forest-900/10 bg-white px-3 py-2.5">
              {error && <p role="alert" className="mb-1.5 flex items-center gap-1 px-2 text-xs text-red-700"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}</p>}
              <div className="flex items-center gap-2">
                <div className={`flex min-w-0 flex-1 items-center rounded-full border bg-ivory transition focus-within:border-forest-800 ${step === 'name' || step === 'phone' ? 'border-forest-600' : 'border-forest-900/15'}`}>
                  {step === 'phone' && (
                    <CountrySelect iso={data.country} number={input} onChange={(country, number) => { set({ country }); setInput(number); inputRef.current?.focus(); }} />
                  )}
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (step === 'name') { setInput(cleanName(raw)); setError(nameHasInvalid(raw) ? NAME_ERROR : ''); }
                      else { setInput(step === 'phone' ? cleanLocalNumber(raw, countryByIso(data.country)) : raw); setError(''); }
                    }}
                    disabled={!step}
                    type={step === 'phone' ? 'tel' : 'text'}
                    inputMode={step === 'phone' ? 'numeric' : 'text'}
                    enterKeyHint={step === 'name' || step === 'phone' ? 'next' : 'send'}
                    maxLength={step === 'name' ? 60 : step === 'phone' ? undefined : 200}
                    autoComplete={step === 'phone' ? 'tel-national' : step === 'name' ? 'name' : 'off'}
                    placeholder={PLACEHOLDER[step] ?? (typing ? 'Assistant is typing…' : 'Choose above, or ask a question…')}
                    aria-label={{ name: 'Your name', phone: 'WhatsApp number', requests: 'Your own request' }[step] ?? 'Message'}
                    className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-base outline-none placeholder:text-charcoal/50 sm:text-sm"
                  />
                </div>
                <button type="submit" disabled={!step || !input.trim()} aria-label="Send"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-800 text-white transition disabled:opacity-40">
                  <SendHorizontal className="h-4 w-4" />
                </button>
              </div>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-charcoal/60 hover:text-forest-800">
                  <WhatsAppIcon className="h-3 w-3" /> Prefer to chat directly? Open WhatsApp
                </a>
              )}
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} onAccept={send} />
    </>
  );
}

function Bubble({ msg, innerRef }) {
  const bot = msg.from === 'bot';
  return (
    <motion.div
      ref={innerRef}
      initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25 }}
      className={`flex ${bot ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`max-w-[88%] rounded-3xl px-4 py-3 text-[15px] leading-relaxed text-charcoal ${bot ? 'rounded-bl-md border border-forest-900/10 bg-white shadow-sm' : 'rounded-br-md bg-forest-100'}`}>
        <span className="break-words whitespace-pre-line">{msg.text}</span>
        {msg.links?.map((l) => {
          const Icon = LINK_ICONS[l.icon];
          return (
            <a key={l.label} href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="mt-2 flex items-center gap-2 font-semibold text-forest-700 underline underline-offset-4 hover:text-forest-900">
              <Icon className="h-4 w-4 shrink-0" /> {l.label}
            </a>
          );
        })}
        <span className="float-right mt-2 ml-3 flex items-center gap-1 text-[10px] text-charcoal/55">
          {msg.time}
          {!bot && <CheckCheck className="h-3.5 w-3.5 text-[#2a8fc4]" />}
        </span>
      </div>
    </motion.div>
  );
}

function Typing() {
  return (
    <div className="flex justify-start">
      <div className="flex gap-1 rounded-xl rounded-tl-sm bg-white px-4 py-3 shadow-sm" aria-label="Assistant is typing">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-2 w-2 rounded-full bg-charcoal/35"
            animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
        ))}
      </div>
    </div>
  );
}

function Row({ k, v, onEdit }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <dt className="w-18 shrink-0 text-charcoal/60">{k}</dt>
      <dd className="min-w-0 flex-1 font-medium break-words text-charcoal">{v}</dd>
      <dd><button type="button" onClick={onEdit} aria-label={`Change ${k.toLowerCase()}`} className="rounded-full p-2 text-forest-700 hover:bg-forest-50"><Pencil className="h-3.5 w-3.5" /></button></dd>
    </div>
  );
}
