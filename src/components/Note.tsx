import { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import letters from '../data/letters.json';
import { introPlays } from '../lib/intro';

// Pencil marks, each drawn for its spot: loops around a number, a star, and arrows with a few words.
const shapes = {
  ring: ['0 0 100 50', 'M56 5C24 1 3 13 4 27C6 44 42 49 68 45C96 40 101 20 86 11C74 3 50 3 32 11'],
  star: ['0 0 40 40', 'M21 3L25 15L38 16L28 24L32 37L20 29L8 36L13 23L3 15L16 15L22 2'],
  under: ['0 0 100 20', 'M3 9C30 4 64 3 97 7', 'M16 17C40 13 62 12 84 15'],
  back: ['0 0 40 30', 'M38 24C30 8 16 6 4 14', 'M5 5L3 15L13 17'],
  loop: ['0 0 60 44', 'M56 38C40 42 26 34 30 24C34 16 44 24 34 30C22 36 10 24 8 6', 'M2 14L8 5L16 11'],
  upturn: ['0 0 44 40', 'M6 36C26 36 38 24 37 5', 'M29 12L37 4L43 14'],
  lift: ['0 0 40 34', 'M30 32C38 18 26 6 8 8', 'M15 2L7 8L14 15'],
  drop: ['0 0 40 36', 'M34 5C18 4 8 14 9 31', 'M2 24L9 32L16 24'],
  none: ['0 0 1 1'],
};
// Where each mark sits, and how its drawing and words are sized and tilted.
const looks = {
  around: { box: 'absolute -inset-x-3 -inset-y-[9px] text-ink', mark: 'size-full', words: '' },
  beneath: {
    box: 'absolute right-1.5 -bottom-1 left-0.5 h-4.5 text-accent',
    mark: 'mb-1.5 size-full stroke-[2.4] [&_path]:stroke-[4]',
    words: '',
  },
  flip: {
    box: 'w-max absolute bottom-0 left-[122px] items-center gap-1.5 max-[351px]:[translate:-10px_0]',
    mark: 'h-[22px] w-[30px]',
    words: '-rotate-5',
  },
  merged: {
    box: 'w-max mt-1.5 mr-2 ml-auto flex-row-reverse items-end gap-2',
    mark: 'h-[34px] w-9',
    words: '-rotate-3 [translate:0_6px]',
  },
  flick: {
    box: 'w-max mx-auto mt-1.5 mb-1 items-start gap-1.5 [translate:14px_0]',
    mark: 'h-[34px] w-[46px]',
    words: 'rotate-4 [translate:0_20px]',
  },
  throw: {
    box: 'w-max absolute right-4.5 bottom-7 items-end gap-1.5',
    mark: 'h-6 w-[26px]',
    words: '-rotate-3 [translate:0_4px]',
  },
  winner: { box: 'w-max absolute top-1 right-1.5 text-accent', mark: 'size-[34px] rotate-8', words: '' },
  hi: {
    box: 'w-max -mb-1.5 ml-[46px] items-end gap-1',
    mark: 'size-[30px]',
    words: '-order-1 -rotate-7 [translate:0_-10px]',
  },
  thanks: { box: 'w-max mt-1.5', mark: '', words: '-rotate-3' },
};
type Look = keyof typeof looks;

const hand = 'pointer-events-none flex font-hand text-[19px] leading-none font-medium whitespace-nowrap normal-nums';
const pen = 'overflow-visible fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]';
const inked =
  'block overflow-visible fill-current stroke-current stroke-[14] [stroke-linecap:round] [stroke-linejoin:round]';

export type Phrase = keyof typeof letters;

// One letter: the pen traces its outline, then the ink settles in.
function Letter({ d, progress, from, to }: { d: string; progress: MotionValue<number>; from: number; to: number }) {
  const pathLength = useTransform(progress, [from, to], [0, 1]);
  const fillOpacity = useTransform(progress, [from + (to - from) * 0.5, to + 0.03], [0, 1]);
  const opacity = useTransform(progress, (v) => (v > from ? 1 : 0));
  return <motion.path d={d} style={{ pathLength, fillOpacity, opacity }} />;
}

type InkProps = { phrase: Phrase; progress: MotionValue<number>; size?: number; className?: string };

export function Ink({ phrase, progress, size = 19, className = '' }: InkProps) {
  const still = useReducedMotion();
  const { width, letters: glyphs } = letters[phrase];
  const step = 0.94 / glyphs.length;
  return (
    <svg
      className={inked + ' ' + className}
      viewBox={`-20 -780 ${width + 40} 1060`}
      width={((width + 40) * size) / 1000}
      height={(1060 * size) / 1000}
    >
      {glyphs.map((d, i) =>
        still ? (
          <path key={i} d={d} />
        ) : (
          <Letter
            key={phrase + i}
            d={d}
            progress={progress}
            from={i * step}
            to={Math.min(0.96, i * step + step * 1.8)}
          />
        ),
      )}
    </svg>
  );
}

// The pen follows the scroll: further down writes more, back up rubs it out. `intro` is for marks seen on load.
export default function Note({
  shape,
  look,
  say,
  intro,
}: {
  shape: keyof typeof shapes;
  look: Look;
  say?: Phrase;
  intro?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', look === 'thanks' ? 'end 0.93' : 'end 0.8'],
  });
  const timed = useMotionValue(0);
  const progress = intro ? timed : scrollYProgress;
  useEffect(() => {
    if (!intro) return;
    const run = animate(timed, 1, { delay: introPlays ? 3.6 : 1, duration: 2.4, ease: 'linear' });
    return () => run.stop();
  }, [intro, timed]);
  const words = useTransform(progress, [0.25, 0.95], [0, 1]);
  const line = useTransform(progress, say ? [0.75, 0.95] : [0.3, 0.85], [0, 1]);
  const head = useTransform(progress, say ? [0.95, 1] : [0.85, 0.95], [0, 1]);
  const lineShown = useTransform(line, (v) => (v > 0.005 ? 1 : 0));
  const headShown = useTransform(head, (v) => (v > 0.005 ? 1 : 0));
  const [box, ...paths] = shapes[shape];
  // Marks that sit on top of something take its colour.
  const colour = ['around', 'beneath', 'winner'].includes(look) ? '' : ' text-muted';
  return (
    <span ref={ref} className={hand + colour + ' ' + looks[look].box} aria-hidden="true">
      {paths.length > 0 && (
        <svg
          className={pen + ' ' + looks[look].mark}
          viewBox={box}
          preserveAspectRatio={shape === 'ring' || shape === 'under' ? 'none' : undefined}
        >
          {paths.map((d, i) => (
            <motion.path
              key={d}
              d={d}
              style={still ? undefined : { pathLength: i ? head : line, opacity: i ? headShown : lineShown }}
            />
          ))}
        </svg>
      )}
      {say && (
        <b className={'block leading-[0] font-medium ' + looks[look].words}>
          <Ink phrase={say} progress={words} size={look === 'thanks' ? 30 : 19} />
        </b>
      )}
    </span>
  );
}
