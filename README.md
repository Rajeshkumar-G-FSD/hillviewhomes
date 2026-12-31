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
- `stayTimes.checkOut`: check-out time
- `terms.items`, `addOns`: only if the property offers them

The food menu is `meals` in the same file. The WhatsApp assistant's answers are built from
this config in `src/data/assistantAnswers.js`; its tick-box requests are `specialRequests`.

## Photos
- Put original photos in `public/images/original/`, then run `npm run images`.
- Refer to a photo by its file name without the extension.
- Original files are not copied into `dist/`. Only the optimized files are deployed.
- The logo is `public/images/original/brand/Hill_view_Homes_logo.png`.

## Live availability (optional, off by default)
Without a database, guests pick rooms and dates and send the enquiry on WhatsApp.
To show booked dates and switch on the `/admin` page:

1. Create a Firebase project **for Hillview Homes** and add a web app.
2. Paste its web config into `firebaseConfig` in `src/data/siteConfig.js`.
3. Firestore Database → **Rules** → paste [`firestore.rules`](firestore.rules) → **Publish**.
4. Authentication → enable email/password, add the owner as a user, then create a
   document in the `admins` collection whose id is that user's UID.

If you add a room, also add its unit id to `roomIds()` in `firestore.rules`.
