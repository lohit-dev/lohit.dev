import { motion } from 'motion/react';
import Note from '../components/Note';
import { education } from '../data';

export default function Education() {
  return (
    <section id="education" className="mt-20">
      <h2 data-reveal>Education and awards</h2>
      <ul className="mt-2">
        {education.map((e) => (
          <motion.li
            key={e.title}
            data-reveal
            className="grid gap-1.5 border-b border-line py-4 last:border-0"
            whileHover={{ x: 4 }}
            tabIndex={-1}
            whileTap={{ scale: 0.98 }}
          >
            <header
              className={
                'flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1' + (e.win ? ' relative pr-13' : '')
              }
            >
              <div>
                <h3 className={e.win ? 'text-accent' : undefined}>{e.title}</h3>
                <p className="text-[14px] text-muted">{e.text}</p>
              </div>
              <time>{e.date}</time>
              {e.win && <Note shape="star" look="winner" />}
            </header>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
