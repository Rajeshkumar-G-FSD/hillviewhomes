/**
 * Admin panel data: login (Firebase Authentication, email + password) and
 * bookings. Only users listed in the Firestore collection `admins` (document id
 * = the user's UID) may read bookings — enforced by firestore.rules.
 */
import {
  connectAuthEmulator, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import {
  collection, doc, getDoc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { app, db } from './firebase.js';
import { addDaysISO, nightsOf } from './dates.js';
import { firebaseConfig } from '../data/siteConfig.js';

const auth = getAuth(app);
if (import.meta.env.VITE_FIREBASE_EMULATOR) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });

export const onUser = (cb) => onAuthStateChanged(auth, cb);
/** Firebase signs in with an email, so the username "admin" means admin@<authDomain>. */
const USER_DOMAIN = `@${firebaseConfig.authDomain}`;
const toEmail = (username) => { const u = username.trim().toLowerCase(); return u.includes('@') ? u : u + USER_DOMAIN; };
export const usernameOf = (user) => user.email.replace(USER_DOMAIN, '');
export const login = (username, password) => signInWithEmailAndPassword(auth, toEmail(username), password);
export const logout = () => signOut(auth);

/** true if this signed-in user is listed in `admins`. */
export async function isAdmin(uid) {
  try { return (await getDoc(doc(db, 'admins', uid))).exists(); } catch { return false; }
}

/** Live list of all bookings, newest check-in first. Returns an unsubscribe function. */
export function watchBookings(onData, onError) {
  return onSnapshot(
    query(collection(db, 'bookings'), orderBy('checkIn', 'desc')),
    (snap) => onData(snap.docs.map((d) => {
      const b = d.data();
      return { id: d.id, ...b, createdAt: b.createdAt?.toDate?.() ?? null };
    })),
    onError,
  );
}

export const confirmBooking = (id) => updateDoc(doc(db, 'bookings', id), { status: 'confirmed', updatedAt: serverTimestamp() });

/** Why a booking was cancelled (stored as `cancelReason`). */
export const CANCEL_REASONS = [
  { id: 'no-show', label: 'Guest not coming (no-show)' },
  { id: 'guest-cancelled', label: 'Guest cancelled' },
  { id: 'other', label: 'Other reason' },
];

/**
 * Marks a booking cancelled and frees its nights (only those still held by this
 * booking), so the dates show as available again on the website straight away.
 */
export async function cancelBooking(b, { reason = 'other', note = '' } = {}) {
  const refs = (b.rooms || []).flatMap((roomId) => nightsOf(b.checkIn, b.checkOut).map((date) => doc(db, 'blockedDates', `${roomId}_${date}`)));
  await runTransaction(db, async (tx) => {
    const snaps = await Promise.all(refs.map((r) => tx.get(r)));
    snaps.forEach((s, i) => { if (s.exists() && s.data().bookingId === b.id) tx.delete(refs[i]); });
    tx.update(doc(db, 'bookings', b.id), {
      status: 'cancelled', cancelReason: reason, cancelNote: note.trim().slice(0, 200), updatedAt: serverTimestamp(),
    });
  });
}

/* ── Dates blocked by the owner: blockedDates documents with bookingId 'admin' ── */
export function watchBlocks(onData, onError) {
  return onSnapshot(query(collection(db, 'blockedDates'), where('bookingId', '==', 'admin')),
    (snap) => onData(snap.docs.map((d) => ({ roomId: d.data().roomId, date: d.data().date }))), onError);
}

const blockRef = ({ roomId, date }) => doc(db, 'blockedDates', `${roomId}_${date}`);

/** Blocks every night from `from` to `to` (both included). Nights already taken are left alone and returned. */
export function blockDates(roomIds, from, to) {
  const all = roomIds.flatMap((roomId) => nightsOf(from, addDaysISO(to, 1)).map((date) => ({ roomId, date })));
  return runTransaction(db, async (tx) => {
    const snaps = await Promise.all(all.map((n) => tx.get(blockRef(n))));
    all.forEach((n, i) => { if (!snaps[i].exists()) tx.set(blockRef(n), { ...n, bookingId: 'admin', createdAt: serverTimestamp() }); });
    return all.filter((_, i) => snaps[i].exists() && snaps[i].data().bookingId !== 'admin');
  });
}

/** list: [{ roomId, date }] blocked by the owner */
export function unblockDates(list) {
  const batch = writeBatch(db);
  list.forEach((n) => batch.delete(blockRef(n)));
  return batch.commit();
}
