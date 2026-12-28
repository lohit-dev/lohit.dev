import Note from '../components/Note';
import { useState } from 'react';
import { motion } from 'motion/react';
import { playStore } from '../data';
import Out from '../components/Out';
import poketto from '../assets/poketto.webp';
import flow from '../assets/flownotes.svg';
import snake from '../assets/snake.webp';

const apps = [
  { name: 'Poketto', line: 'An expense tracker that needs no internet.', icon: poketto, id: 'com.king_grey.pokit' },
  {
    name: 'Flow Notes',
    line: 'Offline notes with folders, pins and search. Peaked at 60 monthly active users.',
    icon: flow,
    id: 'com.king_grey.notes_app',
  },
  { name: 'Retro-Snake', line: 'The classic snake game.', icon: snake, id: 'com.king_grey.retro_snake' },
];
// Every screen comes in each colour, light and dark: {app}-{mode}-{colour}-{number}.webp
const files = import.meta.glob('../assets/screens/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;
// Both apps share these colour schemes. Each dot is the scheme's main colour.
const colours = [
  ['Violet', '#4a44c6'],
  ['Sapphire', '#2e579e'],
  ['Meadow', '#3f8d59'],
  ['Sunset', '#af521d'],
  ['Orchid', '#8d3f86'],
  ['Monochrome', '#6b6b6b'],
];
const galleries = [
  { name: 'Flow Notes', key: 'flow', screens: ['notes list', 'editor', 'folders', 'search', 'selection', 'settings'] },
  {
    name: 'Poketto',
    key: 'poketto',
    screens: ['overview', 'add expense', 'budgets', 'insights', 'category', 'settings'],
  },
];

// The front screen sits above its two neighbours, and the hidden ones sit below.
function stacking(depth: number, hidden: boolean) {
  if (hidden) return 0;
  if (depth === 0) return 3;
  return 2;
}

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
            key={i}
            src={shot.src}
            alt={shot.alt}
            draggable={false}
            drag={depth === 0 ? 'x' : false}
            dragSnapToOrigin
            dragElastic={0.7}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => Math.abs(info.offset.x) > 60 && next()}
            tabIndex={-1}
            animate={{
              x: side * (innerWidth < 640 ? 66 : 122),
              y: depth ? 18 : 0,
              opacity: hidden ? 0 : 1,
              rotate: side * 7,
              scale: depth ? 0.86 : 1,
            }}
            style={{ zIndex: stacking(depth, hidden), pointerEvents: hidden ? 'none' : 'auto' }}
            aria-hidden={depth !== 0}
            onTap={depth === 0 ? next : () => setFront(i)}
          />
        );
      })}
      <button className="sr focusable" onClick={next}>
        Next screenshot
      </button>
    </div>
  );
}

export default function Apps() {
  const [tab, setTab] = useState(0);
  const [colour, setColour] = useState(0);
  const [dark, setDark] = useState(false);
  const app = galleries[tab];
  const shots = app.screens.map((screen, i) => ({
    src: files[
      `../assets/screens/${app.key}-${dark ? 'dark' : 'light'}-${colours[colour][0].toLowerCase()}-${i + 1}.webp`
    ],
    alt: `${app.name} ${screen} screen with sample data`,
  }));
  return (
    <section id="apps">
      <h2>Apps on the Play Store</h2>
      <div className="tabs">
        {galleries.map((g, i) => (
          <button key={g.name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {tab === i && <motion.i layoutId="app-tab" />}
            <span>{g.name}</span>
          </button>
        ))}
      </div>
      <div className="showcase">
        <Deck key={tab} shots={shots} />
        <div className="swatches">
          <button
            className="mode"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Show light screens' : 'Show dark screens'}
            title={dark ? 'Light' : 'Dark'}
          >
            <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
              {dark ? (
                <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
              ) : (
                <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />
              )}
            </svg>
          </button>
          <span role="group" aria-label="Screen colour">
            {colours.map(([name, dot], i) => (
              <button
                key={name}
                style={{ color: dot }}
                aria-label={name}
                title={name}
                aria-pressed={colour === i}
                onClick={() => setColour(i)}
              />
            ))}
          </span>
        </div>
      </div>
      <p className="sr">{app.name}. Tap or flick a screen.</p>
      <Note shape="loop" className="flick" say="tap or flick a screen" />
      <ul className="rows apps">
        {apps.map((app) => (
          <motion.li key={app.id} whileHover={{ x: 4 }} tabIndex={-1} whileTap={{ scale: 0.98 }}>
            <Out href={playStore(app.id)}>
              <img src={app.icon} alt="" width="44" height="44" />
              <span>
                <b>{app.name}</b>
                <small>{app.line}</small>
              </span>
              <em>Get it</em>
            </Out>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
