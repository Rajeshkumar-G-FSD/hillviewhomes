/**
 * Firebase (Firestore) connection, used only when `firebaseConfig` is set in siteConfig.js. Loaded on demand (dynamic import) so the
 * page itself stays fast. Web API keys are not secrets: access is controlled
 * by the security rules in firestore.rules, which must be published in the
 * Firebase console (Firestore → Rules).
 */
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from '../data/siteConfig.js';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
