import { useState } from 'react';
import RoomCard from './RoomCard.jsx';
import Lightbox from './Lightbox.jsx';
import SectionHeading from './SectionHeading.jsx';
import { Flame, Footprints, Utensils } from 'lucide-react';
import Reveal from './Reveal.jsx';
import MealMenu from './MealMenu.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { addOns, meals, roomCategories, rooms } from '../data/siteConfig.js';
import { Fold } from './AnimatedText.jsx';
import { inr, openAssistant } from '../data/booking.js';

export default function Rooms({ onSelectRoom }) {
  const [gallery, setGallery] = useState(null); // { room, index }

  const images = gallery?.room.images.map((image, k) => ({ image, alt: `${gallery.room.name} – photo ${k + 1}` })) ?? [];

  const checkAvailability = (room) => {
    onSelectRoom?.(room.id);
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="rooms" className="section-y overflow-x-clip bg-forest-50/60">
      <div className="container-x">
        <SectionHeading
          eyebrow="Rooms & accommodation"
          title="3 sharing & family rooms"
          intro="Three 3 sharing rooms and two 2 sharing family rooms. Tap any photo to see the full gallery."
        />
        <div className="space-y-16">
          {roomCategories.map((c) => {
            const list = rooms.filter((r) => r.category === c.id);
            return (
              <div key={c.id} id={c.id} className="scroll-mt-24">
                <Reveal className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-forest-900/10 pb-4">
                  <h3 className="font-display text-3xl font-medium text-forest-950 sm:text-4xl"><Fold text={c.name} /></h3>
                  <p className="text-sm text-charcoal/65">{c.blurb}</p>
                </Reveal>
                <div className={`grid gap-7 sm:grid-cols-2 ${list.length > 2 ? 'lg:grid-cols-3' : ''}`}>
                  {list.map((room, index) => (
                    <RoomCard key={room.id} room={room} index={index} onOpenGallery={(r, i) => setGallery({ room: r, index: i })} onCheckAvailability={checkAvailability} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-[1.75rem] bg-forest-900 p-6 text-white sm:p-8">
          <div>
            <p className="font-display text-2xl"><Fold text="Rates & availability" /></p>
            <p className="mt-1 text-sm text-white/70">Tell us your dates and we'll reply with the price on WhatsApp.</p>
          </div>
          {meals.length > 0 && <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Utensils className="h-5 w-5" /></span>
            <div><p className="font-semibold"><Fold text="Breakfast, Lunch, Snacks & Dinner" /></p><p className="text-sm text-white/65">Available on request, not included in the room rate</p></div>
          </div>}
          {addOns.trekking && <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Footprints className="h-5 w-5" /></span>
            <div><p className="font-semibold"><Fold text={addOns.trekking.price ? `Trekking · ${inr(addOns.trekking.price)}` : 'Guided trekking'} /></p><p className="text-sm text-white/65">{addOns.trekking.price ? `Per ${addOns.trekking.per}` : 'Tea-estate trails around Coonoor'}</p></div>
          </div>}
          {addOns.campfire && <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-700"><Flame className="h-5 w-5" /></span>
            <div><p className="font-semibold"><Fold text={`Campfire · ${inr(addOns.campfire.price)}`} /></p><p className="text-sm text-white/65">{addOns.campfire.per === 'person' ? 'Per person' : 'One price for the whole group'}</p></div>
          </div>}
          <button onClick={() => openAssistant()} className="btn-whatsapp">
            <WhatsAppIcon className="h-5 w-5" /> Ask on WhatsApp
          </button>
        </Reveal>

        {meals.length > 0 && <MealMenu />}
      </div>

      <Lightbox
        images={images}
        index={gallery?.index ?? null}
        onClose={() => setGallery(null)}
        onChange={(index) => setGallery((g) => ({ ...g, index }))}
      />
    </section>
  );
}
