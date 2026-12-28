import { useCallback, useEffect, useState } from 'react';
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { Ink } from './Note';
import { endIntro, introPlays } from '../lib/intro';

// The door: a pen writes the welcome, underlines it, and the sheet lifts off the page.
export default function Intro() {
  const [open, setOpen] = useState(introPlays);
  const progress = useMotionValue(0);
  const words = useTransform(progress, [0, 0.82], [0, 1]);
  const line = useTransform(progress, [0.7, 1], [0, 1]);
  const lineShown = useTransform(line, (v) => (v > 0.005 ? 1 : 0));

  const leave = useCallback(() => {
    endIntro();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!introPlays) return;
    let wait = 0;
    const run = animate(progress, 1, {
      delay: 0.15,
      duration: 1.1,
      ease: 'easeInOut',
      onComplete: () => {
        wait = window.setTimeout(leave, 200);
      },
    });
    addEventListener('keydown', leave);
    addEventListener('wheel', leave, { passive: true });
    return () => {
      run.stop();
      clearTimeout(wait);
      removeEventListener('keydown', leave);
      removeEventListener('wheel', leave);
    };
  }, [progress, leave]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-80 grid place-items-center rounded-b-[28px] bg-page"
          data-intro-screen
          aria-hidden="true"
          onClick={leave}
          exit={{ y: '-100%' }}
          transition={{ type: 'tween', duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="grid justify-items-center text-ink">
            <Ink phrase="come on in" progress={words} size={100} className="h-auto max-w-[86vw]" />
            <svg
              className="h-6 w-[min(300px,62vw)] overflow-visible fill-none stroke-accent stroke-3 [stroke-linecap:round]"
              viewBox="0 0 200 24"
              preserveAspectRatio="none"
            >
              <motion.path d="M4 16C52 6 128 4 196 11" style={{ pathLength: line, opacity: lineShown }} />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
