import { motion } from 'motion/react';
import Note from '../components/Note';
import { education } from '../data';

export default function Education() {
  return (
    <section id="education">
      <h2>Education and awards</h2>
      <ul className="rows timeline">
        {education.map((e) => (
          <motion.li
            key={e.title}
            className={e.win ? 'win' : undefined}
            whileHover={{ x: 4 }}
            tabIndex={-1}
            whileTap={{ scale: 0.98 }}
          >
            <header>
              <div>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
              <time>{e.date}</time>
              {e.win && <Note shape="star" className="winner" />}
            </header>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
