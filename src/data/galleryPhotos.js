/**
 * Every photo for the /gallery page, built from galleryCollections in
 * siteConfig.js (each photo appears once, under its first collection).
 * Add a title here when you add a photo; otherwise "<Collection> · photo N" is used.
 */
import { galleryCollections } from './siteConfig.js';
import { imageUrl } from './helpers.js';

const TITLES = {
  'hill_view_homes_entrance': 'The Entrance',
  'hill_view_homes_terrace_view': 'Rooftop Terrace',
  'hill_view_homes_parking': 'Parking at the Door',
  'hill_view_homes_parking_night_view': 'The House at Night',
  'hill_view_homes_balconyview_terrace': 'Terrace over the Tea Estate',
  'hill_view_homes_balconyview': 'Tea Slopes & Church',
  'hill_view_homes_balconyview_terrace_living_room': 'Terrace Sit-out',
  'hill_view_homes_balconyview_dam_view': 'Farms & Misty Hills',
  'hill_view_homes_three_sharing_bedroom_terrace_room': '3 Sharing · Terrace View',
  'hill_view_homes_three_sharing_bed_room_terrace': '3 Sharing · Terrace View',
  'hill_view_homes_three-sharing_bed_rooms': '3 Sharing · Ground Floor',
  'hill_view_homes_three_sharing_wardobe': 'Wardrobe & Dressing Table',
  'hill_view_homes_three_sharing_rest_room': '3 Sharing Bathroom',
  'hill_view_homes_rest_room_threesharing': '3 Sharing Bathroom',
  'hill_view_homes_two_sharing_room': '2 Sharing Family Room',
  'hill_view_homes_two_sharing_bed_rooms': '2 Sharing Family Room',
  'hill_view_homes_twosharing_terrace_view_room': '2 Sharing · Terrace View',
  'hill_view_homes_two_sharing_bedroom': '2 Sharing Family Room',
  'hill_view_homes_family_room_two_sharing': 'Family Room',
  'hill_view_homes_twosharing_badroom': '2 Sharing Bedroom',
  'hill_view_homes_wardobe_two_sharing_room': 'Wardrobe & Mirror',
  'hill_view_homes_two_sharing_rest_rooom': 'Dressing Area & Bathroom',
  'hill_view_homes_family_rest_room': 'Family Bathroom',
  'hill_view_homes_family_tub_bath_room': 'Bathtub',
  'hill_view_homes_family_restroom': 'Family Bathroom',
  'hill_view_homes_family_room_rest_room': 'Family Bathroom',
  'hill_view_homes_family_living_room': 'Family Living Room',
  'hill_view_homes_family_room_hall': 'Living & Dining Hall',
  'hill_view_homes_family_dining': 'Family Dining',
  'hill_view_homes_family_kitchen_room': 'Kitchen',
  'hill_view_homes_three_sharing_living_hall': 'Living Hall',
  'hill_view_homes_three_sharing_dining': 'Dining Area',
  'hill_view_homes_threesharing_dining_room': 'Dining Room',
  'hill_view_homes_threesharing_balconyview_living': 'Upstairs Hall',
  'hill_view_homes_balconyview_familroom_living_place': 'Upstairs Sitting Area',
  'hill_view_homes_balconyview_staircase': 'Staircase',
  'hill_view_homes_balconyview_steps': 'Granite Steps',
  'hill_view_homes_golden_enterance': 'Golden Landing',
};

const seen = new Set();
/** [{ image (URL), name, title, description, collectionId }] */
export const galleryPhotos = galleryCollections.flatMap((c) =>
  c.images
    .filter((name) => !seen.has(name) && seen.add(name))
    .map((name, i) => ({
      name,
      image: imageUrl(name, 960),
      title: TITLES[name] ?? `${c.name} · photo ${i + 1}`,
      description: `${c.name} · ${c.location}`,
      collectionId: c.id,
    })),
);
