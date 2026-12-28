import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

// The backend's design as a running system: one request at a time, lighting each part as it arrives.
const nodes = {
  users: {
    x: 28,
    y: 86,
    name: 'Users',
    icon: 'M5 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M2.5 13c.5-4.5 9.5-4.5 10 0M11 4.5a2 2 0 0 1 0 4M12 10c1.5.5 2.3 1.5 2.5 3',
  },
  balancer: { x: 100, y: 86, name: 'Balancer', icon: 'M2 8h4M6 8c3 0 2-4.5 8-4.5M6 8c3 0 2 4.5 8 4.5M6 8h8' },
  apis: { x: 176, y: 86, name: 'APIs', icon: 'M6 4L2.5 8L6 12M10 4l3.5 4L10 12' },
  postgres: {
    x: 258,
    y: 34,
    name: 'Postgres',
    icon: 'M3 4c0-2.5 10-2.5 10 0s-10 2.5-10 0v8c0 2.5 10 2.5 10 0V4M3 8c0 2.5 10 2.5 10 0',
  },
  redis: { x: 258, y: 138, name: 'Redis', icon: 'M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z' },
  workers: {
    x: 330,
    y: 86,
    name: 'Workers',
    icon: 'M8 5.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4',
  },
};
type Id = keyof typeof nodes;

const wires = {
  in: 'M50 86H78',
  toApi: 'M122 86H154',
  toPg: 'M198 76C224 76 214 34 236 34',
  toRedis: 'M198 96C224 96 214 138 236 138',
  toWorkers: 'M280 34C308 34 330 42 330 64',
  toCache: 'M330 130C330 138 306 138 280 138',
};
type Wire = keyof typeof wires;

// A write goes all the way round; a read stops at the cache. Each hop is the wire taken and where it lands.
const flows: [Wire, Id][][] = [
  [
    ['in', 'balancer'],
    ['toApi', 'apis'],
    ['toPg', 'postgres'],
    ['toWorkers', 'workers'],
    ['toCache', 'redis'],
  ],
  [
    ['in', 'balancer'],
    ['toApi', 'apis'],
    ['toRedis', 'redis'],
  ],
];
const HOP = 0.42;

const wire = 'fill-none stroke-4 [stroke-linecap:round]';
// A part lights up a moment after the request reaches it.
const late = ' [transition-delay:0.3s]!';

// One part of the system: a rounded square with an icon, and its name under it.
function Tile({ x, y, name, icon, lit }: { x: number; y: number; name: string; icon: string; lit: boolean }) {
  return (
    <g>
      <g
        className={
          'origin-center [transform-box:fill-box] [transition:scale_0.4s_cubic-bezier(0.3,1.7,0.4,1)]' +
          (lit ? ' [scale:1.1]' + late : '')
        }
      >
        <rect
          className={
            'stroke-2 [transition:fill_0.25s,stroke_0.25s]' +
            (lit ? ' fill-accent stroke-accent' + late : ' fill-page stroke-line')
          }
          x={x - 22}
          y={y - 22}
          width="44"
          height="44"
          rx="12"
        />
        <path
          className={
            'fill-none [transition:stroke_0.25s] [stroke-linecap:round] [stroke-linejoin:round]' +
            (lit ? ' stroke-page stroke-[1.5]' + late : ' stroke-ink stroke-[1.3]')
          }
          d={icon}
          transform={`translate(${x - 10} ${y - 10}) scale(1.25)`}
        />
      </g>
      <text className="fill-ink text-[11px] font-semibold phone:text-[13px]" x={x} y={y + 37} textAnchor="middle">
        {name}
      </text>
    </g>
  );
}

export default function Architecture() {
  const svg = useRef<SVGSVGElement>(null);
  const visible = useInView(svg, { amount: 0.4 });
  const seen = useInView(svg, { once: true, amount: 0.4 });
  const still = useReducedMotion();
  const [{ flow, step }, setAt] = useState({ flow: 0, step: 0 });
  const hops = flows[flow];

  // One hop at a time, with a pause on the finished path. Nothing runs off screen.
  useEffect(() => {
    if (!visible || still) return;
    const last = step === flows[flow].length;
    const timer = setTimeout(
      () => setAt(last ? { flow: (flow + 1) % flows.length, step: 0 } : { flow, step: step + 1 }),
      last ? 1300 : step ? 520 : 700,
    );
    return () => clearTimeout(timer);
  }, [visible, still, flow, step]);

  const taken = still ? [] : hops.slice(0, step);
  const lit = (id: Id) => still || id === 'users' || taken.some(([, to]) => to === id);

  return (
    <div className="grid w-full justify-items-center gap-3 p-4 text-[13px]">
      <svg
        ref={svg}
        className="h-auto w-full max-w-[560px] overflow-visible"
        viewBox="0 0 360 180"
        role="img"
        aria-label="Design: users reach a load balancer in front of the API servers, backed by Postgres and Redis, with workers running queued jobs."
      >
        {Object.entries(wires).map(([id, d], i) => (
          <motion.path
            key={id}
            className={wire + (still ? ' stroke-accent' : ' stroke-line')}
            d={d}
            initial={still ? false : { pathLength: 0 }}
            animate={seen ? { pathLength: 1 } : undefined}
            transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
          />
        ))}
        {taken.map(([wire]) => (
          <motion.path
            key={flow + wire}
            className={wire + ' stroke-accent'}
            d={wires[wire]}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ pathLength: { duration: HOP, ease: 'easeInOut' }, opacity: { duration: 0.05 } }}
          />
        ))}
        {(Object.keys(nodes) as Id[]).map((id, i) => {
          const n = nodes[id];
          return (
            <motion.g
              key={id}
              initial={still ? false : { opacity: 0, scale: 0.6 }}
              animate={seen ? { opacity: 1, scale: 1 } : undefined}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: i * 0.08 }}
            >
              <Tile {...n} lit={lit(id)} />
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
