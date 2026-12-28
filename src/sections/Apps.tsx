import { badge } from '../components/classes';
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

const swatch = 'grid size-6 place-items-center rounded-[50%] p-0';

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
    <div
      data-reveal
      className="relative grid h-128 justify-items-center overflow-hidden rounded-[14px] bg-card pt-5 max-[641px]:h-[470px]"
    >
      {shots.map((shot, i) => {
        const depth = (i - front + shots.length) % shots.length;
        const side = depth === 1 ? 1 : depth === shots.length - 1 ? -1 : 0;
        const hidden = depth > 1 && side === 0;
        return (
          <motion.img
            key={i}
            data-screen
            className="h-[473px] w-56 cursor-pointer touch-pan-y rounded-2xl border border-line [box-shadow:0_8px_20px_-12px_rgba(0,0,0,0.5)] [grid-area:1/1] max-[641px]:h-[397px] max-[641px]:w-47"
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
      <button
        className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-0 focus-visible:z-9 focus-visible:rounded-full focus-visible:bg-card focus-visible:px-3.5 focus-visible:py-2"
        onClick={next}
      >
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
    <section id="apps" className="mt-20">
      <h2 data-reveal>Apps on the Play Store</h2>
      <div className="mx-auto mb-3 flex w-max rounded-xl bg-card p-1">
        {galleries.map((g, i) => (
          <button
            key={g.name}
            className="relative min-h-9 rounded-lg px-4 text-[13.5px] font-medium"
            aria-pressed={tab === i}
            onClick={() => setTab(i)}
          >
            {tab === i && <motion.i layoutId="app-tab" className="absolute inset-0 rounded-lg bg-line" />}
            <span className="relative">{g.name}</span>
          </button>
        ))}
      </div>
      <div className="relative">
        <Deck key={tab} shots={shots} />
        {/* The colour picker: down the right side, or along the bottom on a narrow screen. */}
        <div className="absolute top-1/2 right-[22px] z-5 flex flex-col items-center rounded-[99px] border border-line bg-[color-mix(in_srgb,var(--bg)_85%,transparent)] p-1 [translate:0_-50%] max-[641px]:top-auto max-[641px]:right-auto max-[641px]:bottom-2 max-[641px]:left-1/2 max-[641px]:flex-row max-[641px]:[translate:-50%_0]">
          <button
            className={swatch + ' text-ink'}
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Show light screens' : 'Show dark screens'}
            title={dark ? 'Light' : 'Dark'}
          >
            <svg
              className="fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"
              viewBox="0 0 24 24"
              width="13"
              height="13"
              aria-hidden="true"
            >
              {dark ? (
                <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
              ) : (
                <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />
              )}
            </svg>
          </button>
          <span className="flex flex-col items-center max-[641px]:flex-row" role="group" aria-label="Screen colour">
            {colours.map(([name, dot], i) => (
              <button
                key={name}
                className={
                  swatch +
                  " before:size-3 before:rounded-[50%] before:bg-current before:content-[''] aria-pressed:[box-shadow:inset_0_0_0_1.5px_var(--text)]"
                }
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
      <p className="sr-only my-2">{app.name}. Tap or flick a screen.</p>
      <Note shape="loop" look="flick" say="tap or flick a screen" />
      <ul>
        {apps.map((app) => (
          <motion.li
            key={app.id}
            data-reveal
            className="border-b border-line"
            whileHover={{ x: 4 }}
            tabIndex={-1}
            whileTap={{ scale: 0.98 }}
          >
            <Out
              className="flex min-h-18 items-center justify-between gap-3.5 py-3.5 no-underline"
              href={playStore(app.id)}
            >
              <img className="rounded-xl object-cover" src={app.icon} alt="" width="44" height="44" />
              <span className="flex-1">
                <b className="block font-semibold">{app.name}</b>
                <small className="text-[13.5px] text-muted">{app.line}</small>
              </span>
              <em className={badge}>Get it</em>
            </Out>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
