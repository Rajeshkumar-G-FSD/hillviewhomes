/**
 * Answers for guests' questions in the WhatsApp assistant. Everything comes from
 * siteConfig.js, so the assistant never says anything the website doesn't.
 */
import { amenityGroups, contact, meals, mealsNote, roomCategories } from './siteConfig.js';
import { fromPrice, inr } from './booking.js';
import { fullAddress } from './helpers.js';

const menuText = () => [
  "Here's our food menu 🍽️",
  ...meals.map((m) => `${m.name}: ${m.menus.map((x) => (x.title ? `${x.title} – ` : '') + x.items.join(', ')).join('\n')}`),
  `Meals are not included in the room rate. ${mealsNote}`,
].join('\n\n');

const roomsText = () => ['Our rooms 🛏️', ...roomCategories.map((c) => `${c.name}: ${c.units.length} rooms. ${c.blurb}.`)].join('\n');

const priceText = () => {
  const priced = roomCategories.filter((c) => fromPrice(c) != null);
  return priced.length
    ? ['Room prices per night:', ...priced.map((c) => `${c.name}: from ${inr(fromPrice(c))}`)].join('\n')
    : "Prices are on request. Finish this short booking chat and we'll reply with the price for your dates on WhatsApp.";
};

const TOPICS = [
  { id: 'menu', label: 'Food menu', on: meals.length > 0, match: /\b(food|menu|meals?|breakfast|lunch|dinner|snacks?|eat|veg|non-?veg|biryani)\b/i, text: menuText },
  { id: 'price', label: 'Price', on: true, match: /\b(prices?|rates?|cost|tariff|charges?|how much|rent)\b/i, text: priceText },
  { id: 'address', label: 'Address', on: true, match: /\b(address|where|location|located|map|directions?|reach)\b/i, text: () => `📍 ${fullAddress()}\n📞 ${contact.phone}` },
  { id: 'rooms', label: 'Rooms', on: true, match: /\b(rooms?|sharing|family|terrace|beds?)\b/i, text: roomsText },
  { id: 'amenities', label: 'Amenities', on: true, match: /\b(amenit\w*|services?|facilit\w*|parking|check[- ]?in|washing|laundry|wheel ?chair|party|parties|events?|kitchen|tv|television|hot water)\b/i,
    text: () => amenityGroups.map((g) => `${g.title}: ${g.items.map((i) => i.label).join(', ')}`).join('\n\n') },
].filter((t) => t.on);

/** Quick-question buttons. */
export const quickQuestions = TOPICS.map(({ id, label }) => ({ id, label }));
export const answerTopic = (id) => TOPICS.find((t) => t.id === id)?.text() ?? '';
/** Answer to a typed question; unknown questions are passed on to the owner. */
export const answerQuestion = (text) =>
  TOPICS.find((t) => t.match.test(text))?.text()
  ?? `I don't have that detail. Please ask us directly on WhatsApp or call ${contact.phone}, or add it to your booking notes.`;
