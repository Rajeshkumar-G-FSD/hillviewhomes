import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { property, location, seo, contact, roomCategories, firebaseConfig } from './src/data/siteConfig.js';

/** Injects LodgingBusiness structured data built only from verified config values. */
function structuredData() {
  return {
    name: 'structured-data',
    transformIndexHtml(html) {
      const address = {
        '@type': 'PostalAddress',
        addressLocality: property.locality,
        addressRegion: property.state,
        addressCountry: 'IN',
        ...(property.streetAddress && { streetAddress: property.streetAddress }),
        ...(property.postalCode && { postalCode: property.postalCode }),
      };
      const data = {
        '@context': 'https://schema.org',
        '@type': 'LodgingBusiness',
        name: property.fullName,
        description: seo.description,
        ...(seo.siteUrl && {
          url: seo.siteUrl,
          image: `${seo.siteUrl}/images/optimized/${property.heroImage}-1600.webp`,
          logo: `${seo.siteUrl}/images/brand/logo-384.png`,
        }),
        address,
        ...(location.lat && location.lng && {
          geo: { '@type': 'GeoCoordinates', latitude: location.lat, longitude: location.lng },
        }),
        ...(contact.phone && { telephone: contact.phone }),
        ...(roomCategories.length && (() => {
          const prices = roomCategories.flatMap((c) => c.units.map((u) => u.price)).filter((p) => p != null);
          return prices.length > 0 && { priceRange: `₹${Math.min(...prices)}–₹${Math.max(...prices)} per room per night` };
        })()),
        ...(contact.email && { email: contact.email }),
      };
      // Links that need the live domain; left out until seo.siteUrl is set
      const urls = seo.siteUrl ? `  <link rel="canonical" href="${seo.siteUrl}/" />
    <meta property="og:url" content="${seo.siteUrl}/" />
    <meta property="og:image" content="${seo.siteUrl}/images/optimized/${property.heroImage}-1600.webp" />
  ` : '';
      return html.replace(
        '</head>',
        `${urls}  <script type="application/ld+json">${JSON.stringify(data)}</script>\n  </head>`
      );
    },
  };
}

/** Full-size source PNGs are only inputs for `npm run images`; keep them out of the deploy. */
function dropOriginals() {
  let outDir;
  return {
    name: 'drop-original-images',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    async closeBundle() { await rm(path.join(outDir, 'images/original'), { recursive: true, force: true }); },
  };
}

/**
 * Copies index.html into gallery/ and galleryview/ (and admin/ when Firebase is set) so those pages open
 * even when the server ignores .htaccess (or it wasn't uploaded).
 */
const PAGES = ['gallery', 'galleryview', ...(firebaseConfig ? ['admin'] : [])];
function pageFolders() {
  let outDir;
  return {
    name: 'page-folders',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    async closeBundle() {
      for (const page of PAGES) {
        await mkdir(path.join(outDir, page), { recursive: true });
        await copyFile(path.join(outDir, 'index.html'), path.join(outDir, page, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), structuredData(), dropOriginals(), pageFolders()],
  // Pre-bundle every Firebase module together; otherwise the dev server may load
  // firebase/app twice ("Component auth has not been registered yet").
  optimizeDeps: { include: ['firebase/app', 'firebase/auth', 'firebase/firestore'] },
});
