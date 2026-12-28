import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import type { ProjectId } from '../data';
import Architecture from './Architecture';

const screens = Object.values(
  import.meta.glob('../assets/daichi/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
    string,
    string
  >,
);
const screenNames = ['home', 'anime details', 'discover', 'library'];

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
    <div className="viz travel" ref={ref} data-playing={visible}>
      <div className="paper">
        <b>Specimen</b>
        <span>{name}</span>
        <i />
        <i />
        <em className="scan" />
      </div>
      <span className="arrow">→</span>
      <div className="hash" aria-label={'SHA-256: ' + hash}>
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
      className={'viz phones' + (live ? ' large' : '')}
      ref={ref}
      data-playing={visible}
      role="img"
      aria-label={'Daichi screens: ' + screenNames.join(', ')}
    >
      <div className="drift" style={{ animationDelay: delay }}>
        {[0, 1, 2, 3].flatMap((copy) =>
          screens.map((src) => <img key={copy + src} src={src} alt="" draggable={false} />),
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
