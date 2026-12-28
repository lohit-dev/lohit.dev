import flowNotes from '../../assets/flownotes.svg';
import poketto from '../../assets/poketto.webp';
import snake from '../../assets/snake.webp';
import { mergedCount } from '../../data';
import { party } from '../../lib/party';

const link = 'text-ink no-underline';

// The three proofs, written as one sentence with the real things set into it.
export default function Highlights() {
  return (
    <p className="text-[clamp(21px,5.6vw,27px)] leading-[1.6] font-medium tracking-[-0.015em] text-pretty text-muted">
      I won{' '}
      <a className={link} href="#projects" onClick={(e) => party(e.clientX, e.clientY)}>
        <mark className="rounded-md bg-accent px-2 font-bold whitespace-nowrap text-page tabular-nums">$1,000</mark>{' '}
        with TravelID
      </a>
      , got{' '}
      <a className={link} href="#open-source">
        {mergedCount} pull requests merged
        <svg
          className="ml-[5px] inline size-[0.95em] fill-none stroke-accent stroke-[2.2] align-[-0.12em] [stroke-linecap:round]"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M6 8v8M6 8c0 5 5 6 10 6" />
          <circle cx="6" cy="5.5" r="2.5" />
          <circle cx="6" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="14" r="2.5" />
        </svg>
      </a>{' '}
      into Search browser and put{' '}
      <a className={link + ' group whitespace-nowrap'} href="#apps">
        <span className="mr-2 inline-flex align-[-0.25em]" aria-hidden="true">
          {[flowNotes, poketto, snake].map((src) => (
            <img
              key={src}
              className="-ml-[0.3em] size-[1.25em] rounded-[28%] object-cover [transition:translate_0.35s_var(--ease),rotate_0.35s_var(--ease)] first:ml-0 group-hover:first:-rotate-10 group-hover:first:[translate:-4px_-3px] group-hover:last:rotate-10 group-hover:last:[translate:4px_-3px]"
              src={src}
              alt=""
            />
          ))}
        </span>
        3 apps
      </a>{' '}
      on the Play Store.
    </p>
  );
}
