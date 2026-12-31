import { useEffect, useRef, type ReactNode } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';
import { job } from '../data';
import Note from '../components/Note';

// Every line in the drawings below is drawn the same way.
const art =
  'mb-1.5 size-14 phone:row-span-2 phone:mb-0 phone:size-8 overflow-visible fill-accent [&_path]:fill-none [&_path]:stroke-accent [&_path]:stroke-4 ' +
  '[&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round]';

// One small moving drawing per kind of work, in the order of job.work.
const drawings: ReactNode[] = [
  <>
    <path className="stroke-line!" d="M6 16h52M6 32h52M6 48h52" />
    {[16, 32, 48].map((y, i) => (
      <circle key={y} className="animate-slide" style={{ animationDelay: -i * 0.7 + 's' }} cx="8" cy={y} r="4" />
    ))}
  </>,
  <>
    {[
      [8, 36],
      [34, 36],
      [21, 12],
    ].map(([x, y], i) => (
      <rect
        key={i}
        className="animate-fall"
        style={{ animationDelay: i * 0.25 + 's' }}
        x={x}
        y={y}
        width="22"
        height="20"
        rx="5"
      />
    ))}
  </>,
  <>
    {[22, 40, 30, 48].map((h, i) => (
      <rect
        key={i}
        className="origin-bottom animate-grow [transform-box:fill-box]"
        style={{ animationDelay: -i * 0.45 + 's' }}
        x={8 + i * 13}
        y={56 - h}
        width="9"
        height={h}
        rx="3"
      />
    ))}
  </>,
  <>
    <g className="origin-[32px_16px] animate-bell">
      <path d="M20 42V28a12 12 0 0 1 24 0v14l5 5H15z" />
      <path d="M27 53a5 5 0 0 0 10 0" />
    </g>
  </>,
  <>
    <g className="origin-[32px_32px] animate-turn">
      <path d="M50 32a18 18 0 0 1-31 12.500M14 32a18 18 0 0 1 31-12.500M45 10v10H35M19 54V44h10" />
    </g>
  </>,
];

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const playing = useInView(ref, { amount: 0.1 });
  const months = useRef<HTMLElement>(null);
  const seen = useInView(months, { once: true, amount: 1 });
  const still = useReducedMotion();
  // The count runs up once, when it is first looked at.
  useEffect(() => {
    if (!seen || still) return;
    const run = animate(0, 16, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        months.current!.textContent = String(Math.round(v));
      },
    });
    return () => run.stop();
  }, [seen, still]);
  return (
    <div className="grid gap-4.5" ref={ref} data-playing={playing}>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2.5">
        <p className="text-[19px] leading-none text-ink">
          <span className="relative mr-2.5 inline-block">
            <b
              ref={months}
              className="mr-1.5 inline-block min-w-[2ch] text-right text-[clamp(84px,22vw,128px)] font-semibold tracking-[-0.06em] tabular-nums phone:text-[56px]"
            >
              16
            </b>
            <Note shape="under" look="beneath" />
          </span>{' '}
          months
        </p>
        <div>
          <h3>{job.title}</h3>
          <p className="text-[14px] text-muted">
            {job.company}, {job.place}
          </p>
          <time className="text-[14px]">{job.dates}</time>
        </div>
      </header>
      <p data-reveal className="text-muted">
        {job.summary}
      </p>
      <ul className="grid grid-cols-2 gap-2.5 phone:grid-cols-1">
        {job.work.map(([title, text], i) => (
          <li
            key={title}
            data-reveal
            className="grid content-start gap-1.5 rounded-[14px] bg-card p-4.5 first:col-[1/-1] phone:grid-cols-[32px_minmax(0,1fr)] phone:gap-x-3.5 phone:p-4 phone:[&>p]:col-start-2"
          >
            <svg className={art} viewBox="0 0 64 64" aria-hidden="true">
              {drawings[i]}
            </svg>
            <h4 className="text-[15px] font-semibold">{title}</h4>
            <p className="text-[14px] leading-[1.55] text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
