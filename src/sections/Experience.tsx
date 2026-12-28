import { useEffect, useRef, type ReactNode } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';
import { job } from '../data';
import Note from '../components/Note';

// One small moving drawing per kind of work, in the order of job.work.
const drawings: ReactNode[] = [
  <>
    <path className="faint" d="M6 16h52M6 32h52M6 48h52" />
    {[16, 32, 48].map((y, i) => (
      <circle key={y} className="slide" style={{ animationDelay: -i * 0.7 + 's' }} cx="8" cy={y} r="4" />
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
        className="drop"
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
        className="grow"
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
    <g className="ring">
      <path d="M20 42V28a12 12 0 0 1 24 0v14l5 5H15z" />
      <path d="M27 53a5 5 0 0 0 10 0" />
    </g>
  </>,
  <>
    <g className="spin">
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
    <div className="xp" ref={ref} data-playing={playing}>
      <header>
        <p className="months">
          <span className="ringed">
            <b ref={months}>16</b>
            <Note shape="under" className="beneath" />
          </span>{' '}
          months
        </p>
        <div>
          <h3>{job.title}</h3>
          <p>
            {job.company}, {job.place}
          </p>
          <time>{job.dates}</time>
        </div>
      </header>
      <p className="muted">{job.summary}</p>
      <ul>
        {job.work.map(([title, text], i) => (
          <li key={title}>
            <svg viewBox="0 0 64 64" aria-hidden="true">
              {drawings[i]}
            </svg>
            <h4>{title}</h4>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
