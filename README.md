# Hillview Homes – Website

React + Vite + Tailwind CSS + Framer Motion.

```bash
npm install
npm run dev       # local development
npm run build     # production build → dist/
npm run preview   # preview the production build
npm run images    # regenerate WebP/AVIF after adding photos
```

## Editing content
Almost everything lives in **`src/data/siteConfig.js`**. Empty values (`''`, `null`, `[]`)
are hidden on the site automatically.

**Still to fill in:**
- Room `price` in `roomCategories` (the site says "Price on request" until then)
- `seo.siteUrl`: the live domain (then also add a `public/sitemap.xml`)
- `kidsPolicy.chargePerNight`: extra charge per child above 8 years (the assistant says "confirmed on WhatsApp" until then)
- `addOns`: only if the property offers them

The food menu is `meals` in the same file. The WhatsApp assistant's answers are built from
this config in `src/data/assistantAnswers.js`; its tick-box requests are `specialRequests`.

## Photos
- Put original photos in `public/images/original/`, then run `npm run images`.
- Refer to a photo by its file name without the extension.
- Original files are not copied into `dist/`. Only the optimized files are deployed.
- The logo is `public/images/original/brand/Hill_view_Homes_logo.png`.

## Live availability and admin page (Firebase)
The site is connected to the Firebase project `hillviewhomes-30e38` (`firebaseConfig` in
`src/data/siteConfig.js`). It shows booked dates, saves each booking and has an `/admin` page.
In the [Firebase console](https://console.firebase.google.com/project/hillviewhomes-30e38):

1. Firestore Database → **Rules** → paste [`firestore.rules`](firestore.rules) → **Publish**
   (again after every change to that file).
2. Authentication → Sign-in method → enable **Email/Password**. Then Users → **Add user**:
   `admin@hillviewhomes-30e38.firebaseapp.com` with a strong password. On the site the owner
   signs in with the username `admin` (the part before the @).
   Firestore → create the collection `admins` with a document whose id is that user's UID.
3. Authentication → Settings → **Authorized domains** → add the live domain.

Until the rules are published, bookings still open WhatsApp but aren't saved.

The owner can filter, confirm and cancel bookings, and block dates, from the admin icon in the
menu bar. Pending and confirmed bookings and blocked dates are closed for other guests.
`VITE_FIREBASE_EMULATOR=1 npm run dev` uses a local Firebase emulator instead of the real project.

If you add a room, also add its unit id to `roomIds()` in `firestore.rules`.
