import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import saved from '../../data/contributions.json';
import { profile } from '../../data';

type Data = { total: { lastYear: number }; contributions: { date: string; level: number }[] };
const API = 'https://github-contributions-api.jogruber.de/v4/lohit-dev?y=last';

// Live data when the browser can reach it, otherwise the snapshot from `npm run contrib`.
const card = 'mb-4 grid gap-2.5 rounded-[10px] bg-card p-4.5 text-[13px] text-muted no-underline';
// Fills for no commits up to the most.
const shades = [
  'fill-line',
  'fill-[color-mix(in_srgb,var(--accent)_35%,var(--line))]',
  'fill-[color-mix(in_srgb,var(--accent)_60%,var(--line))]',
  'fill-[color-mix(in_srgb,var(--accent)_80%,var(--line))]',
  'fill-accent',
];

export default function Contributions() {
  const [data, setData] = useState(saved as Data | null);
  useEffect(() => {
    fetch(API)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Data) => d.contributions?.length && setData(d))
      .catch(() => {});
  }, []);
  if (!data)
    return (
      <a data-reveal="graph" className={card} href={profile.github} target="_blank" rel="noopener">
        <svg className="block w-full fill-line" viewBox="0 0 581 75" aria-hidden="true">
          {Array.from({ length: 371 }, (_, i) => (
            <rect key={i} x={Math.floor(i / 7) * 11} y={(i % 7) * 11} width="9" height="9" rx="2" />
          ))}
        </svg>
        <span>Contribution data didn't load here. View it on GitHub.</span>
      </a>
    );
  const offset = new Date(data.contributions[0].date + 'T00:00:00Z').getUTCDay();
  const weeks: Data['contributions'][] = [];
  data.contributions.forEach((day, i) => {
    const week = Math.floor((i + offset) / 7);
    if (!weeks[week]) weeks[week] = [];
    weeks[week].push(day);
  });
  return (
    <a data-reveal="graph" className={card} href={profile.github} target="_blank" rel="noopener">
      <svg
        className="block w-full"
        viewBox={'0 0 ' + (weeks.length * 11 - 2) + ' 75'}
        role="img"
        aria-label={data.total.lastYear + ' GitHub contributions in the last year'}
      >
        {weeks.map((week, w) => (
          <motion.g
            key={w}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: w * 0.008 }}
          >
            {week.map((day) => (
              <rect
                key={day.date}
                className={shades[day.level]}
                x={w * 11}
                y={new Date(day.date + 'T00:00:00Z').getUTCDay() * 11}
                width="9"
                height="9"
                rx="2"
              />
            ))}
          </motion.g>
        ))}
      </svg>
      <span>{data.total.lastYear} contributions in the last year</span>
    </a>
  );
}
