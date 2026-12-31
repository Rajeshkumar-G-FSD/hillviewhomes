/**
 * Main menu and answers of the WhatsApp assistant. Everything comes from
 * siteConfig.js, so the assistant never says anything the website doesn't.
 * An answer is { text, links?: [{ label, href, icon }] }.
 */
import { amenityGroups, contact, kidsPolicy, meals, mealsNote, roomCategories, stayTimes } from './siteConfig.js';
import { fromPrice, inr } from './booking.js';
import { defaultEnquiry, fullAddress, homeDirectionsUrl, telUrl, whatsappUrl } from './helpers.js';

const personLinks = () => [
  whatsappUrl() && { label: 'Chat on WhatsApp', href: whatsappUrl(defaultEnquiry()), icon: 'whatsapp' },
  telUrl() && { label: `Call ${contact.phone}`, href: telUrl(), icon: 'phone' },
].filter(Boolean);

export const menuText = () => [
  "Here's our food menu 🍽️",
  ...meals.map((m) => `${m.name}: ${m.menus.map((x) => (x.title ? `${x.title} – ` : '') + x.items.join(', ')).join('\n')}`),
  `Meals are not included in the room rate. ${mealsNote}`,
].join('\n\n');

const roomsText = () => [
  'Our rooms 🛏️',
  ...roomCategories.map((c) => `${c.name} (${c.units.length} rooms)\n${c.blurb}.\n${fromPrice(c) != null ? `From ${inr(fromPrice(c))} per night` : 'Price on request'}`),
  `Tariffs are per room, per night, without breakfast. Children above ${kidsPolicy.chargeAboveAge} years are charged extra.${
    roomCategories.some((c) => fromPrice(c) == null) ? " Tap “Book a stay” and we'll reply with the price for your dates." : ''}`,
].join('\n\n');

const timesText = () => [
  `Check-in: ${stayTimes.checkIn} 🕐`,
  stayTimes.checkOut ? `Check-out: ${stayTimes.checkOut}` : "We'll confirm the check-out time on WhatsApp with your booking.",
].join('\n');

/** Order matters for typed questions: the first match answers. */
const TOPICS = [
  { id: 'times', match: /\bcheck[- ]?(in|out)\b|\b(timings?|arrival time)\b/i, answer: () => ({ text: timesText() }) },
  { id: 'menu', on: meals.length > 0, match: /\b(food|menu|meals?|breakfast|lunch|dinner|snacks?|eat|veg|non-?veg|biryani)\b/i, answer: () => ({ text: menuText() }) },
  { id: 'person', match: /\b(person|human|owner|manager|call|phone|contact|talk|speak)\b/i, answer: () => ({ text: 'Sure! You can reach us directly here. 😊', links: personLinks() }) },
  { id: 'location', match: /\b(address|where|location|located|map|directions?|reach)\b/i,
    answer: () => ({ text: `📍 ${fullAddress()}`, links: [{ label: 'Get directions', href: homeDirectionsUrl(), icon: 'map' }] }) },
  { id: 'rooms', match: /\b(prices?|rates?|cost|tariff|charges?|how much|rent|rooms?|sharing|family|terrace|beds?|child(ren)?|kids?)\b/i, answer: () => ({ text: roomsText() }) },
  { id: 'facilities', match: /\b(amenit\w*|services?|facilit\w*|parking|washing|laundry|wheel ?chair|party|parties|events?|kitchen|tv|television|hot water)\b/i,
    answer: () => ({ text: amenityGroups.map((g) => `${g.title}: ${g.items.map((i) => i.label).join(', ')}`).join('\n\n') }) },
].filter((t) => t.on !== false);

/** Main menu buttons below "Book a stay". */
export const menuTopics = [
  { id: 'rooms', label: 'Rooms & prices', icon: 'BedDouble' },
  { id: 'menu', label: 'Food menu', icon: 'UtensilsCrossed' },
  { id: 'facilities', label: 'Facilities', icon: 'Sparkles' },
  { id: 'location', label: 'Location', icon: 'MapPin' },
  { id: 'times', label: 'Check-in time', icon: 'Clock' },
  { id: 'person', label: 'Talk to a person', icon: 'Headset' },
].filter((m) => TOPICS.some((t) => t.id === m.id));

export const answerTopic = (id) => TOPICS.find((t) => t.id === id).answer();
/** Answer to a typed question; unknown questions are passed on to the owner. */
export const answerQuestion = (text) =>
  TOPICS.find((t) => t.match.test(text))?.answer()
  ?? { text: "I don't have that detail, but we can answer you directly.", links: personLinks() };
