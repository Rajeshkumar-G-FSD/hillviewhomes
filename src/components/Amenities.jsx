import { motion } from 'framer-motion';
import { amenityIcons } from '../data/amenityIcons.js';
import SectionHeading from './SectionHeading.jsx';
import { staggerChild, staggerParent } from './Reveal.jsx';
import { Fold } from './AnimatedText.jsx';
import { amenityGroups } from '../data/siteConfig.js';

export default function Amenities() {
  const groups = amenityGroups.filter((g) => g.items.length);
  if (!groups.length) return null;

  return (
    <section id="amenities" className="section-y relative overflow-hidden bg-forest-950 text-white">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-forest-700/30 blur-3xl" />
      <div className="container-x relative">
        <SectionHeading
          light
          align="center"
          eyebrow="Amenities & services"
          title="Comforts for a relaxed hill holiday"
          intro="Everything you need for an easy, comfortable stay in Coonoor."
        />
        <div className="space-y-14">
          {groups.map((g) => (
            <div key={g.title}>
              <h3 className="mb-6 text-center font-display text-2xl text-forest-200 sm:text-3xl"><Fold text={g.title} /></h3>
            <motion.ul
              className="flex flex-wrap justify-center gap-4"
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: false, margin: '-60px' }}
            >
              {g.items.map((a) => {
                const Icon = amenityIcons[a.icon] ?? amenityIcons.Sparkles;
                return (
                  <motion.li
                    key={a.label}
                    variants={staggerChild}
                    whileHover={{ y: -6 }}
                    className="group flex w-[calc(50%-0.5rem)] flex-col items-center rounded-3xl sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)] border border-white/10 bg-white/[0.03] px-4 py-8 text-center backdrop-blur transition-colors hover:border-forest-300/40 hover:bg-white/[0.07]"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-800 text-forest-100 transition group-hover:bg-forest-600">
                      <Icon className="h-6 w-6" strokeWidth={1.5} />
                    </span>
                    <span className="mt-4 text-sm font-medium text-white/90"><Fold text={a.label} /></span>
                  </motion.li>
                );
              })}
            </motion.ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
