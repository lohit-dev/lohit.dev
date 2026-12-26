import Note from './Note';
import { useState } from 'react';
import { motion } from 'motion/react';
import { play } from '../data';
import { Out } from '../App';
import poketto from '../assets/poketto.webp';
import flow from '../assets/flownotes.svg';
import snake from '../assets/snake.webp';
import daichiShot from '../assets/shot-ov.webp';
import addShot from '../assets/shot-add.webp';
import budgetShot from '../assets/shot-bud.webp';

const apps = [
  { name: 'Poketto', line: 'An expense tracker that needs no internet.', icon: poketto, id: 'com.king_grey.pokit' },
  { name: 'Flow Notes', line: 'Offline notes with folders, pins and search. 52 monthly active devices.', icon: flow, id: 'com.king_grey.notes_app' },
  { name: 'Retro-Snake', line: 'The classic snake game.', icon: snake, id: 'com.king_grey.retro_snake' },
];
const shots = [
  { src: daichiShot, alt: 'Poketto overview screen with sample data' },
  { src: addShot, alt: 'Poketto add expense screen with sample data' },
  { src: budgetShot, alt: 'Poketto budgets screen with sample data' },
];

// Screenshots dropped into src/assets/flownotes add a Flow Notes tab above the screens.
const flowShots = Object.values(import.meta.glob('../assets/flownotes/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
  .map((src, i) => ({ src, alt: 'Flow Notes ' + ['notes list', 'editor', 'folders', 'search', 'selection', 'settings'][i] + ' screen' }));
const galleries = [...(flowShots.length ? [{ name: 'Flow Notes', shots: flowShots }] : []), { name: 'Poketto', shots }];

// A fanned stack of screens. Tap or flick the front one to send it to the back.
function Deck({ shots }: { shots: { src: string; alt: string }[] }) {
  const [front, setFront] = useState(0);
  const next = () => setFront((f) => (f + 1) % shots.length);
  return (
    <div className="deck">
      {shots.map((shot, i) => {
        const depth = (i - front + shots.length) % shots.length;
        const side = depth === 1 ? 1 : depth === shots.length - 1 ? -1 : 0;
        const hidden = depth > 1 && side === 0;
        return (
          <motion.img
            key={shot.src} src={shot.src} alt={shot.alt} draggable={false}
            drag={depth === 0 ? 'x' : false} dragSnapToOrigin dragElastic={0.7} dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => Math.abs(info.offset.x) > 60 && next()}
            tabIndex={-1} animate={{ x: side * (innerWidth < 560 ? 66 : 92), y: depth ? 18 : 0, opacity: hidden ? 0 : 1, rotate: side * 7, scale: depth ? 0.86 : 1 }}
            style={{ zIndex: hidden ? 0 : depth === 0 ? 3 : 2, pointerEvents: hidden ? 'none' : 'auto' }} aria-hidden={depth !== 0} onTap={depth === 0 ? next : () => setFront(i)}
          />
        );
      })}
      <button className="sr focusable" onClick={next}>Next screenshot</button>
    </div>
  );
}

export default function Apps() {
  const [tab, setTab] = useState(0);
  return (
    <section id="apps">
      <h2>Apps on the Play Store</h2>
      {galleries.length > 1 && (
        <div className="tabs">
          {galleries.map((g, i) => (
            <button key={g.name} aria-pressed={tab === i} onClick={() => setTab(i)}>{tab === i && <motion.i layoutId="app-tab" />}<span>{g.name}</span></button>
          ))}
        </div>
      )}
      <Deck key={tab} shots={galleries[tab].shots} />
      <p className="sr">{galleries[tab].name}. Tap or flick a screen.</p>
      <Note shape="loop" className="flick" say="tap or flick a screen" />
      <ul className="rows apps">
        {apps.map((app) => (
          <motion.li key={app.id} whileHover={{ x: 4 }} tabIndex={-1} whileTap={{ scale: 0.98 }}>
            <Out href={play(app.id)}>
              <img src={app.icon} alt="" width="44" height="44" />
              <span><b>{app.name}</b><small>{app.line}</small></span>
              <em>Get it</em>
            </Out>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
