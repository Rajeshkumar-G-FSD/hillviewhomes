import { useState } from 'react';
import { ArrowUpRight, LockKeyhole, Mail, MapPin, Phone, ScrollText } from 'lucide-react';
import { NAV_ITEMS, linkFor } from './Navbar.jsx';
import Logo from './Logo.jsx';
import TermsModal from './TermsModal.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { hasTerms } from '../data/booking.js';
import { contact, coonoorDestinations, firebaseConfig, ootyDestinations, property } from '../data/siteConfig.js';
import { Fold } from './AnimatedText.jsx';
import { homeDirectionsUrl, defaultEnquiry, fullAddress, telUrl, whatsappUrl } from '../data/helpers.js';

export default function Footer({ page = 'home' }) {
  const [termsOpen, setTermsOpen] = useState(false);
  return (
    <footer className="bg-forest-950 pt-20 pb-36 text-white/70 sm:pb-10">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <Logo size={96} className="mb-5" />
            <p className="font-display text-3xl text-white"><Fold text={property.name} /></p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.4em] text-forest-300"><Fold text="Coonoor · Nilgiris" /></p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">{property.tagline}. A peaceful base for exploring Coonoor, Ooty and the Nilgiris.</p>
          </div>
          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white"><Fold text="Explore" /></p>
            <ul className="mt-5 grid grid-cols-2 gap-2 text-sm">
              {NAV_ITEMS.map((n) => <li key={n.id}><a href={linkFor(page, n.id)} className="transition hover:text-white">{n.label}</a></li>)}
              <li><a href={linkFor(page, 'booking')} className="transition hover:text-white">Book Now</a></li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white"><Fold text="Contact" /></p>
            <ul className="mt-5 space-y-3 text-sm">
              <li><a href={homeDirectionsUrl()} target="_blank" rel="noopener noreferrer" className="flex gap-3 leading-relaxed hover:text-white"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-300" /> {fullAddress()}</a></li>
              {contact.phone && <li><a href={telUrl()} className="flex gap-3 hover:text-white"><Phone className="h-4 w-4 text-forest-300" /> {contact.phone}</a></li>}
              {contact.whatsapp && <li><a href={whatsappUrl(defaultEnquiry())} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-white"><WhatsAppIcon className="h-4 w-4 text-[#25d366]" /> WhatsApp {contact.phone}</a></li>}
              {contact.email && <li><a href={`mailto:${contact.email}`} className="flex gap-3 hover:text-white"><Mail className="h-4 w-4 text-forest-300" /> {contact.email}</a></li>}
            </ul>
          </div>
        </div>
        <details className="group mt-14 border-t border-white/10 pt-6 text-xs">
          <summary className="cursor-pointer list-none text-white/60 transition hover:text-white">
            Destination photo credits <span className="inline-block transition group-open:rotate-180">▾</span>
          </summary>
          <ul className="mt-4 grid gap-x-8 gap-y-1.5 text-white/50 sm:grid-cols-2 lg:grid-cols-3">
            {[...coonoorDestinations, ...ootyDestinations].filter((d) => d.credit).map((d) => (
              <li key={d.id}>
                {d.name}:{' '}
                <a href={d.credit.source} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-white">
                  {d.credit.author}
                </a>{' '}
                ({d.credit.license})
              </li>
            ))}
          </ul>
          <p className="mt-3 text-white/40">Photos from Wikimedia Commons, used under their Creative Commons / public-domain licences.</p>
        </details>
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-8 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} {property.fullName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>Coonoor · The Nilgiris · Tamil Nadu</p>
            {hasTerms && <button type="button" onClick={() => setTermsOpen(true)} className="inline-flex items-center gap-1.5 text-white/60 transition hover:text-white">
              <ScrollText className="h-3.5 w-3.5" /> Terms & Conditions
            </button>}
            {firebaseConfig && <a href={`${import.meta.env.BASE_URL}admin`} rel="nofollow" className="inline-flex items-center gap-1.5 text-white/60 transition hover:text-white">
              <LockKeyhole className="h-3.5 w-3.5" /> Admin login
            </a>}
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-white/50">
          Developed by{' '}
          <a href="https://www.datazync.com/" target="_blank" rel="noopener noreferrer" aria-label="DataZync (opens in a new tab)"
            className="group relative inline-flex items-center gap-0.5 font-semibold tracking-wide text-white/80 transition-colors duration-300 hover:text-white">
            <span className="relative">
              DataZync
              <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-forest-300 via-white to-sun transition-transform duration-500 ease-out group-hover:scale-x-100" />
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 translate-y-0.5 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
          </a>
        </p>
      </div>
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </footer>
  );
}
