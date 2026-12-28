import type { RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { Spot } from './physics';

type Props = {
  ref: RefObject<HTMLDivElement | null>;
  spot: Spot;
  call: string;
  // Each goes up by one to replay its animation.
  swish: number;
  kick: number;
};

export default function Hoop({ ref, spot, call, swish, kick }: Props) {
  const still = useReducedMotion();
  // It travels to a new place rather than jumping there.
  const glide = still ? { duration: 0 } : { duration: 1.4, ease: [0.65, 0, 0.35, 1] as const };
  return (
    <motion.div
      ref={ref}
      data-hoop
      className="pointer-events-none absolute z-4 w-[110px] text-center"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.4, ...spot }}
      animate={{ opacity: 1, scale: 1, ...spot }}
      exit={{ opacity: 0, scale: 0.4 }}
      transition={{ right: glide, top: glide }}
    >
      <svg
        className="block overflow-visible fill-none stroke-muted stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
        viewBox="0 0 110 86"
        width="110"
        height="86"
      >
        <path className="stroke-ink stroke-6" d="M96 -10v66" />
        <path d="M99 30h9" />
        <motion.g
          key={'net' + swish}
          style={{ originX: 0.5, originY: 0 }}
          initial={swish ? { scaleY: 1.5, scaleX: 0.86 } : false}
          animate={{ scaleY: 1, scaleX: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 8 }}
        >
          <path className="stroke-[1.2]" d="M10 47l16 29h53l16-29M28 47l10 29M52 47v29M76 47l-10 29M19 62h67" />
        </motion.g>
        <motion.path
          key={'rim' + kick}
          className="stroke-accent stroke-5"
          d="M8 46h88"
          initial={kick ? { y: 3 } : false}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 700, damping: 9 }}
        />
        <circle className="fill-accent stroke-none" cx="8" cy="46" r="3" />
      </svg>
      <b className="font-hand text-[19px] leading-[1.2] font-medium text-muted normal-nums">{call}</b>
    </motion.div>
  );
}
