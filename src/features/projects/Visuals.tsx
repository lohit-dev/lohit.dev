import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import type { ProjectId } from '../../data';
import { badge } from '../../components/classes';
import Architecture from './Architecture';

const screens = Object.values(
  import.meta.glob('../../assets/daichi/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
    string,
    string
  >,
);
const screenNames = ['home', 'anime details', 'discover', 'library'];

// The frame every project picture sits in.
const viz = 'w-full justify-items-center p-4 text-[13px]';
const rule = 'h-1 rounded-[2px] bg-[#c4c3bc]';

// The specimen's name changes by one letter every few seconds, and the whole hash changes with it.
function TravelId() {
  const [altered, setAltered] = useState(false);
  const [hash, setHash] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const name = altered ? 'A. Traveler' : 'A. Traveller';
  useEffect(() => {
    crypto.subtle.digest('SHA-256', new TextEncoder().encode('Specimen|' + name)).then((buffer) => {
      setHash([...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join(''));
    });
  }, [name]);
  useEffect(() => {
    if (!visible || still) return;
    const timer = setInterval(() => setAltered((a) => !a), 3600);
    return () => clearInterval(timer);
  }, [visible, still]);
  return (
    <div
      className={viz + ' grid grid-cols-[auto_auto_minmax(0,150px)] items-center justify-center gap-3.5 phone:gap-2.5'}
      ref={ref}
      data-playing={visible}
    >
      <div className="relative grid h-[122px] w-24 content-start gap-[7px] overflow-hidden rounded-[6px_16px_6px_6px] bg-[#ecebe6] p-3 text-[11px] text-[#1b1b1d] phone:w-21">
        <b>Specimen</b>
        <span>{name}</span>
        <i className={rule} />
        <i className={rule} />
        <em className={badge + ' absolute inset-x-0 top-0 h-0.5 animate-scan bg-[#2f6b58] motion-reduce:hidden'} />
      </div>
      <span className="text-muted">→</span>
      <div
        className="grid w-full grid-cols-[repeat(8,1fr)] text-center font-[ui-monospace,monospace] text-[14px] leading-[1.9] font-medium text-accent normal-nums"
        aria-label={'SHA-256: ' + hash}
      >
        {hash
          .slice(0, 24)
          .split('')
          .map((c, i) => (
            <motion.span
              key={i + c + name}
              initial={still ? false : { y: -10, opacity: 0 }}
              animate={seen ? { y: 0, opacity: 1 } : undefined}
              transition={{ delay: i * 0.03 }}
            >
              {c}
            </motion.span>
          ))}
      </div>
    </div>
  );
}

// Real screens from the app, going round without a seam. Four copies, so the row never runs out on a wide card.
const LOOP = 26;
function Daichi({ live }: { live: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.2 });
  // Both the card and the opened view read the same clock, so the row carries on instead of starting over.
  const [delay] = useState(() => -((performance.now() / 1000) % LOOP) + 's');
  return (
    <div
      className={viz + ' block h-full gap-3 self-stretch overflow-hidden px-0 motion-reduce:overflow-x-auto'}
      ref={ref}
      data-playing={visible}
      role="img"
      aria-label={'Daichi screens: ' + screenNames.join(', ')}
    >
      <div className="flex w-max animate-drift" style={{ animationDelay: delay }}>
        {[0, 1, 2, 3].flatMap((copy) =>
          screens.map((src) => (
            <img
              key={copy + src}
              className={'mr-3.5 h-auto ' + (live ? 'w-33' : 'w-24')}
              src={src}
              alt=""
              draggable={false}
            />
          )),
        )}
      </div>
    </div>
  );
}

export default function Visual({ id, live = false }: { id: ProjectId; live?: boolean }) {
  if (id === 'travelid') return <TravelId />;
  if (id === 'gopher') return <Architecture />;
  return <Daichi live={live} />;
}
