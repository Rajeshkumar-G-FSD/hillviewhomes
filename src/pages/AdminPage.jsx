import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, Ban, BedDouble, CalendarCheck, CalendarClock, CalendarOff, Check, ChevronLeft, ChevronRight, Clock, Copy, Eye, EyeOff, Flame,
  Footprints, Globe, LoaderCircle as Loader2, LockKeyhole, LogIn, LogOut, MessageSquareText, Phone, Search, ShieldAlert, UserRound, Users, Utensils, X,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import { addOns, bookableRooms, kidsPolicy, property } from '../data/siteConfig.js';
import { chargedKids, describeGuests, describeMeals, describeRooms, fmtDate, fmtDay, inr, nightsBetween, nightsText, roomById } from '../data/booking.js';
import { addDaysISO, fromISO, monthOf, nightsOf, todayISO, upcomingDays } from '../lib/dates.js';
import {
  CANCEL_REASONS, blockDates, cancelBooking, confirmBooking, isAdmin, login, logout, onUser, unblockDates, usernameOf, watchBlocks, watchBookings,
} from '../lib/admin.js';

const BASE = import.meta.env.BASE_URL;
const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const STATUS = {
  pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-50 text-red-700' },
};

/** /admin — owner's bookings panel, opened from the admin icon. Hidden from search engines. */
export default function AdminPage() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    document.title = `Admin | ${property.fullName}`;
    const meta = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' });
    document.head.appendChild(meta);
    const off = onUser(async (u) => {
      setUser(u);
      setAdmin(u ? await isAdmin(u.uid) : null);
    });
    return () => { off(); meta.remove(); };
  }, []);

  if (user === undefined || (user && admin === null)) return <Centered><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></Centered>;
  if (!user) return <LoginScreen />;
  if (!admin) return <NoAccess user={user} />;
  return <Dashboard user={user} />;
}

/* ─────────────────────────── Login ─────────────────────────── */

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Wrong username or password.',
  'auth/wrong-password': 'Wrong username or password.',
  'auth/user-not-found': 'Wrong username or password.',
  'auth/invalid-email': 'Please enter a valid username.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Please check your network.',
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase yet.',
  'auth/configuration-not-found': 'Email/password sign-in is not enabled in Firebase yet.',
};

function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg('');
    try { await login(username, password); } catch (err) { setMsg(AUTH_ERRORS[err.code] ?? `Sign-in failed (${err.code ?? err.message}).`); }
    setBusy(false);
  };
  const field = 'w-full rounded-full border border-forest-900/15 bg-white py-3 pl-11 text-base outline-none focus:border-forest-800';
  const icon = 'pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-forest-600';

  return (
    <div className="flex min-h-svh items-center justify-center bg-forest-950 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[1.75rem] bg-ivory p-8 shadow-2xl">
        <Logo size={72} alt="" className="mx-auto" />
        <h1 className="mt-4 text-center font-display text-3xl text-forest-900">Admin login</h1>
        <p className="mt-1 text-center text-sm text-charcoal/60">{property.name} bookings</p>
        <label htmlFor="username" className="label mt-7">Username</label>
        <div className="relative"><UserRound className={icon} />
          <input id="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={(e) => setUsername(e.target.value)} className={`${field} pr-4`} /></div>
        <label htmlFor="password" className="label mt-4">Password</label>
        <div className="relative"><LockKeyhole className={icon} />
          <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} pr-12`} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2 text-charcoal/50 hover:text-charcoal">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
        {msg && <p role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {msg}</p>}
        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full py-3 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Sign in
        </button>
        <a href={BASE} className="mt-5 block text-center text-sm text-charcoal/60 hover:text-charcoal">Back to website</a>
      </form>
    </div>
  );
}

function NoAccess({ user }) {
  const [copied, setCopied] = useState(false);
  return (
    <Centered>
      <div className="max-w-md rounded-[1.75rem] bg-white p-8 text-center shadow-xl">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="mt-4 font-display text-2xl text-forest-900">No admin access yet</h1>
        <p className="mt-2 text-sm text-charcoal/65">
          You're signed in as <b>{usernameOf(user)}</b>, but this account isn't an admin yet. In the Firebase console, publish the
          security rules, then add a document to the <b>admins</b> collection whose ID is this user ID:
        </p>
        <button onClick={() => { navigator.clipboard?.writeText(user.uid); setCopied(true); }}
          className="mx-auto mt-4 flex items-center gap-2 rounded-lg bg-forest-50 px-3 py-2 font-mono text-xs text-forest-900 hover:bg-forest-100">
          {user.uid} {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
        <p className="mt-3 text-xs text-charcoal/50">Then reload this page.</p>
        <button onClick={logout} className="btn-outline mt-6"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
    </Centered>
  );
}

const Centered = ({ children }) => <div className="flex min-h-svh items-center justify-center bg-ivory p-4">{children}</div>;

/* ─────────────────────────── Dashboard ─────────────────────────── */

/** Status filters. Everything is from today on; the day after check-out a booking moves to "Past". */
const TABS = [
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock, test: (b, t) => b.status !== 'cancelled' && b.checkOut >= t },
  { id: 'pending', label: 'Pending', icon: Clock, test: (b, t) => b.status === 'pending' && b.checkOut >= t },
  { id: 'confirmed', label: 'Confirmed', icon: CalendarCheck, test: (b, t) => b.status === 'confirmed' && b.checkOut >= t },
  { id: 'blocked', label: 'Blocked dates', icon: CalendarOff },
  { id: 'past', label: 'Past', test: (b, t) => b.status !== 'cancelled' && b.checkOut < t },
  { id: 'cancelled', label: 'Cancelled', test: (b, t) => b.status === 'cancelled' && b.checkOut >= t },
  { id: 'all', label: 'All', test: (b, t) => b.checkOut >= t },
];
const TILE = { upcoming: 'bg-forest-100 text-forest-800', pending: 'bg-amber-100 text-amber-800', confirmed: 'bg-emerald-100 text-emerald-800', blocked: 'bg-slate-200 text-slate-700' };
const writeError = (e) => (e.code === 'permission-denied'
  ? 'Not allowed by the Firebase rules. Publish the latest firestore.rules (Firestore → Rules) and try again.'
  : `Could not update (${e.code ?? e.message}).`);

/** [{ roomId, date }] → consecutive runs: [{ roomId, from, to, nights: [{ roomId, date }] }], earliest first */
function groupBlocks(blocks) {
  const runs = [];
  for (const b of [...blocks].sort((x, y) => x.roomId.localeCompare(y.roomId) || x.date.localeCompare(y.date))) {
    const last = runs.at(-1);
    if (last?.roomId === b.roomId && addDaysISO(last.to, 1) === b.date) { last.to = b.date; last.nights.push(b); }
    else runs.push({ roomId: b.roomId, from: b.date, to: b.date, nights: [b] });
  }
  return runs.sort((x, y) => x.from.localeCompare(y.from));
}

function Dashboard({ user }) {
  const [bookings, setBookings] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [error, setError] = useState('');
  const [date, setDate] = useState(''); // '' = all dates
  const [tab, setTab] = useState('upcoming');
  const [room, setRoom] = useState('');
  const [source, setSource] = useState('');
  const [search, setSearch] = useState('');
  const [blocking, setBlocking] = useState(null); // open block form: { rooms, from, to }

  useEffect(() => {
    const fail = (err) => setError(err.code === 'permission-denied'
      ? 'Permission denied: publish the latest firestore.rules in the Firebase console.'
      : `Could not load bookings (${err.code ?? err.message}).`);
    const offs = [watchBookings((list) => { setBookings(list); setError(''); }, fail), watchBlocks(setBlocks, fail)];
    return () => offs.forEach((off) => off());
  }, []);

  // date → { roomId: booking | 'blocked' }
  const byDate = useMemo(() => {
    const m = new Map();
    const put = (d, roomId, v) => m.set(d, { ...m.get(d), [roomId]: v });
    for (const b of bookings ?? []) if (b.status !== 'cancelled') for (const d of nightsOf(b.checkIn, b.checkOut)) b.rooms.forEach((r) => put(d, r, b));
    for (const b of blocks) put(b.date, b.roomId, 'blocked');
    return m;
  }, [bookings, blocks]);

  const today = todayISO();
  const q = search.trim().toLowerCase();
  // Room, source, date and search filters apply to every tab
  const filtered = (bookings ?? []).filter((b) => (!room || b.rooms.includes(room)) && (!source || b.source === source)
    && (!date || (b.checkIn <= date && b.checkOut >= date))
    && (!q || `${b.name} ${b.phone} ${b.phone.replace(/\D/g, '')} ${describeRooms(b.rooms)}`.toLowerCase().includes(q)));
  const runs = groupBlocks(blocks.filter((b) => (!room || b.roomId === room) && (date ? b.date === date : b.date >= today)));
  // With a date chosen, status tabs look at that date instead of today
  const inTab = (t) => filtered.filter((b) => t.test(b, date || today));
  const count = Object.fromEntries(TABS.map((t) => [t.id, t.test ? inTab(t).length : runs.length]));
  const listed = tab === 'blocked' ? [] : inTab(TABS.find((t) => t.id === tab))
    .sort((a, b) => (tab === 'past' ? b.checkIn.localeCompare(a.checkIn) : a.checkIn.localeCompare(b.checkIn)));
  const anyFilter = date || room || source || q;
  const select = 'min-w-0 rounded-full border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none focus:border-forest-800';

  return (
    <div className="min-h-svh bg-ivory">
      <header className="sticky top-0 z-30 bg-forest-950 text-white shadow-lg">
        <div className="container-x flex items-center gap-3 py-3">
          <Logo size={40} alt="" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl leading-none">{property.name} bookings</p>
            <p className="mt-1.5 flex items-center gap-1 truncate text-xs text-white/70"><UserRound className="h-3 w-3" /> {usernameOf(user)}</p>
          </div>
          <a href={BASE} aria-label="View website" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-white/80 hover:bg-white/10"><Globe className="h-4 w-4" /> <span className="hidden sm:inline">View website</span></a>
          <button onClick={logout} aria-label="Sign out" className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10">
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="container-x py-6 sm:py-8">
        {error && <p role="alert" className="mb-6 flex items-center gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" /> {error}</p>}
        {!bookings && !error && <p className="flex items-center gap-2 text-charcoal/60"><Loader2 className="h-4 w-4 animate-spin" /> Loading bookings…</p>}

        {bookings && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
            <div className="contents lg:block lg:space-y-6">
              <OccupancyCalendar byDate={byDate} selected={date} onSelect={(d) => setDate(d === date ? '' : d)} />
              <DayRooms date={date || today} byDate={byDate} onBlock={(roomId) => setBlocking({ rooms: [roomId], from: date || today, to: date || today })} />
            </div>

            <section className="order-first min-w-0 lg:order-none">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
                {TABS.slice(0, 4).map((t) => (
                  <button key={t.id} onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
                    className={`flex items-center gap-3 rounded-2xl border bg-white p-3.5 text-left transition sm:p-4 ${tab === t.id ? 'border-forest-800 ring-1 ring-forest-800' : 'border-forest-900/10 hover:border-forest-800'}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TILE[t.id]}`}><t.icon className="h-4.5 w-4.5" /></span>
                    <span><span className="block text-2xl leading-none font-semibold text-forest-900 tabular-nums">{count[t.id]}</span><span className="mt-1 block text-xs text-charcoal/65">{t.label}</span></span>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                <label className="relative col-span-2 min-w-0 sm:flex-1">
                  <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or number…" aria-label="Search bookings" className={`${select} w-full pl-10`} />
                </label>
                <select value={room} onChange={(e) => setRoom(e.target.value)} aria-label="Filter by room" className={select}>
                  <option value="">All rooms</option>
                  {bookableRooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <select value={source} onChange={(e) => setSource(e.target.value)} aria-label="Filter by source" className={select}>
                  <option value="">Chat and form</option>
                  <option value="assistant">WhatsApp assistant</option>
                  <option value="form">Website form</option>
                </select>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {TABS.slice(4).map((t) => (
                  <button key={t.id} onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${tab === t.id ? 'bg-forest-800 text-white' : 'bg-white text-charcoal/75 ring-1 ring-black/10 hover:ring-forest-600'}`}>
                    {t.label} <span className="tabular-nums opacity-70">{count[t.id]}</span>
                  </button>
                ))}
                <button onClick={() => setBlocking({ rooms: room ? [room] : [], from: date || today, to: date || today })}
                  className="ml-auto flex items-center gap-1.5 rounded-full border border-forest-900/20 bg-white px-4 py-2 text-sm font-semibold text-forest-900 hover:border-forest-800"><Ban className="h-4 w-4" /> Block dates</button>
              </div>

              {blocking && <BlockForm key={JSON.stringify(blocking)} initial={blocking} onClose={() => setBlocking(null)} onDone={() => setTab('blocked')} />}

              <div className="mt-6 mb-3 flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold text-forest-900">{TABS.find((t) => t.id === tab).label}{date && ` on ${fmtDay(date)}`}</h1>
                {anyFilter && <button onClick={() => { setDate(''); setRoom(''); setSource(''); setSearch(''); }} className="flex items-center gap-1 rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-900 hover:bg-forest-200"><X className="h-3 w-3" /> Clear filters</button>}
              </div>

              {tab === 'blocked'
                ? <div className="space-y-2">{runs.map((r) => <BlockRow key={`${r.roomId}${r.from}`} run={r} />)}{!runs.length && <Empty>No blocked dates. Use “Block dates” to close a room on the website and in the WhatsApp assistant.</Empty>}</div>
                : <div className="grid items-start gap-4 2xl:grid-cols-2">{listed.map((b) => <BookingCard key={b.id} b={b} />)}{!listed.length && <Empty>No bookings here{anyFilter ? ' with these filters' : ''}.</Empty>}</div>}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

const Empty = ({ children }) => <p className="rounded-2xl border border-dashed border-forest-900/20 p-8 text-center text-sm text-charcoal/65">{children}</p>;

/* Month calendar: how full each night is. Tap a date to filter by it. */
function OccupancyCalendar({ byDate, selected, onSelect }) {
  const today = todayISO();
  const [month, setMonth] = useState(() => monthOf(today));
  const total = bookableRooms.length;
  const days = useMemo(() => upcomingDays(month), [month]);
  const shift = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <div className="rounded-3xl border border-forest-900/10 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => shift(-1)} disabled={month <= monthOf(today)} aria-label="Previous month" className="rounded-full p-2 hover:bg-forest-50 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
        <p className="text-sm font-semibold">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
        <button onClick={() => shift(1)} aria-label="Next month" className="rounded-full p-2 hover:bg-forest-50"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK.map((w) => <span key={w} className="pb-1 text-[11px] font-semibold text-charcoal/60">{w}</span>)}
        {days.map((iso, i) => {
          if (!iso) return <span key={`x${i}`} />;
          const taken = Object.values(byDate.get(iso) ?? {});
          const blocked = taken.filter((v) => v === 'blocked').length;
          const pending = taken.filter((v) => v.status === 'pending').length;
          const confirmed = taken.length - blocked - pending;
          const isSel = iso === selected;
          return (
            <button key={iso} onClick={() => onSelect(iso)} aria-pressed={isSel}
              aria-label={`${fromISO(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}: ${confirmed} confirmed, ${pending} pending, ${blocked} blocked, ${total - taken.length} free`}
              className={`flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-sm font-medium transition ${
                isSel ? 'bg-forest-800 text-white' : taken.length >= total ? 'bg-red-50 text-red-800 hover:bg-red-100' : 'hover:bg-forest-50'} ${iso === today && !isSel ? 'ring-1 ring-forest-700' : ''}`}>
              {fromISO(iso).getDate()}
              <span className="flex h-1.5 gap-0.5">
                {confirmed > 0 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                {pending > 0 && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
                {blocked > 0 && <span className={`h-1.5 w-1.5 rounded-full ${isSel ? 'bg-white' : 'bg-slate-500'}`} />}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal/65">
        {[['bg-emerald-500', 'Confirmed'], ['bg-amber-500', 'Pending'], ['bg-slate-500', 'Blocked'], ['bg-red-200', 'No rooms left']].map(([c, l]) => (
          <span key={l} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${c}`} /> {l}</span>
        ))}
      </div>
    </div>
  );
}

/* Every room on one night: guest, blocked or free */
function DayRooms({ date, byDate, onBlock }) {
  const [err, setErr] = useState('');
  const day = byDate.get(date) ?? {};
  const small = 'shrink-0 rounded-full border border-forest-900/20 px-3 py-1.5 text-xs font-semibold text-forest-900 hover:border-forest-800';
  return (
    <div className="rounded-3xl border border-forest-900/10 bg-white p-4 sm:p-5">
      <h2 className="font-semibold text-forest-900">{date === todayISO() ? 'Tonight' : `Night of ${fmtDay(date)}`}</h2>
      <p className="mt-0.5 text-sm text-charcoal/65">{bookableRooms.length - Object.keys(day).length} of {bookableRooms.length} rooms free</p>
      <ul className="mt-3 divide-y divide-forest-900/10">
        {bookableRooms.map((r) => {
          const v = day[r.id];
          return (
            <li key={r.id} className="flex items-center gap-3 py-2.5">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${!v ? 'bg-white ring-1 ring-forest-600' : v === 'blocked' ? 'bg-slate-500' : v.status === 'confirmed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-medium text-charcoal">{r.name}</span>
                <span className="block truncate text-xs text-charcoal/65">{!v ? 'Free' : v === 'blocked' ? 'Blocked by you' : `${v.name} · ${STATUS[v.status]?.label}`}</span>
              </span>
              {!v && date >= todayISO() && <button className={small} onClick={() => onBlock(r.id)} aria-label={`Block ${r.name}`}>Block</button>}
              {v === 'blocked' && <button className={small} aria-label={`Unblock ${r.name}`} onClick={() => unblockDates([{ roomId: r.id, date }]).catch((e) => setErr(writeError(e)))}>Unblock</button>}
            </li>
          );
        })}
      </ul>
      {err && <p role="alert" className="mt-2 text-xs text-red-700">{err}</p>}
    </div>
  );
}

/* Close rooms on chosen nights */
function BlockForm({ initial, onClose, onDone }) {
  const [rooms, setRooms] = useState(initial.rooms);
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const nights = to >= from ? nightsOf(from, addDaysISO(to, 1)).length : 0;
  const input = 'mt-1 block w-full min-w-0 rounded-full border border-forest-900/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-forest-800';

  const submit = async (e) => {
    e.preventDefault();
    if (!rooms.length) return setMsg('Choose at least one room.');
    if (nights < 1 || nights > 60) return setMsg('Choose between 1 and 60 nights.');
    setBusy(true); setMsg(null);
    try {
      const taken = await blockDates(rooms, from, to);
      onDone();
      if (!taken.length) return onClose();
      setMsg(`Blocked, except nights that already have a booking: ${taken.map((t) => `${roomById(t.roomId)?.name} on ${fmtDay(t.date)}`).join(', ')}.`);
    } catch (err) { setMsg(writeError(err)); }
    return setBusy(false);
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl border border-forest-800 bg-white p-4 sm:p-5" aria-label="Block dates">
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="font-semibold text-forest-900">Block dates</h2><p className="mt-0.5 text-sm text-charcoal/65">Guests can't choose these rooms on these nights, on the website or in the WhatsApp assistant.</p></div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1.5 hover:bg-forest-50"><X className="h-4 w-4" /></button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="min-w-0 text-xs font-medium text-charcoal/70">First night<input type="date" required min={todayISO()} value={from} onChange={(e) => { setFrom(e.target.value); if (e.target.value > to) setTo(e.target.value); }} className={input} /></label>
        <label className="min-w-0 text-xs font-medium text-charcoal/70">Last night<input type="date" required min={from} value={to} onChange={(e) => setTo(e.target.value)} className={input} /></label>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-forest-800" checked={rooms.length === bookableRooms.length} onChange={(e) => setRooms(e.target.checked ? bookableRooms.map((r) => r.id) : [])} /> All rooms</label>
        {bookableRooms.map((r) => (
          <label key={r.id} className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-forest-800" checked={rooms.includes(r.id)}
            onChange={() => setRooms((cur) => (cur.includes(r.id) ? cur.filter((x) => x !== r.id) : [...cur, r.id]))} /> {r.name}</label>
        ))}
      </div>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{msg}</p>}
      <button type="submit" disabled={busy} className="btn-primary mt-4 py-2.5 disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />} Block {nights > 0 && nightsText(nights)}</button>
    </form>
  );
}

function BlockRow({ run }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const n = run.nights.length;
  const free = async () => { setBusy(true); try { await unblockDates(run.nights); } catch (e) { setErr(writeError(e)); setBusy(false); } };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TILE.blocked}`}><CalendarOff className="h-4.5 w-4.5" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-forest-900">{roomById(run.roomId)?.name ?? run.roomId}</p>
        <p className="text-sm text-charcoal/65">{n > 1 ? `${fmtDay(run.from)} to ${fmtDay(run.to)}` : fmtDay(run.from)} · {nightsText(n)}</p>
        {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
      </div>
      <button onClick={free} disabled={busy} className="rounded-full border border-forest-900/20 px-4 py-2 text-sm font-semibold text-forest-900 hover:border-forest-800 disabled:opacity-60">Unblock</button>
    </div>
  );
}

/* Full guest details of one booking, with confirm / cancel */
function BookingCard({ b }) {
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const digits = b.phone.replace(/\D/g, '');
  const charged = chargedKids(b.childAges);
  const stay = `${describeRooms(b.rooms)}, ${fmtDate(b.checkIn)} to ${fmtDate(b.checkOut)}`;
  const reply = b.status === 'confirmed' ? `Hello ${b.name}, your stay at ${property.name} is confirmed: ${stay}.` : `Hello ${b.name}, thank you for your enquiry at ${property.name}: ${stay}.`;
  const st = STATUS[b.status] ?? STATUS.pending;
  const n = nightsBetween(b.checkIn, b.checkOut);
  const [cancelling, setCancelling] = useState(false); // shows the cancel form
  const [reason, setReason] = useState('no-show');
  const [note, setNote] = useState('');
  const reasonLabel = CANCEL_REASONS.find((r) => r.id === b.cancelReason)?.label;
  const act = async (kind) => {
    setBusy(kind); setErr('');
    try {
      if (kind === 'cancel') { await cancelBooking(b, { reason, note }); setCancelling(false); }
      else await confirmBooking(b.id);
    } catch (e) {
      setErr(writeError(e));
    }
    setBusy('');
  };

  return (
    <article className={`rounded-2xl border border-forest-900/10 bg-white p-5 ${b.status === 'cancelled' ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-display text-xl text-forest-900">{b.name}</p>
          <p className="text-sm font-medium text-charcoal/70">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {nightsText(n)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>
          {st.label}{b.status === 'cancelled' && b.cancelReason === 'no-show' ? ' · No-show' : ''}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <a href={`tel:+${digits}`} className="flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 text-forest-900 hover:bg-forest-100"><Phone className="h-3.5 w-3.5" /> {b.phone}</a>
        <a href={`https://wa.me/${digits}?text=${encodeURIComponent(reply)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full bg-[#e7f8ee] px-3 py-1.5 text-[#17703d] hover:bg-[#d4f2e1]"><WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp</a>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <Detail icon={BedDouble} k="Rooms" v={(b.rooms || []).map((id) => roomById(id)?.name ?? id).join(', ')} />
        <Detail icon={Users} k="Guests" v={`${b.guests} (${describeGuests(b.adults, b.childAges)})${charged ? ` · ${charged} above ${kidsPolicy.chargeAboveAge} years, extra charge` : ''}`} />
        {addOns.trekking && <Detail icon={Footprints} k="Trekking" v={b.plan === 'both' ? 'Yes' : 'No'} />}
        {addOns.campfire && <Detail icon={Flame} k="Campfire" v={b.campfire ? 'Yes' : 'No'} />}
        <Detail icon={Utensils} k="Meals" v={describeMeals(b.meals) || 'None'} />
        <Detail icon={MessageSquareText} k="Requests" v={b.requests.join(', ') || 'None'} />
        {b.estimatedTotal > 0 && <Detail k="Estimate" v={inr(b.estimatedTotal)} />}
        {b.status === 'cancelled' && (reasonLabel || b.cancelNote) && (
          <Detail k="Cancelled" v={[reasonLabel, b.cancelNote].filter(Boolean).join(' — ')} />
        )}
      </dl>
      <p className="mt-3 text-xs text-charcoal/60">
        Received {b.createdAt ? b.createdAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'} via {b.source === 'assistant' ? 'WhatsApp assistant' : 'website form'}
      </p>

      {err && <p role="alert" className="mt-2 text-xs text-red-600">{err}</p>}
      {b.status !== 'cancelled' && cancelling && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50/60 p-4">
          <p className="text-sm font-semibold text-red-800">Cancel this booking?</p>
          <p className="mt-0.5 text-xs text-red-800/70">
            {describeRooms(b.rooms)} · {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} will become free for other guests on the website straight away.
          </p>
          <div className="mt-3 space-y-1.5" role="radiogroup" aria-label="Reason">
            {CANCEL_REASONS.map((r) => (
              <label key={r.id} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name={`reason-${b.id}`} checked={reason === r.id} onChange={() => setReason(r.id)} className="h-4 w-4 accent-red-700" />
                {r.label}
              </label>
            ))}
          </div>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Note (optional), e.g. called, no answer"
            className="mt-3 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-red-400" />
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => act('cancel')} disabled={!!busy} className="flex items-center gap-1.5 rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60">
              {busy === 'cancel' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} Cancel booking & free dates
            </button>
            <button onClick={() => { setCancelling(false); setErr(''); }} disabled={!!busy} className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-charcoal/70 hover:text-charcoal">
              Keep booking
            </button>
          </div>
        </div>
      )}
      {b.status !== 'cancelled' && !cancelling && (
        <div className="mt-4 flex gap-2">
          {b.status !== 'confirmed' && (
            <button onClick={() => act('confirm')} disabled={!!busy} className="flex items-center gap-1.5 rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900 disabled:opacity-60">
              {busy === 'confirm' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Confirm
            </button>
          )}
          <button onClick={() => { setReason('no-show'); setNote(''); setCancelling(true); }} disabled={!!busy} className="flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
            <X className="h-3.5 w-3.5" /> Cancel / not coming
          </button>
        </div>
      )}
    </article>
  );
}

function Detail({ icon: Icon, k, v }) {
  return (
    <>
      <dt className="flex items-center gap-1.5 text-charcoal/50">{Icon && <Icon className="h-3.5 w-3.5" />}{k}</dt>
      <dd className="min-w-0 break-words font-medium text-charcoal">{v}</dd>
    </>
  );
}
