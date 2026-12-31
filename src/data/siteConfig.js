/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  HILLVIEW HOMES — CENTRAL SITE CONFIGURATION
 * ─────────────────────────────────────────────────────────────────────────────
 *  Edit this one file to update property details, contact numbers, amenities,
 *  rooms & prices, destinations and photos. Nothing here should be guessed:
 *
 *  • Leave a value as `null`, '' or [] until the owner confirms it.
 *    The website automatically hides anything that is empty.
 *  • Images refer to file names (without extension) inside
 *    public/images/original. After adding new photos run `npm run images`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Property ─────────────────────────────────────────────────────────────── */
export const property = {
  name: 'Hillview Homes',
  fullName: 'Hillview Homes',
  tagline: 'A hillside home among the tea estates of Coonoor',
  locality: 'Coonoor',
  district: 'The Nilgiris',
  state: 'Tamil Nadu',
  country: 'India',
  postalCode: '643102',
  streetAddress: '2/118C, 119, Bhandumai, Staff College Road, Near Coonoor Bus Stand, Bazaar',
  heroImage: 'hill_view_homes_entrance',
};

/* ── Contact ──────────────────────────────────────────────────────────────── */
export const contact = {
  phone: '+91 861 038 1615',
  /** WhatsApp number, digits only with country code */
  whatsapp: '918610381615',
  email: '',
  instagram: '',
  facebook: '',
};

/* ── Location ─────────────────────────────────────────────────────────────── */
export const location = {
  /** Set verified GPS coordinates to pin the exact house on the map. */
  lat: 11.3551716,
  lng: 76.8003262,
  /** Landmark used for the map and directions only if lat/lng are removed. */
  mapsQuery: 'Coonoor Bus Stand, Coonoor, Tamil Nadu',
  /** Shown beside the map only if lat/lng are removed. */
  mapsNote: 'The map and directions lead to Coonoor Bus Stand, our nearest landmark. Message us on WhatsApp for the exact location.',
  /** Optional: the property's own Google Maps "directions" link. */
  directionsUrl: '',
};

/* ── SEO ──────────────────────────────────────────────────────────────────── */
export const seo = {
  /** TODO: the live domain, e.g. 'https://example.com' (no slash at the end).
   *  Adds the canonical link and social-share URLs. Also add a sitemap then. */
  siteUrl: '',
  title: 'Hillview Homes | Family Rooms & Homestay in Coonoor, Nilgiris',
  description:
    'Hillview Homes, Coonoor: 3 sharing rooms and 2 sharing family rooms with terrace views over the tea estates of the Nilgiris. Book directly on WhatsApp.',
};

/* ── Firebase ─────────────────────────────────────────────────────────────────
 *  Live availability calendar, saved bookings and the /admin page. These keys are
 *  meant to be public; access is controlled by firestore.rules, which must be
 *  published in the Firebase console (see README.md).
 *  Set to null to switch Firebase off: enquiries then only go to WhatsApp.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyAxXStGOwn4RVe-85UfN8FczYmkIGJGf0c',
  authDomain: 'hillviewhomes-25e7b.firebaseapp.com',
  projectId: 'hillviewhomes-25e7b',
  storageBucket: 'hillviewhomes-25e7b.firebasestorage.app',
  messagingSenderId: '921275179447',
  appId: '1:921275179447:web:f5f3589e23983ba173c832',
};

/* ── Amenities & services ─────────────────────────────────────────────────────
 *  Icons are names listed in src/data/amenityIcons.js (add more there)
 */
export const amenityGroups = [
  {
    title: 'Amenities', // owner's list
    items: [
      { label: '24 Hours Check In', icon: 'Clock' },
      { label: 'Washing Machine Available', icon: 'WashingMachine' },
    ],
  },
  {
    title: 'Services', // owner's list
    items: [
      { label: 'Wheel Chair Seating', icon: 'Accessibility' },
      { label: 'Language Assistance', icon: 'Languages' },
      { label: 'Wake-Up Calls', icon: 'AlarmClock' },
      { label: '24 Hour Concierge / Help Desk', icon: 'ConciergeBell' },
      { label: 'Child Safety Socket Covers', icon: 'ShieldCheck' },
      { label: 'Parties / Events', icon: 'PartyPopper' },
    ],
  },
  {
    title: 'In the home', // visible in the property photos
    items: [
      { label: 'Terrace & balcony views', icon: 'Mountain' },
      { label: 'Car & bike parking', icon: 'Car' },
      { label: 'Kitchen', icon: 'CookingPot' },
      { label: 'Living & dining area', icon: 'Sofa' },
      { label: 'Television', icon: 'Tv' },
      { label: 'Water heater', icon: 'ShowerHead' },
    ],
  },
];

/* ── Rooms you can book ───────────────────────────────────────────────────────
 *  price: per room per night, or null → "Price on request".
 *  sharing: guests per room; the assistant suggests another room or extra bed above it.
 *  Keep the unit ids unchanged once bookings are stored in Firebase.
 */
export const roomCategories = [
  { id: 'three-sharing', name: '3 Sharing Rooms', sharing: 3, image: 'hill_view_homes_three_sharing_bedroom_terrace_room',
    blurb: 'One on the ground floor, two with terrace view',
    units: [
      { id: 'three-ground', name: '3 Sharing Room – Ground Floor', short: 'Ground Floor', price: null },
      { id: 'three-terrace-1', name: '3 Sharing Room – Terrace View 1', short: 'Terrace View 1', price: null },
      { id: 'three-terrace-2', name: '3 Sharing Room – Terrace View 2', short: 'Terrace View 2', price: null },
    ] },
  { id: 'two-sharing', name: '2 Sharing Family Rooms', sharing: 2, image: 'hill_view_homes_two_sharing_room',
    blurb: 'Family rooms, both with terrace view',
    units: [
      { id: 'two-terrace-1', name: '2 Sharing Family Room – Terrace View 1', short: 'Terrace View 1', price: null },
      { id: 'two-terrace-2', name: '2 Sharing Family Room – Terrace View 2', short: 'Terrace View 2', price: null },
    ] },
];

/** Every bookable room, flattened: { id, name, price, categoryId, categoryName } */
export const bookableRooms = roomCategories.flatMap((c) =>
  c.units.map((u) => ({ ...u, sharing: c.sharing, categoryId: c.id, categoryName: c.name })));

/* ── Children & stay times ────────────────────────────────────────────────────
 *  Guests from `adultFromAge` count as adults. Children older than `chargeAboveAge`
 *  are charged extra: set chargePerNight (₹ per child per night) to add it to the
 *  estimate; while null, the assistant says the charge is confirmed on WhatsApp.
 */
export const kidsPolicy = { adultFromAge: 12, chargeAboveAge: 8, chargePerNight: null };
/** Keep in step with the first house rule in `terms`. */
export const stayTimes = { checkIn: 'from 12:00 PM', checkOut: 'by 11:00 AM' };
/** Tick-box requests in the assistant. They are passed on to you, not promised to the guest. */
export const specialRequests = ['Campfire / Bonfire', 'Barbecue', 'Kids meals', 'Early check-in', 'Late check-out', 'Extra bed',
  'Celebration / Birthday', 'Photo session', 'Luggage assistance', 'Smoking room'];

/* ── Optional extras: hidden while null / empty ───────────────────────────────
 *  trekking: { name: 'Trekking', price: 500, per: 'person' }
 *  campfire: { name: 'Campfire', price: 999, per: 'group' }
 *  meals:    [{ id: 'breakfast', name: 'Breakfast', icon: 'Coffee', menus: [{ items: ['…'] }] }]
 */
export const addOns = { trekking: null, campfire: null };
/** Food menu: guests tick meals when booking; charges are confirmed on WhatsApp. */
export const meals = [
  { id: 'breakfast', name: 'Breakfast', icon: 'Coffee', menus: [
    { items: ['Poori & Masala', 'Ulundhu Vadai', 'Boiled Egg', 'Dosai with Chutney & Sambar', 'Tea & Coffee'] },
  ] },
  { id: 'lunch', name: 'Lunch', icon: 'Soup', menus: [
    { title: 'Day 1', items: ['Chicken Biryani', 'Chilli Chicken', 'Veg Biryani', 'Chilli Gobi', 'White Rice', 'Rasam', 'Raita', 'Ice Cream'] },
    { title: 'Day 2', items: ['Mushroom Biryani', 'Chilli Chicken', 'White Rice', 'Chilli Gobi', 'Rasam', 'Curd', 'Raita', 'Ice Cream'] },
  ] },
  { id: 'snacks', name: 'Evening Snacks', icon: 'CupSoda', menus: [
    { items: ['Onion Pakoda', 'Masala Tea', 'Coffee'] },
  ] },
  { id: 'dinner', name: 'Dinner', icon: 'UtensilsCrossed', menus: [
    { items: ['Chapathi with Boneless Chicken Gravy', 'Veg Fried Rice', 'Paneer Butter Masala', 'Chilli Chicken', 'Gulab Jamun'] },
  ] },
];
export const mealsNote = 'Menu items change based on the date of your stay.';
/** House rules: guests must agree to these before an enquiry is sent. [] → no popup. */
export const terms = {
  title: 'Before you send — house rules',
  items: [
    'Check-in is from 12:00 PM and check-out is by 11:00 AM.',
    'Every adult guest must show a valid government photo ID (Aadhaar, passport, driving licence or voter ID) at check-in.',
    'Pets are not allowed.',
    'Children above 8 years are charged.',
    'Room tariffs are per room, per night, and do not include breakfast.',
    'This is an enquiry, not an instant booking. Your stay is confirmed only after our team replies on WhatsApp with availability and the final tariff.',
    'Please keep noise low in the evenings out of respect for other guests and the neighbourhood.',
    'Guests are responsible for any damage to the rooms or property during their stay.',
    'Meals are cooked fresh to order. Food orders use a separate number: +91 93446 30423.',
  ],
};

/* ── Room cards ───────────────────────────────────────────────────────────────
 *  unit: id from roomCategories above
 */
export const rooms = [
  {
    id: 'three-ground', unit: 'three-ground', category: 'three-sharing',
    name: '3 Sharing Room', floor: 'Ground floor',
    summary: 'A neat ground-floor bedroom with a full wardrobe, close to the living hall and dining area.',
    images: ['hill_view_homes_three-sharing_bed_rooms', 'hill_view_homes_three_sharing_living_hall', 'hill_view_homes_threesharing_dining_room', 'hill_view_homes_three_sharing_dining'],
    bed: '3 sharing',
    facilities: ['Ground floor', 'Wardrobe', 'Living hall', 'Dining area'],
  },
  {
    id: 'three-terrace-1', unit: 'three-terrace-1', category: 'three-sharing',
    name: '3 Sharing Room 1', floor: 'Terrace view',
    summary: 'A bright bedroom with wide windows, opening towards the upstairs hall and the terrace.',
    images: ['hill_view_homes_three_sharing_bedroom_terrace_room', 'hill_view_homes_threesharing_balconyview_living', 'hill_view_homes_three_sharing_rest_room', 'hill_view_homes_balconyview_terrace'],
    bed: '3 sharing',
    facilities: ['Terrace view', 'Water heater', 'Upstairs hall'],
  },
  {
    id: 'three-terrace-2', unit: 'three-terrace-2', category: 'three-sharing',
    name: '3 Sharing Room 2', floor: 'Terrace view',
    summary: 'A roomy bedroom in soft green with a dressing table, a three-door wardrobe and warm wooden tones.',
    images: ['hill_view_homes_three_sharing_bed_room_terrace', 'hill_view_homes_three_sharing_wardobe', 'hill_view_homes_rest_room_threesharing', 'hill_view_homes_balconyview_terrace_living_room'],
    bed: '3 sharing',
    facilities: ['Terrace view', 'Wardrobe', 'Dressing table', 'Water heater'],
  },
  {
    id: 'two-terrace-1', unit: 'two-terrace-1', category: 'two-sharing',
    name: '2 Sharing Family Room 1', floor: 'Terrace view',
    summary: 'A family stay with a large living and dining hall, a kitchen and a bathroom with a bathtub.',
    images: ['hill_view_homes_family_room_two_sharing', 'hill_view_homes_family_living_room', 'hill_view_homes_family_room_hall', 'hill_view_homes_family_dining', 'hill_view_homes_family_kitchen_room', 'hill_view_homes_family_rest_room', 'hill_view_homes_family_tub_bath_room', 'hill_view_homes_family_restroom', 'hill_view_homes_family_room_rest_room'],
    bed: '2 sharing · family room',
    facilities: ['Terrace view', 'Living & dining', 'Kitchen', 'Bathtub', 'Television'],
  },
  {
    id: 'two-terrace-2', unit: 'two-terrace-2', category: 'two-sharing',
    name: '2 Sharing Family Room 2', floor: 'Terrace view',
    summary: 'A colourful family room with garden-facing windows, a wardrobe and a full-length dressing mirror.',
    images: ['hill_view_homes_two_sharing_room', 'hill_view_homes_two_sharing_bed_rooms', 'hill_view_homes_twosharing_terrace_view_room', 'hill_view_homes_two_sharing_bedroom', 'hill_view_homes_twosharing_badroom', 'hill_view_homes_wardobe_two_sharing_room', 'hill_view_homes_two_sharing_rest_rooom', 'hill_view_homes_balconyview_familroom_living_place'],
    bed: '2 sharing · family room',
    facilities: ['Terrace view', 'Wardrobe', 'Dressing table'],
  },
];

/* ── Destinations ─────────────────────────────────────────────────────────────
 *  distanceKm: driving distance from Hillview Homes in km, null → hidden.
 *              Measured from the house's coordinates (above) with OpenStreetMap + OSRM
 *              road routing, Dec 2026, rounded. Droog Fort and Emerald Lake are estimates.
 *  mapsQuery:  optional name for Google Maps directions (defaults to `name`).
 *  image:      a photo of the actual place (file name in public/images/original).
 *              null → a scenic photo of the surroundings is shown instead.
 *  credit:     photographer + licence. The photos come from Wikimedia Commons
 *              under CC BY / CC BY-SA / CC0 licences, which require this credit
 *              to be shown (it appears in the details popup and the footer).
 */
export const coonoorDestinations = [
  { id: 'coonoor-railway-station', name: 'Coonoor Railway Station', type: 'Heritage railway station', distanceKm: 3, image: 'dest-coonoor-railway-station',
    credit: { author: 'RealinRear', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coonoor_Railway_Station_06.jpg' },
    description: 'The charming hill station on the Nilgiri Mountain Railway, and the gateway for toy-train journeys to Ooty and Mettupalayam.' },
  { id: 'sims-park', name: "Sim's Park", type: 'Botanical garden', distanceKm: 1, image: 'dest-sims-park',
    credit: { author: 'PJeganathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Sim%27s_Park,_Coonoor_JEG9192.jpg' },
    description: 'A terraced botanical garden on a valley slope, filled with rare trees, shrubs and seasonal flowers, and home to Coonoor’s annual fruit show.' },
  { id: 'catherine-falls', name: 'Catherine Falls', type: 'Waterfall near Kotagiri', distanceKm: 19, image: 'dest-catherine-falls',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Catherine_Falls,_Kotagiri,_Nilgiris,_Tamil_Nadu,_India.jpg' },
    description: 'A tall, two-tiered waterfall on the road towards Kotagiri, best viewed across the valley from Dolphin’s Nose.' },
  { id: 'dolphins-nose', name: "Dolphin's Nose", type: 'Mountain & valley viewpoint', distanceKm: 11, image: 'dest-dolphins-nose',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Dolphin%27s_Nose,_Coonoor,_Nilgiris_District,_Tamil_Nadu,_India.jpg' },
    description: 'A dramatic rock outcrop with sweeping views of deep valleys, misty ridges and Catherine Falls in the distance.' },
  { id: 'lambs-rock', name: "Lamb's Rock", type: 'Panoramic viewpoint', distanceKm: 5.9, image: 'dest-lambs-rock',
    credit: { author: 'Mrunmaikulkarni', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Rocky_Edges,_Lamb%27s_Rock,_Coonoor.jpg' },
    description: 'A cliff-edge viewpoint surrounded by forest and tea gardens, looking out over the plains far below.' },
  { id: 'highfield-tea-estate', name: 'Highfield Tea Estate', type: 'Tea plantation experience', distanceKm: 1.8, image: 'dest-highfield-tea-estate',
    credit: { author: 'Karthikeyangopinathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Highfield_Tea_Estate,_Coonoor.jpg' },
    description: 'Walk through a working tea estate and factory to see how Nilgiri tea is plucked, processed and tasted.' },
  { id: 'nilgiri-mountain-railway', name: 'Nilgiri Mountain Railway', type: 'Heritage toy train', distanceKm: 3, image: 'dest-nilgiri-mountain-railway',
    credit: { author: 'foundin_a_attic', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Train_(32917905920).jpg' },
    description: 'The UNESCO World Heritage toy train winding through tunnels, bridges and tea slopes between Mettupalayam, Coonoor and Ooty.' },
  { id: 'droog-fort', name: 'Droog Fort', type: 'Historic hilltop', distanceKm: 13, image: null,
    description: 'Ruins of an old hill fort reached by a scenic trek, rewarding visitors with wide views of the plains.' },
  { id: 'wellington', name: 'Wellington', type: 'Hill-station surroundings', distanceKm: 5.1, image: 'dest-wellington',
    credit: { author: 'RealinRear', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Wellington_Railway_Station_Nilgiris.jpg' },
    description: 'A neat, green cantonment town next to Coonoor, known for its colonial-era buildings and tree-lined roads.' },
  // TODO: no free photo of the museum was found — add one (image: 'dest-mrc-museum') when available
  { id: 'mrc-museum', name: 'MRC Museum', type: 'Madras Regiment museum, Wellington', distanceKm: 4.9, mapsQuery: 'Madras Regimental Centre Museum, Wellington', image: null,
    description: 'The museum of the Madras Regimental Centre in Wellington, displaying the history, uniforms, weapons and battle honours of one of the oldest regiments of the Indian Army.' },
  { id: 'tiger-hill-cemetery', name: 'Tiger Hill Cemetery', type: 'Colonial-era cemetery', distanceKm: 2.4, image: 'dest-tiger-hill-cemetery',
    credit: { author: 'PJeganathan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Charles_McFarlane_Inglis_Tombstone_at_Tiger%27s_Hill_cemetery_Coonoor_20220130_152305.jpg' },
    description: 'A quiet, tree-shaded British-era cemetery on Tiger Hill, with old stone crosses and headstones dating back to the 1800s.' },
];

export const ootyDestinations = [
  { id: 'ooty-lake', name: 'Ooty Lake & Boat House', type: 'Lake & boating', distanceKm: 21, image: 'dest-ooty-lake',
    credit: { author: 'Rangan Datta Wiki', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boat_House,_Ooty_Lake.jpg' },
    description: 'A long, eucalyptus-fringed lake with boating, pony rides and a lively lakeside promenade.' },
  { id: 'ooty-botanical-garden', name: 'Government Botanical Garden', type: 'Botanical garden', distanceKm: 20, image: 'dest-ooty-botanical-garden',
    credit: { author: 'Adam Jones Adam63', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Botanical_Gardens_-_Ootacamund_(Ooty)_-_India_03.JPG' },
    description: 'Sprawling terraced lawns, glasshouses and exotic plants, and the venue of Ooty’s famous summer flower show.' },
  { id: 'ooty-rose-garden', name: 'Government Rose Garden', type: 'Rose garden', distanceKm: 18, image: 'dest-ooty-rose-garden',
    credit: { author: 'N. Vivekananthamoorthy', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Government_Rose_Garden,_Ooty,_Tamil_Nadu,_India.jpg' },
    description: 'Terraces of thousands of rose varieties in every colour, at their best in the summer months.' },
  { id: 'doddabetta-peak', name: 'Doddabetta Peak', type: 'Highest peak in the Nilgiris', distanceKm: 24, image: 'dest-doddabetta-peak',
    credit: { author: 'Baswameenakshi', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Doddabetta-Peak.jpg' },
    description: 'The highest point of the Nilgiris, with a telescope house and on clear days, views across the whole range.' },
  { id: 'tea-factory-museum', name: 'Tea Factory & Tea Museum', type: 'Tea experience', distanceKm: 21, image: 'dest-tea-factory-museum',
    credit: { author: 'AMALAN619', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Ooty-tea-factory.jpg' },
    description: 'See the journey from leaf to cup, learn about Nilgiri tea history, and taste freshly made teas.' },
  { id: 'pykara', name: 'Pykara Lake & Waterfalls', type: 'Lake & waterfall', distanceKm: 42, image: 'dest-pykara',
    credit: { author: 'Timothy A. Gonsalves', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boat_House_Reservoir_Pykara_Nilgiris_Aug25_A7CR_07389.jpg' },
    description: 'A serene lake for boating and a series of cascades set among grasslands and sholas.' },
  { id: 'emerald-lake', name: 'Emerald Lake', type: 'Lake', distanceKm: 41, image: 'dest-emerald-lake',
    credit: { author: 'AmirthaJawaharlal', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Ooty_Emerald_Lake_01.jpg' },
    description: 'A tranquil, green-blue lake ringed by tea gardens — beautiful at sunrise and sunset.' },
  { id: 'avalanche-lake', name: 'Avalanche Lake', type: 'Lake & forest', distanceKm: 39, image: 'dest-avalanche-lake',
    credit: { author: 'stonethestone', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Avalanche_lake_ooty_1.jpg' },
    description: 'An untouched lake in dense shola forest, surrounded by rolling hills and wildflowers.' },
  { id: 'pine-forest', name: 'Pine Forest', type: 'Forest walk', distanceKm: 28, image: 'dest-pine-forest',
    credit: { author: 'Raghavan G', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Pine_forest_Ooty.jpg' },
    description: 'Tall rows of pine trees on a gentle slope leading down to a lake — a favourite spot for walks and photographs.' },
  { id: 'wenlock-downs', name: 'Wenlock Downs (Shooting Point)', type: 'Grasslands', distanceKm: 35, image: 'dest-wenlock-downs',
    credit: { author: 'Rainer Halama', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Nilgiri_Biosphere_Reserve-Wenlock_Downs-WUS06098.jpg' },
    description: 'Open rolling grasslands and meadows made famous by countless film shoots.' },
  { id: 'ketti-valley', name: 'Ketti Valley Viewpoint', type: 'Valley viewpoint', distanceKm: 12.5, image: 'dest-ketti-valley',
    credit: { author: 'Timothy A. Gonsalves', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:SW_Ketti_Valley_Nilgiris_Jul25_A7CR_06125.jpg' },
    description: 'A wide view across one of the largest valleys of the region, dotted with villages and farmland.' },
  { id: 'mudumalai', name: 'Mudumalai Wildlife Sanctuary', type: 'Wildlife sanctuary', distanceKm: 87, image: 'dest-mudumalai',
    credit: { author: 'moorthygounder', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Mudumalai_forest_elephant.jpg' },
    description: 'Forests at the foot of the Nilgiris, home to elephants, deer, gaur and tigers — explore on a guided safari.' },
  { id: 'karnataka-siri-garden', name: 'Karnataka Park', type: 'Karnataka Siri Horticulture Garden', distanceKm: 23, mapsQuery: 'Karnataka Siri Horticulture Garden, Ooty', image: 'dest-karnataka-siri-garden',
    credit: { author: 'Vinayaraj', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Views_inside_Karnataka_Siri_Horticulture_Garden_Ooty_(10).jpg' },
    description: 'A landscaped garden in Ooty run by the Karnataka government, with sweeping lawns, a hedge maze, flower beds and a glasshouse.' },
];

/** Scenic photos of the surroundings, used for destinations without their own photo. */
export const scenicFallbacks = ['hill_view_homes_balconyview_dam_view', 'hill_view_homes_balconyview', 'hill_view_homes_balconyview_terrace'];

/**
 * Hero carousel categories (right-hand circles). `image` = file name in
 * public/images/original. If the first one changes, update the preload in index.html.
 */
export const heroSlides = [
  { id: 'home-view', name: 'Home View', type: 'Hillview Homes, Coonoor', image: 'hill_view_homes_entrance', link: '#about' },
  { id: 'family-rooms', name: 'Family Rooms', type: '2 sharing · terrace view', image: 'hill_view_homes_two_sharing_room', link: '#rooms' },
  { id: 'balcony-view', name: 'Balcony View', type: 'Hills & tea estates', image: 'hill_view_homes_balconyview_terrace', link: '#gallery' },
  { id: 'three-sharing', name: '3 Sharing Rooms', type: 'Ground floor & terrace view', image: 'hill_view_homes_three_sharing_bedroom_terrace_room', link: '#rooms' },
  { id: 'evenings', name: 'Hill Evenings', type: 'The house after dark', image: 'hill_view_homes_parking_night_view', link: '#gallery' },
];

/* ── Gallery ──────────────────────────────────────────────────────────────────
 *  Each collection is one card in the gallery slider. The first image is used
 *  as the cover / background. "Explore" opens all `images` in full screen.
 */
export const galleryCollections = [
  {
    id: 'home-view', name: 'Home View', location: 'Coonoor · The Nilgiris',
    description: 'The house on its hillside: a flower-lined driveway, a tiled-roof terrace and parking at the door.',
    images: ['hill_view_homes_entrance', 'hill_view_homes_terrace_view', 'hill_view_homes_parking', 'hill_view_homes_parking_night_view'],
  },
  {
    id: 'balcony-view', name: 'Balcony View', location: 'Hills · Tea estates',
    description: 'Tea slopes, drifting mist and the church on the ridge, seen from the terrace and balconies.',
    images: ['hill_view_homes_balconyview_terrace', 'hill_view_homes_balconyview', 'hill_view_homes_balconyview_terrace_living_room', 'hill_view_homes_balconyview_dam_view'],
  },
  {
    id: 'three-sharing', name: '3 Sharing Rooms', location: 'Ground floor · Terrace view',
    description: 'Three rooms for three: one on the ground floor and two with a terrace view.',
    images: ['hill_view_homes_three_sharing_bedroom_terrace_room', 'hill_view_homes_three_sharing_bed_room_terrace', 'hill_view_homes_three-sharing_bed_rooms', 'hill_view_homes_three_sharing_wardobe', 'hill_view_homes_three_sharing_rest_room', 'hill_view_homes_rest_room_threesharing'],
  },
  {
    id: 'family-rooms', name: 'Family Rooms', location: '2 sharing · Terrace view',
    description: 'Two family rooms with a terrace view, with wardrobes, dressing tables and colourful furnishings.',
    images: ['hill_view_homes_two_sharing_room', 'hill_view_homes_two_sharing_bed_rooms', 'hill_view_homes_twosharing_terrace_view_room', 'hill_view_homes_two_sharing_bedroom', 'hill_view_homes_family_room_two_sharing', 'hill_view_homes_twosharing_badroom', 'hill_view_homes_wardobe_two_sharing_room', 'hill_view_homes_two_sharing_rest_rooom', 'hill_view_homes_family_rest_room', 'hill_view_homes_family_tub_bath_room', 'hill_view_homes_family_restroom', 'hill_view_homes_family_room_rest_room'],
  },
  {
    id: 'living-spaces', name: 'Living Spaces', location: 'Living · Dining · Kitchen',
    description: 'Room to gather: living halls, dining tables, a tiled kitchen and an airy upstairs landing.',
    images: ['hill_view_homes_family_living_room', 'hill_view_homes_family_room_hall', 'hill_view_homes_family_dining', 'hill_view_homes_family_kitchen_room', 'hill_view_homes_three_sharing_living_hall', 'hill_view_homes_three_sharing_dining', 'hill_view_homes_threesharing_dining_room', 'hill_view_homes_threesharing_balconyview_living', 'hill_view_homes_balconyview_familroom_living_place', 'hill_view_homes_balconyview_staircase', 'hill_view_homes_balconyview_steps', 'hill_view_homes_golden_enterance'],
  },
];
